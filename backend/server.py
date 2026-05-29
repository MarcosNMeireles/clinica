from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALGORITHM = "HS256"

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(minutes=15), "type": "access"}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "refresh"}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["id"] = str(payload["sub"])
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

class RegisterInput(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: Optional[str] = "user"

class LoginInput(BaseModel):
    email: EmailStr
    password: str

@api_router.post("/auth/register")
async def register(input: RegisterInput, response: Response):
    email = input.email.lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    password_hash = hash_password(input.password)
    user_doc = {
        "email": email,
        "password_hash": password_hash,
        "name": input.name,
        "role": input.role,
        "created_at": datetime.now(timezone.utc)
    }
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {"id": user_id, "email": email, "name": input.name, "role": input.role}

@api_router.post("/auth/login")
async def login(input: LoginInput, response: Response):
    email = input.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(input.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    user_id = str(user["_id"])
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {"id": user_id, "email": email, "name": user.get("name"), "role": user.get("role")}

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return user

@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token")
    response.delete_cookie("refresh_token")
    return {"message": "Logged out successfully"}

class ClienteCreate(BaseModel):
    nome: str
    cpf: str
    telefone: str
    email: Optional[EmailStr] = None
    data_nascimento: Optional[str] = None
    endereco: Optional[str] = None

class ClienteUpdate(BaseModel):
    nome: Optional[str] = None
    cpf: Optional[str] = None
    telefone: Optional[str] = None
    email: Optional[EmailStr] = None
    data_nascimento: Optional[str] = None
    endereco: Optional[str] = None

@api_router.post("/clientes")
async def criar_cliente(cliente: ClienteCreate, user: dict = Depends(get_current_user)):
    cliente_doc = cliente.model_dump()
    cliente_doc["created_at"] = datetime.now(timezone.utc)
    cliente_doc["created_by"] = user["id"]
    result = await db.clientes.insert_one(cliente_doc)
    cliente_doc["_id"] = str(result.inserted_id)
    return cliente_doc

@api_router.get("/clientes")
async def listar_clientes(user: dict = Depends(get_current_user)):
    clientes = await db.clientes.find({}, {"password_hash": 0}).to_list(1000)
    for cliente in clientes:
        cliente["_id"] = str(cliente["_id"])
    return clientes

@api_router.get("/clientes/{cliente_id}")
async def get_cliente(cliente_id: str, user: dict = Depends(get_current_user)):
    cliente = await db.clientes.find_one({"_id": ObjectId(cliente_id)})
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    cliente["_id"] = str(cliente["_id"])
    return cliente

@api_router.put("/clientes/{cliente_id}")
async def atualizar_cliente(cliente_id: str, cliente: ClienteUpdate, user: dict = Depends(get_current_user)):
    update_data = {k: v for k, v in cliente.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="Nenhum dado para atualizar")
    update_data["updated_at"] = datetime.now(timezone.utc)
    result = await db.clientes.update_one({"_id": ObjectId(cliente_id)}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    return {"message": "Cliente atualizado com sucesso"}

@api_router.delete("/clientes/{cliente_id}")
async def deletar_cliente(cliente_id: str, user: dict = Depends(get_current_user)):
    result = await db.clientes.delete_one({"_id": ObjectId(cliente_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    return {"message": "Cliente deletado com sucesso"}

class AgendamentoCreate(BaseModel):
    cliente_id: str
    profissional_id: str
    procedimento_id: str
    data_hora: str
    status: str = "pendente"
    observacoes: Optional[str] = None

@api_router.post("/agendamentos")
async def criar_agendamento(agendamento: AgendamentoCreate, user: dict = Depends(get_current_user)):
    agendamento_doc = agendamento.model_dump()
    agendamento_doc["created_at"] = datetime.now(timezone.utc)
    agendamento_doc["created_by"] = user["id"]
    result = await db.agendamentos.insert_one(agendamento_doc)
    agendamento_doc["_id"] = str(result.inserted_id)
    return agendamento_doc

@api_router.get("/agendamentos")
async def listar_agendamentos(user: dict = Depends(get_current_user)):
    agendamentos = await db.agendamentos.find({}).to_list(1000)
    for agendamento in agendamentos:
        agendamento["_id"] = str(agendamento["_id"])
    return agendamentos

@api_router.put("/agendamentos/{agendamento_id}")
async def atualizar_agendamento(agendamento_id: str, status: str, user: dict = Depends(get_current_user)):
    result = await db.agendamentos.update_one({"_id": ObjectId(agendamento_id)}, {"$set": {"status": status, "updated_at": datetime.now(timezone.utc)}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Agendamento não encontrado")
    return {"message": "Agendamento atualizado"}

@api_router.delete("/agendamentos/{agendamento_id}")
async def deletar_agendamento(agendamento_id: str, user: dict = Depends(get_current_user)):
    result = await db.agendamentos.delete_one({"_id": ObjectId(agendamento_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Agendamento não encontrado")
    return {"message": "Agendamento deletado"}

class ProcedimentoCreate(BaseModel):
    nome: str
    descricao: Optional[str] = None
    duracao_minutos: int
    valor: float
    categoria: Optional[str] = None

@api_router.post("/procedimentos")
async def criar_procedimento(procedimento: ProcedimentoCreate, user: dict = Depends(get_current_user)):
    procedimento_doc = procedimento.model_dump()
    procedimento_doc["created_at"] = datetime.now(timezone.utc)
    result = await db.procedimentos.insert_one(procedimento_doc)
    procedimento_doc["_id"] = str(result.inserted_id)
    return procedimento_doc

@api_router.get("/procedimentos")
async def listar_procedimentos(user: dict = Depends(get_current_user)):
    procedimentos = await db.procedimentos.find({}).to_list(1000)
    for proc in procedimentos:
        proc["_id"] = str(proc["_id"])
    return procedimentos

class ProfissionalCreate(BaseModel):
    nome: str
    especialidade: str
    telefone: str
    email: Optional[EmailStr] = None
    comissao_percentual: Optional[float] = 0

@api_router.post("/profissionais")
async def criar_profissional(profissional: ProfissionalCreate, user: dict = Depends(get_current_user)):
    prof_doc = profissional.model_dump()
    prof_doc["created_at"] = datetime.now(timezone.utc)
    result = await db.profissionais.insert_one(prof_doc)
    prof_doc["_id"] = str(result.inserted_id)
    return prof_doc

@api_router.get("/profissionais")
async def listar_profissionais(user: dict = Depends(get_current_user)):
    profissionais = await db.profissionais.find({}).to_list(1000)
    for prof in profissionais:
        prof["_id"] = str(prof["_id"])
    return profissionais

class FichaAnamneseCreate(BaseModel):
    cliente_id: str
    historico_medico: Optional[str] = None
    alergias: Optional[str] = None
    medicamentos: Optional[str] = None
    tratamentos_anteriores: Optional[str] = None
    fototipo_pele: Optional[str] = None
    termo_consentimento: bool = False

@api_router.post("/fichas-anamnese")
async def criar_ficha_anamnese(ficha: FichaAnamneseCreate, user: dict = Depends(get_current_user)):
    ficha_doc = ficha.model_dump()
    ficha_doc["created_at"] = datetime.now(timezone.utc)
    ficha_doc["created_by"] = user["id"]
    result = await db.fichas_anamnese.insert_one(ficha_doc)
    ficha_doc["_id"] = str(result.inserted_id)
    return ficha_doc

@api_router.get("/fichas-anamnese/{cliente_id}")
async def get_ficha_anamnese(cliente_id: str, user: dict = Depends(get_current_user)):
    ficha = await db.fichas_anamnese.find_one({"cliente_id": cliente_id})
    if not ficha:
        raise HTTPException(status_code=404, detail="Ficha não encontrada")
    ficha["_id"] = str(ficha["_id"])
    return ficha

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(user: dict = Depends(get_current_user)):
    total_clientes = await db.clientes.count_documents({})
    total_agendamentos = await db.agendamentos.count_documents({})
    agendamentos_hoje = await db.agendamentos.count_documents({
        "data_hora": {"$gte": datetime.now(timezone.utc).strftime("%Y-%m-%d")}
    })
    
    return {
        "total_clientes": total_clientes,
        "total_agendamentos": total_agendamentos,
        "agendamentos_hoje": agendamentos_hoje,
        "receita_mes": 0
    }

class ConfigClinicaUpdate(BaseModel):
    nome_clinica: Optional[str] = None
    cnpj: Optional[str] = None
    endereco: Optional[str] = None
    telefone: Optional[str] = None
    horario_funcionamento: Optional[dict] = None

@api_router.get("/configuracao/clinica")
async def get_config_clinica(user: dict = Depends(get_current_user)):
    config = await db.configuracao_clinica.find_one({})
    if config:
        config["_id"] = str(config["_id"])
    return config or {}

@api_router.put("/configuracao/clinica")
async def atualizar_config_clinica(config: ConfigClinicaUpdate, user: dict = Depends(get_current_user)):
    config_data = {k: v for k, v in config.model_dump().items() if v is not None}
    config_data["updated_at"] = datetime.now(timezone.utc)
    
    existing = await db.configuracao_clinica.find_one({})
    if existing:
        await db.configuracao_clinica.update_one({}, {"$set": config_data})
    else:
        await db.configuracao_clinica.insert_one(config_data)
    
    return {"message": "Configuração atualizada"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    await db.users.create_index("email", unique=True)
    
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@clinica.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        hashed = hash_password(admin_password)
        await db.users.insert_one({
            "email": admin_email,
            "password_hash": hashed,
            "name": "Admin",
            "role": "admin",
            "created_at": datetime.now(timezone.utc)
        })
        logger.info(f"Admin user created: {admin_email}")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})
        logger.info(f"Admin password updated")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
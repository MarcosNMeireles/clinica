"""Backend API tests for Clinica Estetica SaaS"""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://clinic-saas-8.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@clinica.com"
ADMIN_PASSWORD = "admin123"


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def auth_session(session):
    r = session.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"Login failed: {r.status_code} {r.text}"
    # cookies should now be set on session
    return session


# Auth tests
class TestAuth:
    def test_login_success(self, session):
        r = session.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        data = r.json()
        assert data["email"] == ADMIN_EMAIL
        assert "access_token" in r.cookies

    def test_login_invalid(self, session):
        r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong"})
        assert r.status_code == 401

    def test_me(self, auth_session):
        r = auth_session.get(f"{API}/auth/me")
        assert r.status_code == 200
        assert r.json()["email"] == ADMIN_EMAIL

    def test_register_duplicate(self, session):
        r = session.post(f"{API}/auth/register", json={
            "email": ADMIN_EMAIL, "password": "any", "name": "x"
        })
        assert r.status_code == 400

    def test_register_new_user(self, session):
        email = f"test_{uuid.uuid4().hex[:8]}@test.com"
        r = session.post(f"{API}/auth/register", json={
            "email": email, "password": "pass1234", "name": "Test User"
        })
        assert r.status_code == 200, r.text
        assert r.json()["email"] == email


# Clientes CRUD
class TestClientes:
    cliente_id = None

    def test_create_cliente(self, auth_session):
        payload = {
            "nome": "TEST_Cliente",
            "cpf": "12345678901",
            "telefone": "11999999999",
            "email": "test_cliente@test.com",
        }
        r = auth_session.post(f"{API}/clientes", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["nome"] == "TEST_Cliente"
        assert "_id" in data
        TestClientes.cliente_id = data["_id"]

    def test_list_clientes(self, auth_session):
        r = auth_session.get(f"{API}/clientes")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_get_cliente(self, auth_session):
        assert TestClientes.cliente_id
        r = auth_session.get(f"{API}/clientes/{TestClientes.cliente_id}")
        assert r.status_code == 200
        assert r.json()["nome"] == "TEST_Cliente"

    def test_update_cliente(self, auth_session):
        r = auth_session.put(f"{API}/clientes/{TestClientes.cliente_id}",
                             json={"nome": "TEST_Cliente_Updated"})
        assert r.status_code == 200
        # verify
        g = auth_session.get(f"{API}/clientes/{TestClientes.cliente_id}")
        assert g.json()["nome"] == "TEST_Cliente_Updated"

    def test_unauth_access(self):
        r = requests.get(f"{API}/clientes")
        assert r.status_code == 401


# Procedimentos
class TestProcedimentos:
    def test_create_and_list(self, auth_session):
        payload = {"nome": "TEST_Limpeza", "duracao_minutos": 60, "valor": 150.0}
        r = auth_session.post(f"{API}/procedimentos", json=payload)
        assert r.status_code == 200, r.text
        assert r.json()["nome"] == "TEST_Limpeza"
        l = auth_session.get(f"{API}/procedimentos")
        assert l.status_code == 200
        assert any(p["nome"] == "TEST_Limpeza" for p in l.json())


# Profissionais
class TestProfissionais:
    prof_id = None

    def test_create_profissional(self, auth_session):
        payload = {"nome": "TEST_Prof", "especialidade": "Esteticista", "telefone": "11988888888"}
        r = auth_session.post(f"{API}/profissionais", json=payload)
        assert r.status_code == 200, r.text
        TestProfissionais.prof_id = r.json()["_id"]

    def test_list_profissionais(self, auth_session):
        r = auth_session.get(f"{API}/profissionais")
        assert r.status_code == 200
        assert any(p["nome"] == "TEST_Prof" for p in r.json())


# Agendamentos
class TestAgendamentos:
    ag_id = None

    def test_create_agendamento(self, auth_session):
        payload = {
            "cliente_id": TestClientes.cliente_id or "000000000000000000000000",
            "profissional_id": TestProfissionais.prof_id or "000000000000000000000000",
            "procedimento_id": "000000000000000000000000",
            "data_hora": "2026-02-01T10:00:00Z",
        }
        r = auth_session.post(f"{API}/agendamentos", json=payload)
        assert r.status_code == 200, r.text
        TestAgendamentos.ag_id = r.json()["_id"]

    def test_list_agendamentos(self, auth_session):
        r = auth_session.get(f"{API}/agendamentos")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_update_status_agendamento(self, auth_session):
        # endpoint expects status as query param
        r = auth_session.put(f"{API}/agendamentos/{TestAgendamentos.ag_id}?status=confirmado")
        assert r.status_code == 200, r.text


# Ficha Anamnese
class TestFichaAnamnese:
    def test_create_and_get_ficha(self, auth_session):
        payload = {
            "cliente_id": TestClientes.cliente_id,
            "historico_medico": "Sem histórico",
            "alergias": "Nenhuma",
            "termo_consentimento": True,
        }
        r = auth_session.post(f"{API}/fichas-anamnese", json=payload)
        assert r.status_code == 200, r.text
        g = auth_session.get(f"{API}/fichas-anamnese/{TestClientes.cliente_id}")
        assert g.status_code == 200
        assert g.json()["historico_medico"] == "Sem histórico"


# Dashboard
class TestDashboard:
    def test_dashboard_stats(self, auth_session):
        r = auth_session.get(f"{API}/dashboard/stats")
        assert r.status_code == 200, r.text
        data = r.json()
        for k in ("total_clientes", "total_agendamentos", "agendamentos_hoje", "receita_mes"):
            assert k in data


# Config Clinica
class TestConfigClinica:
    def test_get_and_update_config(self, auth_session):
        r = auth_session.put(f"{API}/configuracao/clinica", json={
            "nome_clinica": "TEST_Clinica", "telefone": "1133334444"
        })
        assert r.status_code == 200, r.text
        g = auth_session.get(f"{API}/configuracao/clinica")
        assert g.status_code == 200
        assert g.json().get("nome_clinica") == "TEST_Clinica"


# Cleanup
class TestCleanup:
    def test_delete_cliente(self, auth_session):
        if TestClientes.cliente_id:
            r = auth_session.delete(f"{API}/clientes/{TestClientes.cliente_id}")
            assert r.status_code == 200

    def test_delete_agendamento(self, auth_session):
        if TestAgendamentos.ag_id:
            r = auth_session.delete(f"{API}/agendamentos/{TestAgendamentos.ag_id}")
            assert r.status_code == 200

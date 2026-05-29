import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Plus, Package } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Produto() {
  const [procedimentos, setProcedimentos] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    duracao_minutos: 0,
    valor: 0,
    categoria: ''
  });

  useEffect(() => {
    loadProcedimentos();
  }, []);

  const loadProcedimentos = async () => {
    try {
      const response = await axios.get(`${API}/procedimentos`, { withCredentials: true });
      setProcedimentos(response.data);
    } catch (error) {
      toast.error('Erro ao carregar procedimentos');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/procedimentos`, formData, { withCredentials: true });
      toast.success('✅ Procedimento cadastrado com sucesso!');
      setDialogOpen(false);
      setFormData({ nome: '', descricao: '', duracao_minutos: 0, valor: 0, categoria: '' });
      loadProcedimentos();
    } catch (error) {
      toast.error('Erro ao cadastrar procedimento');
    }
  };

  return (
    <div className="space-y-6" data-testid="produto-page">
      <Card className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Catálogo de Procedimentos</CardTitle>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  data-testid="new-procedimento-btn"
                  className="rounded-xl"
                  style={{ backgroundColor: '#B76E79' }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Procedimento
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-2xl">
                <DialogHeader>
                  <DialogTitle>Cadastrar Novo Procedimento</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="nome">Nome do Procedimento</Label>
                    <Input
                      id="nome"
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                      required
                      data-testid="procedimento-nome-input"
                      className="rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="descricao">Descrição</Label>
                    <Input
                      id="descricao"
                      value={formData.descricao}
                      onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                      data-testid="procedimento-descricao-input"
                      className="rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="duracao">Duração (minutos)</Label>
                    <Input
                      id="duracao"
                      type="number"
                      min="0"
                      value={formData.duracao_minutos}
                      onChange={(e) => setFormData({ ...formData, duracao_minutos: parseInt(e.target.value) })}
                      required
                      data-testid="procedimento-duracao-input"
                      className="rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="valor">Valor (R$)</Label>
                    <Input
                      id="valor"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.valor}
                      onChange={(e) => setFormData({ ...formData, valor: parseFloat(e.target.value) })}
                      required
                      data-testid="procedimento-valor-input"
                      className="rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="categoria">Categoria</Label>
                    <Input
                      id="categoria"
                      value={formData.categoria}
                      onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                      data-testid="procedimento-categoria-input"
                      className="rounded-lg"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full rounded-xl"
                    data-testid="submit-procedimento-btn"
                    style={{ backgroundColor: '#B76E79' }}
                  >
                    Cadastrar
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {procedimentos.length === 0 ? (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                Nenhum procedimento cadastrado
              </div>
            ) : (
              procedimentos.map((proc) => (
                <Card
                  key={proc._id}
                  className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] card-hover"
                  data-testid={`procedimento-card-${proc._id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col space-y-3">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#F9F6F7' }}>
                        <Package className="w-6 h-6" style={{ color: '#D4AF37' }} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{proc.nome}</h3>
                        {proc.descricao && <p className="text-sm text-muted-foreground mt-1">{proc.descricao}</p>}
                        {proc.categoria && (
                          <span className="inline-block mt-2 px-3 py-1 text-xs rounded-full" style={{ backgroundColor: '#F9F6F7', color: '#B76E79' }}>
                            {proc.categoria}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <div>
                          <p className="text-xs text-muted-foreground">Duração</p>
                          <p className="font-medium">{proc.duracao_minutos} min</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Valor</p>
                          <p className="font-semibold text-lg" style={{ color: '#B76E79' }}>R$ {proc.valor.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
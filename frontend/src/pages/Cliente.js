import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Cliente() {
  const [clientes, setClientes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    telefone: '',
    email: '',
    data_nascimento: '',
    endereco: ''
  });

  useEffect(() => {
    loadClientes();
  }, []);

  const loadClientes = async () => {
    try {
      const response = await axios.get(`${API}/clientes`, { withCredentials: true });
      setClientes(response.data);
    } catch (error) {
      toast.error('Erro ao carregar clientes');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/clientes`, formData, { withCredentials: true });
      toast.success('✅ Cliente cadastrado com sucesso!');
      setDialogOpen(false);
      setFormData({ nome: '', cpf: '', telefone: '', email: '', data_nascimento: '', endereco: '' });
      loadClientes();
    } catch (error) {
      toast.error('Erro ao cadastrar cliente');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Deseja realmente excluir este cliente?')) {
      try {
        await axios.delete(`${API}/clientes/${id}`, { withCredentials: true });
        toast.success('Cliente excluído com sucesso');
        loadClientes();
      } catch (error) {
        toast.error('Erro ao excluir cliente');
      }
    }
  };

  const filteredClientes = clientes.filter(c =>
    c.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.cpf.includes(searchTerm) ||
    (c.telefone && c.telefone.includes(searchTerm))
  );

  return (
    <div className="space-y-6" data-testid="cliente-page">
      <Card className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Gestão de Clientes</CardTitle>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  data-testid="new-cliente-btn"
                  className="rounded-xl"
                  style={{ backgroundColor: '#B76E79' }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Cliente
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-2xl">
                <DialogHeader>
                  <DialogTitle>Cadastrar Novo Cliente</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="nome">Nome Completo</Label>
                    <Input
                      id="nome"
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                      required
                      data-testid="cliente-nome-input"
                      className="rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cpf">CPF</Label>
                    <Input
                      id="cpf"
                      value={formData.cpf}
                      onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                      required
                      data-testid="cliente-cpf-input"
                      className="rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="telefone">Telefone</Label>
                    <Input
                      id="telefone"
                      value={formData.telefone}
                      onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                      required
                      data-testid="cliente-telefone-input"
                      className="rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      data-testid="cliente-email-input"
                      className="rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="data_nascimento">Data de Nascimento</Label>
                    <Input
                      id="data_nascimento"
                      type="date"
                      value={formData.data_nascimento}
                      onChange={(e) => setFormData({ ...formData, data_nascimento: e.target.value })}
                      data-testid="cliente-nascimento-input"
                      className="rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="endereco">Endereço</Label>
                    <Input
                      id="endereco"
                      value={formData.endereco}
                      onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                      data-testid="cliente-endereco-input"
                      className="rounded-lg"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full rounded-xl"
                    data-testid="submit-cliente-btn"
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
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome, CPF ou telefone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 rounded-lg"
                data-testid="search-cliente-input"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredClientes.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                Nenhum cliente encontrado
              </div>
            ) : (
              filteredClientes.map((cliente) => (
                <div
                  key={cliente._id}
                  className="flex items-center justify-between p-6 rounded-xl border border-border hover:shadow-md transition-all"
                  data-testid={`cliente-item-${cliente._id}`}
                >
                  <div>
                    <h3 className="font-semibold text-lg">{cliente.nome}</h3>
                    <p className="text-sm text-muted-foreground">CPF: {cliente.cpf}</p>
                    <p className="text-sm text-muted-foreground">Tel: {cliente.telefone}</p>
                    {cliente.email && <p className="text-sm text-muted-foreground">{cliente.email}</p>}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="rounded-lg">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-lg text-destructive"
                      onClick={() => handleDelete(cliente._id)}
                      data-testid={`delete-cliente-${cliente._id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
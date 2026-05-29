import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Plus, UserCircle } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Usuario() {
  const [profissionais, setProfissionais] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    especialidade: '',
    telefone: '',
    email: '',
    comissao_percentual: 0
  });

  useEffect(() => {
    loadProfissionais();
  }, []);

  const loadProfissionais = async () => {
    try {
      const response = await axios.get(`${API}/profissionais`, { withCredentials: true });
      setProfissionais(response.data);
    } catch (error) {
      toast.error('Erro ao carregar profissionais');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/profissionais`, formData, { withCredentials: true });
      toast.success('✅ Profissional cadastrado com sucesso!');
      setDialogOpen(false);
      setFormData({ nome: '', especialidade: '', telefone: '', email: '', comissao_percentual: 0 });
      loadProfissionais();
    } catch (error) {
      toast.error('Erro ao cadastrar profissional');
    }
  };

  return (
    <div className="space-y-6" data-testid="usuario-page">
      <Card className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Profissionais da Clínica</CardTitle>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  data-testid="new-profissional-btn"
                  className="rounded-xl"
                  style={{ backgroundColor: '#B76E79' }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Profissional
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-2xl">
                <DialogHeader>
                  <DialogTitle>Cadastrar Novo Profissional</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="nome">Nome Completo</Label>
                    <Input
                      id="nome"
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                      required
                      data-testid="profissional-nome-input"
                      className="rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="especialidade">Especialidade</Label>
                    <Input
                      id="especialidade"
                      value={formData.especialidade}
                      onChange={(e) => setFormData({ ...formData, especialidade: e.target.value })}
                      required
                      data-testid="profissional-especialidade-input"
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
                      data-testid="profissional-telefone-input"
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
                      data-testid="profissional-email-input"
                      className="rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="comissao">Comissão (%)</Label>
                    <Input
                      id="comissao"
                      type="number"
                      min="0"
                      max="100"
                      value={formData.comissao_percentual}
                      onChange={(e) => setFormData({ ...formData, comissao_percentual: parseFloat(e.target.value) })}
                      data-testid="profissional-comissao-input"
                      className="rounded-lg"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full rounded-xl"
                    data-testid="submit-profissional-btn"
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
            {profissionais.length === 0 ? (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                Nenhum profissional cadastrado
              </div>
            ) : (
              profissionais.map((prof) => (
                <Card
                  key={prof._id}
                  className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] card-hover"
                  data-testid={`profissional-card-${prof._id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F9F6F7' }}>
                        <UserCircle className="w-12 h-12" style={{ color: '#B76E79' }} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{prof.nome}</h3>
                        <p className="text-sm" style={{ color: '#D4AF37' }}>{prof.especialidade}</p>
                        <p className="text-sm text-muted-foreground mt-2">{prof.telefone}</p>
                        {prof.email && <p className="text-xs text-muted-foreground">{prof.email}</p>}
                        {prof.comissao_percentual > 0 && (
                          <p className="text-sm mt-2 font-medium" style={{ color: '#B76E79' }}>
                            Comissão: {prof.comissao_percentual}%
                          </p>
                        )}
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
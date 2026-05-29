import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Configuracao() {
  const [clinicaData, setClinicaData] = useState({
    nome_clinica: '',
    cnpj: '',
    endereco: '',
    telefone: ''
  });

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const response = await axios.get(`${API}/configuracao/clinica`, { withCredentials: true });
      if (response.data) {
        setClinicaData(response.data);
      }
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API}/configuracao/clinica`, clinicaData, { withCredentials: true });
      toast.success('✅ Configurações atualizadas com sucesso!');
    } catch (error) {
      toast.error('Erro ao atualizar configurações');
    }
  };

  return (
    <div className="space-y-6" data-testid="configuracao-page">
      <Card className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <CardHeader>
          <CardTitle>Configurações da Clínica</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="dados" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="dados">Dados da Clínica</TabsTrigger>
              <TabsTrigger value="horarios">Horário de Funcionamento</TabsTrigger>
            </TabsList>

            <TabsContent value="dados">
              <form onSubmit={handleSubmit} className="space-y-6 mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="nome_clinica">Nome da Clínica</Label>
                    <Input
                      id="nome_clinica"
                      value={clinicaData.nome_clinica}
                      onChange={(e) => setClinicaData({ ...clinicaData, nome_clinica: e.target.value })}
                      className="rounded-lg"
                      data-testid="clinica-nome-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cnpj">CNPJ</Label>
                    <Input
                      id="cnpj"
                      value={clinicaData.cnpj}
                      onChange={(e) => setClinicaData({ ...clinicaData, cnpj: e.target.value })}
                      className="rounded-lg"
                      data-testid="clinica-cnpj-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="endereco">Endereço</Label>
                    <Input
                      id="endereco"
                      value={clinicaData.endereco}
                      onChange={(e) => setClinicaData({ ...clinicaData, endereco: e.target.value })}
                      className="rounded-lg"
                      data-testid="clinica-endereco-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="telefone">Telefone</Label>
                    <Input
                      id="telefone"
                      value={clinicaData.telefone}
                      onChange={(e) => setClinicaData({ ...clinicaData, telefone: e.target.value })}
                      className="rounded-lg"
                      data-testid="clinica-telefone-input"
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  className="rounded-xl"
                  data-testid="save-config-btn"
                  style={{ backgroundColor: '#B76E79' }}
                >
                  Salvar Configurações
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="horarios">
              <div className="space-y-6 mt-6">
                <p className="text-muted-foreground">Configure os horários de funcionamento da clínica.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label>Segunda a Sexta</Label>
                    <div className="flex gap-2 mt-2">
                      <Input type="time" defaultValue="09:00" className="rounded-lg" />
                      <Input type="time" defaultValue="18:00" className="rounded-lg" />
                    </div>
                  </div>
                  <div>
                    <Label>Sábado</Label>
                    <div className="flex gap-2 mt-2">
                      <Input type="time" defaultValue="09:00" className="rounded-lg" />
                      <Input type="time" defaultValue="13:00" className="rounded-lg" />
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
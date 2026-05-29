import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Checkbox } from '../components/ui/checkbox';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Ficha() {
  const [clientes, setClientes] = useState([]);
  const [selectedCliente, setSelectedCliente] = useState('');
  const [formData, setFormData] = useState({
    cliente_id: '',
    historico_medico: '',
    alergias: '',
    medicamentos: '',
    tratamentos_anteriores: '',
    fototipo_pele: '',
    termo_consentimento: false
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
    if (!formData.termo_consentimento) {
      toast.error('Por favor, aceite o termo de consentimento');
      return;
    }
    try {
      await axios.post(`${API}/fichas-anamnese`, formData, { withCredentials: true });
      toast.success('✅ Ficha de anamnese criada com sucesso!');
      setFormData({
        cliente_id: '',
        historico_medico: '',
        alergias: '',
        medicamentos: '',
        tratamentos_anteriores: '',
        fototipo_pele: '',
        termo_consentimento: false
      });
      setSelectedCliente('');
    } catch (error) {
      toast.error('Erro ao criar ficha de anamnese');
    }
  };

  return (
    <div className="space-y-6" data-testid="ficha-page">
      <Card className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <CardHeader>
          <CardTitle>Ficha de Anamnese</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="cliente">Selecionar Cliente</Label>
              <Select
                value={selectedCliente}
                onValueChange={(value) => {
                  setSelectedCliente(value);
                  setFormData({ ...formData, cliente_id: value });
                }}
              >
                <SelectTrigger className="rounded-lg" data-testid="select-cliente">
                  <SelectValue placeholder="Escolha um cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clientes.map((cliente) => (
                    <SelectItem key={cliente._id} value={cliente._id}>
                      {cliente.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="historico_medico">Histórico Médico</Label>
                <Textarea
                  id="historico_medico"
                  value={formData.historico_medico}
                  onChange={(e) => setFormData({ ...formData, historico_medico: e.target.value })}
                  className="rounded-lg min-h-[100px]"
                  data-testid="historico-input"
                />
              </div>

              <div>
                <Label htmlFor="alergias">Alergias</Label>
                <Textarea
                  id="alergias"
                  value={formData.alergias}
                  onChange={(e) => setFormData({ ...formData, alergias: e.target.value })}
                  className="rounded-lg min-h-[100px]"
                  data-testid="alergias-input"
                />
              </div>

              <div>
                <Label htmlFor="medicamentos">Medicamentos em Uso</Label>
                <Textarea
                  id="medicamentos"
                  value={formData.medicamentos}
                  onChange={(e) => setFormData({ ...formData, medicamentos: e.target.value })}
                  className="rounded-lg min-h-[100px]"
                  data-testid="medicamentos-input"
                />
              </div>

              <div>
                <Label htmlFor="tratamentos_anteriores">Tratamentos Anteriores</Label>
                <Textarea
                  id="tratamentos_anteriores"
                  value={formData.tratamentos_anteriores}
                  onChange={(e) => setFormData({ ...formData, tratamentos_anteriores: e.target.value })}
                  className="rounded-lg min-h-[100px]"
                  data-testid="tratamentos-input"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="fototipo_pele">Fototipo de Pele</Label>
              <Select
                value={formData.fototipo_pele}
                onValueChange={(value) => setFormData({ ...formData, fototipo_pele: value })}
              >
                <SelectTrigger className="rounded-lg" data-testid="select-fototipo">
                  <SelectValue placeholder="Selecione o fototipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="I">I - Muito Clara</SelectItem>
                  <SelectItem value="II">II - Clara</SelectItem>
                  <SelectItem value="III">III - Morena Clara</SelectItem>
                  <SelectItem value="IV">IV - Morena Moderada</SelectItem>
                  <SelectItem value="V">V - Morena Escura</SelectItem>
                  <SelectItem value="VI">VI - Negra</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="termo_consentimento"
                checked={formData.termo_consentimento}
                onCheckedChange={(checked) => setFormData({ ...formData, termo_consentimento: checked })}
                data-testid="termo-checkbox"
              />
              <label
                htmlFor="termo_consentimento"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Declaro que li e aceito os termos de consentimento para realização dos procedimentos estéticos.
              </label>
            </div>

            <Button
              type="submit"
              className="w-full rounded-xl"
              data-testid="submit-ficha-btn"
              style={{ backgroundColor: '#B76E79' }}
            >
              Salvar Ficha de Anamnese
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
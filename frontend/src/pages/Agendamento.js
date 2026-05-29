import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Calendar as CalendarIcon, Plus, Users, DollarSign, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Agendamento() {
  const [stats, setStats] = useState(null);
  const [agendamentos, setAgendamentos] = useState([]);
  const [viewMode, setViewMode] = useState('day');

  useEffect(() => {
    loadStats();
    loadAgendamentos();
  }, []);

  const loadStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`, { withCredentials: true });
      setStats(response.data);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  };

  const loadAgendamentos = async () => {
    try {
      const response = await axios.get(`${API}/agendamentos`, { withCredentials: true });
      setAgendamentos(response.data);
    } catch (error) {
      toast.error('Erro ao carregar agendamentos');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      confirmado: 'bg-green-500',
      pendente: 'bg-amber-500',
      cancelado: 'bg-red-500',
      concluido: 'bg-blue-500'
    };
    return colors[status] || 'bg-gray-500';
  };

  return (
    <div className="space-y-6" data-testid="agendamento-page">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clientes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold" style={{ color: '#B76E79' }}>
              {stats?.total_clientes || 0}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Agendamentos Hoje</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold" style={{ color: '#D4AF37' }}>
              {stats?.agendamentos_hoje || 0}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Agendamentos</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{stats?.total_agendamentos || 0}</div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Mês</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">R$ {stats?.receita_mes || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Calendar View Controls */}
      <Card className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Calendário de Agendamentos</CardTitle>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'day' ? 'default' : 'outline'}
                onClick={() => setViewMode('day')}
                data-testid="view-day-btn"
                className="rounded-xl"
                style={viewMode === 'day' ? { backgroundColor: '#B76E79' } : {}}
              >
                Dia
              </Button>
              <Button
                variant={viewMode === 'week' ? 'default' : 'outline'}
                onClick={() => setViewMode('week')}
                data-testid="view-week-btn"
                className="rounded-xl"
                style={viewMode === 'week' ? { backgroundColor: '#B76E79' } : {}}
              >
                Semana
              </Button>
              <Button
                variant={viewMode === 'month' ? 'default' : 'outline'}
                onClick={() => setViewMode('month')}
                data-testid="view-month-btn"
                className="rounded-xl"
                style={viewMode === 'month' ? { backgroundColor: '#B76E79' } : {}}
              >
                Mês
              </Button>
              <Button
                data-testid="new-agendamento-btn"
                className="rounded-xl ml-4"
                style={{ backgroundColor: '#D4AF37' }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Novo Agendamento
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Agendamentos List */}
          <div className="space-y-4">
            {agendamentos.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                Nenhum agendamento encontrado
              </div>
            ) : (
              agendamentos.map((ag) => (
                <div
                  key={ag._id}
                  className="flex items-center justify-between p-4 rounded-xl border border-border hover:shadow-md transition-all"
                  data-testid={`agendamento-item-${ag._id}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(ag.status)}`}></div>
                    <div>
                      <p className="font-medium">{ag.data_hora}</p>
                      <p className="text-sm text-muted-foreground">{ag.observacoes || 'Sem observações'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(ag.status)} text-white`}>
                      {ag.status}
                    </span>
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
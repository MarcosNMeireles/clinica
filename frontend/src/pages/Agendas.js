import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { CalendarDays } from 'lucide-react';

export default function Agendas() {
  const profissionais = [
    { id: 1, nome: 'Dra. Ana Silva', horarios: ['09:00', '10:00', '11:00', '14:00', '15:00'] },
    { id: 2, nome: 'Dra. Maria Santos', horarios: ['09:30', '11:00', '13:00', '15:30'] },
    { id: 3, nome: 'Dr. João Costa', horarios: ['10:00', '11:30', '14:30', '16:00'] }
  ];

  return (
    <div className="space-y-6" data-testid="agendas-page">
      <Card className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <CardHeader>
          <CardTitle>Múltiplas Agendas - Visão Diária</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {profissionais.map((prof) => (
              <Card key={prof.id} className="rounded-xl border-2" style={{ borderColor: '#EAE0E2' }}>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <CalendarDays className="h-5 w-5" style={{ color: '#B76E79' }} />
                    {prof.nome}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {prof.horarios.map((horario, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-border hover:shadow-md transition-all cursor-pointer"
                        data-testid={`horario-${prof.id}-${idx}`}
                      >
                        <p className="font-medium">{horario}</p>
                        <p className="text-xs text-muted-foreground">Disponível</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
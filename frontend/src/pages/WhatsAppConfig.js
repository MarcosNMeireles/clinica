import React, { useState } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Switch } from '../components/ui/switch';
import { Textarea } from '../components/ui/textarea';
import { MessageSquare, Send, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function WhatsAppConfig() {
  const [config, setConfig] = useState({
    lembretes_ativados: false,
    mensagem_lembrete: 'Olá! Lembrando que você tem consulta amanhã às {horario}. Até breve!',
    mensagem_aniversario: 'Feliz aniversário! Desejamos um dia incrível! 🎉',
    webhook_url: '',
    ia_ativada: false
  });

  const handleSave = () => {
    toast.success('✅ Configurações do WhatsApp salvas com sucesso!');
  };

  return (
    <div className="space-y-6" data-testid="whatsapp-config-page">
      <Card className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" style={{ color: '#B76E79' }} />
            Configurações do WhatsApp
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 rounded-xl" style={{ backgroundColor: '#F9F6F7' }}>
            <div>
              <h3 className="font-medium">Status da Conexão</h3>
              <p className="text-sm text-muted-foreground">WhatsApp Business API</p>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium">Conectado</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="lembretes">Lembretes Automáticos</Label>
                <p className="text-xs text-muted-foreground">Enviar lembretes na véspera das consultas</p>
              </div>
              <Switch
                id="lembretes"
                checked={config.lembretes_ativados}
                onCheckedChange={(checked) => setConfig({ ...config, lembretes_ativados: checked })}
                data-testid="lembretes-switch"
              />
            </div>

            {config.lembretes_ativados && (
              <div>
                <Label htmlFor="mensagem_lembrete">Mensagem de Lembrete</Label>
                <Textarea
                  id="mensagem_lembrete"
                  value={config.mensagem_lembrete}
                  onChange={(e) => setConfig({ ...config, mensagem_lembrete: e.target.value })}
                  className="rounded-lg min-h-[100px] mt-2"
                  data-testid="mensagem-lembrete-input"
                />
                <p className="text-xs text-muted-foreground mt-1">Use {'{horario}'} para inserir o horário da consulta</p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="mensagem_aniversario">Mensagem de Aniversário</Label>
              <Textarea
                id="mensagem_aniversario"
                value={config.mensagem_aniversario}
                onChange={(e) => setConfig({ ...config, mensagem_aniversario: e.target.value })}
                className="rounded-lg min-h-[80px] mt-2"
                data-testid="mensagem-aniversario-input"
              />
            </div>
          </div>

          <div className="space-y-4 pt-6 border-t border-border">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="ia">Assistente Virtual com IA</Label>
                <p className="text-xs text-muted-foreground">Ativar Gemini 3 Flash para triagem e agendamento</p>
              </div>
              <Switch
                id="ia"
                checked={config.ia_ativada}
                onCheckedChange={(checked) => setConfig({ ...config, ia_ativada: checked })}
                data-testid="ia-switch"
              />
            </div>

            {config.ia_ativada && (
              <div>
                <Label htmlFor="webhook_url">Webhook URL</Label>
                <Input
                  id="webhook_url"
                  placeholder="https://sua-api.com/webhook"
                  value={config.webhook_url}
                  onChange={(e) => setConfig({ ...config, webhook_url: e.target.value })}
                  className="rounded-lg mt-2"
                  data-testid="webhook-url-input"
                />
                <p className="text-xs text-muted-foreground mt-1">URL para receber eventos do assistente virtual</p>
              </div>
            )}
          </div>

          <Button
            onClick={handleSave}
            className="w-full rounded-xl mt-6"
            data-testid="save-whatsapp-config-btn"
            style={{ backgroundColor: '#B76E79' }}
          >
            <Send className="h-4 w-4 mr-2" />
            Salvar Configurações
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
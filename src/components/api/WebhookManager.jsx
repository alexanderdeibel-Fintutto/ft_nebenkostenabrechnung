import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Plus, Trash2, Loader, CheckCircle, AlertCircle, Zap } from 'lucide-react';

export default function WebhookManager() {
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    events: []
  });

  useEffect(() => {
    loadWebhooks();
  }, []);

  const loadWebhooks = async () => {
    try {
      setLoading(true);
      const data = await base44.entities.WebhookEndpoint.filter(
        {},
        '-created_date'
      );
      setWebhooks(data || []);
    } catch (error) {
      console.error('Failed to load webhooks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWebhook = async () => {
    if (!formData.name.trim() || !formData.url.trim()) {
      alert('Name und URL erforderlich');
      return;
    }

    if (formData.events.length === 0) {
      alert('Mindestens ein Event erforderlich');
      return;
    }

    try {
      await base44.functions.invoke('registerWebhook', {
        name: formData.name,
        url: formData.url,
        events: formData.events
      });

      setFormData({ name: '', url: '', events: [] });
      setShowForm(false);
      loadWebhooks();
    } catch (error) {
      console.error('Failed to create webhook:', error);
      alert('Fehler beim Erstellen des Webhooks');
    }
  };

  const handleDeleteWebhook = async (webhookId) => {
    if (!confirm('Sicher, dass Sie diesen Webhook löschen möchten?')) return;

    try {
      await base44.entities.WebhookEndpoint.delete(webhookId);
      loadWebhooks();
    } catch (error) {
      console.error('Failed to delete webhook:', error);
    }
  };

  const eventOptions = [
    'document.created',
    'document.updated',
    'document.deleted',
    'document.shared',
    'collaboration.joined'
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Webhooks
        </h2>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="h-4 w-4" />
          Neuer Webhook
        </Button>
      </div>

      {showForm && (
        <Card className="border-purple-200 bg-purple-50">
          <CardContent className="p-4 space-y-3">
            <Input
              placeholder="Webhook Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="text-sm"
            />
            <Input
              placeholder="https://example.com/webhook"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              className="text-sm"
            />
            <div className="space-y-2">
              <label className="text-xs font-semibold">Events</label>
              <div className="grid grid-cols-2 gap-2">
                {eventOptions.map(event => (
                  <label key={event} className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.events.includes(event)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({ ...formData, events: [...formData.events, event] });
                        } else {
                          setFormData({
                            ...formData,
                            events: formData.events.filter(e => e !== event)
                          });
                        }
                      }}
                      className="rounded"
                    />
                    {event}
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleCreateWebhook} className="flex-1">
                Erstellen
              </Button>
              <Button
                onClick={() => setShowForm(false)}
                variant="outline"
                className="flex-1"
              >
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center p-8">
          <Loader className="h-5 w-5 animate-spin" />
        </div>
      ) : webhooks.length === 0 ? (
        <Card>
          <CardContent className="p-4 text-center text-xs text-gray-600">
            Keine Webhooks konfiguriert
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {webhooks.map((webhook) => (
            <Card key={webhook.id}>
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold text-gray-900">{webhook.name}</p>
                      {webhook.is_active ? (
                        <CheckCircle className="h-3 w-3 text-green-600" />
                      ) : (
                        <AlertCircle className="h-3 w-3 text-red-600" />
                      )}
                    </div>
                    <p className="text-xs text-gray-600 mt-1 truncate">{webhook.url}</p>
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {webhook.events.map(event => (
                        <Badge key={event} className="text-xs bg-blue-100 text-blue-800">
                          {event}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Erfolg: {webhook.delivery_count} | Fehler: {webhook.failure_count}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleDeleteWebhook(webhook.id)}
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
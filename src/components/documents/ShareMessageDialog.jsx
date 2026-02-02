import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Mail, Copy, Check } from 'lucide-react';

/**
 * ShareMessageDialog - Personalisierte Share-Nachrichten
 * Ermöglicht benutzerdefinierten Text beim Teilen von Dokumenten
 */
export default function ShareMessageDialog({
  open = false,
  onOpenChange,
  onSubmit,
  documentTitle = '',
  isLoading = false
}) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [useTemplate, setUseTemplate] = useState(true);
  const [copied, setCopied] = useState(false);

  const templates = {
    professional: `Hallo,\n\nanbei erhalten Sie Zugang zu: ${documentTitle}\n\nBeim Zugriff können Sie das Dokument einsehen und analysieren.\n\nBei Fragen stehe ich gerne zur Verfügung.`,
    casual: `Hallo,\n\nIch teile das Dokument "${documentTitle}" mit dir. Schau es dir an wenn du Zeit hast!\n\nViel Erfolg!`,
    urgent: `Hallo,\n\nIch benötige deine schnelle Prüfung des Dokuments: ${documentTitle}\n\nBitte um zeitnahe Rückmeldung.\n\nDanke!`
  };

  const handleCopyTemplate = (templateKey) => {
    const text = templates[templateKey];
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !message) {
      alert('Bitte füllen Sie E-Mail und Nachricht aus');
      return;
    }

    await onSubmit({
      email,
      message,
      documentTitle
    });

    // Reset
    setEmail('');
    setMessage(useTemplate ? templates.professional : '');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Dokument mit Nachricht teilen
          </DialogTitle>
          <DialogDescription>
            Personalisieren Sie die Share-Nachricht für den Empfänger
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">E-Mail-Adresse</label>
            <Input
              type="email"
              placeholder="empfaenger@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Template Selection */}
          {useTemplate && (
            <div className="space-y-3">
              <label className="text-sm font-medium">Nachricht-Template</label>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(templates).map(([key, text]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMessage(text)}
                    className="p-2 text-xs border rounded hover:border-primary hover:bg-primary/5 transition-colors text-left"
                  >
                    <span className="font-medium capitalize">{key}</span>
                    <p className="text-muted-foreground line-clamp-2 mt-1 text-xs">
                      {text.substring(0, 50)}...
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Message Textarea */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Nachricht</label>
            <Textarea
              placeholder="Geben Sie Ihre persönliche Nachricht ein..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              required
            />
            <div className="text-xs text-muted-foreground">
              {message.length} / 500 Zeichen
            </div>
          </div>

          {/* Toggle Templates */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="useTemplate"
              checked={useTemplate}
              onChange={(e) => {
                setUseTemplate(e.target.checked);
                if (e.target.checked && !message) {
                  setMessage(templates.professional);
                }
              }}
              className="h-4 w-4 rounded"
            />
            <label htmlFor="useTemplate" className="text-sm cursor-pointer">
              Templates verwenden
            </label>
          </div>
        </form>

        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Abbrechen
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading || !email || !message}
          >
            {isLoading ? 'Wird geteilt...' : 'Teilen'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
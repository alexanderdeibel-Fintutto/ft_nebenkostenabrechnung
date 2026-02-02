import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { MessageCircle, X, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const JUSTIFICATION_TEMPLATES = {
  maintenance: 'Wartung durchgeführt am [Datum] durch [Firma/Person]',
  repair: 'Reparatur durchgeführt wegen [Grund]',
  inspection: 'Behördliche Inspektion durchgeführt',
  contract: 'Gemäß Wartungsvertrag mit [Firma]',
  replacement: 'Austausch durchgeführt am [Datum]'
};

export default function NKCostJustification({ costId, currentJustification, onSave }) {
  const [open, setOpen] = useState(false);
  const [justification, setJustification] = useState(currentJustification || '');
  const [selectedTemplate, setSelectedTemplate] = useState('');

  const handleInsertTemplate = (template) => {
    setJustification(justification + '\n' + template);
    setSelectedTemplate('');
  };

  const handleSave = () => {
    onSave(costId, justification);
    setOpen(false);
  };

  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => setOpen(true)}
        className={justification ? 'text-green-600' : 'text-gray-400'}
      >
        <MessageCircle className="w-4 h-4" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Kostenrechtfertigung</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Notizen (Mieter können das sehen)</label>
              <Textarea
                placeholder="Erklären Sie, warum diese Kosten anfallen..."
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                rows={6}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Quick-Templates</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(JUSTIFICATION_TEMPLATES).map(([key, template]) => (
                  <Button
                    key={key}
                    variant="outline"
                    size="sm"
                    onClick={() => handleInsertTemplate(template)}
                    className="text-xs justify-start"
                  >
                    {key}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setOpen(false)}>
                <X className="w-4 h-4 mr-2" />
                Abbrechen
              </Button>
              <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
                <Check className="w-4 h-4 mr-2" />
                Speichern
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
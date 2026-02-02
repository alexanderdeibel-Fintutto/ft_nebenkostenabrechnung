import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const DOCUMENT_TYPES = [
  { value: 'lease_contract', label: 'Mietvertrag' },
  { value: 'inspection_report', label: 'Inspektionsbericht' },
  { value: 'maintenance_log', label: 'Wartungsprotokoll' },
  { value: 'certificate', label: 'Zertifikat' },
  { value: 'invoice', label: 'Rechnung' },
  { value: 'insurance', label: 'Versicherung' },
  { value: 'permit', label: 'Genehmigung' }
];

export default function WorkflowSetupForm({ propertyId, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [approvers, setApprovers] = useState([{ email: '', order: 1 }]);

  const addApprover = () => {
    setApprovers([
      ...approvers,
      { email: '', order: approvers.length + 1 }
    ]);
  };

  const removeApprover = (idx) => {
    setApprovers(approvers.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || selectedTypes.length === 0 || approvers.some(a => !a.email)) {
      toast.error('Bitte füllen Sie alle Felder aus');
      return;
    }

    setLoading(true);
    try {
      await base44.entities.DocumentApprovalWorkflow.create({
        name,
        document_types: selectedTypes,
        approvers: approvers.filter(a => a.email),
        property_id: propertyId || null,
        is_active: true
      });

      toast.success('Workflow erstellt');
      setName('');
      setSelectedTypes([]);
      setApprovers([{ email: '', order: 1 }]);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error creating workflow:', error);
      toast.error('Fehler beim Erstellen des Workflows');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Genehmigungsworkflow einrichten</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Workflow-Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z.B. Mietverträge - Grundgenehmigung"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Dokumenttypen</label>
            <div className="space-y-2">
              {DOCUMENT_TYPES.map(type => (
                <label key={type.value} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedTypes.includes(type.value)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedTypes([...selectedTypes, type.value]);
                      } else {
                        setSelectedTypes(selectedTypes.filter(t => t !== type.value));
                      }
                    }}
                    className="w-4 h-4"
                  />
                  {type.label}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Genehmiger (in Reihenfolge)</label>
            <div className="space-y-2">
              {approvers.map((approver, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-xs font-medium text-gray-500">{idx + 1}.</span>
                  <Input
                    type="email"
                    value={approver.email}
                    onChange={(e) => {
                      const newApprovers = [...approvers];
                      newApprovers[idx].email = e.target.value;
                      setApprovers(newApprovers);
                    }}
                    placeholder="E-Mail-Adresse"
                    className="text-sm"
                  />
                  {approvers.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => removeApprover(idx)}
                      className="w-8 h-8"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addApprover}
                className="gap-1 text-xs"
              >
                <Plus className="w-3 h-3" />
                Genehmiger hinzufügen
              </Button>
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Wird erstellt...' : 'Workflow erstellen'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
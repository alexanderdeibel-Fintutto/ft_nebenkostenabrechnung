import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CheckCircle, AlertCircle, Edit2, Save, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function OCRValidationPanel({ validationId, onApprove }) {
  const [validation, setValidation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editedData, setEditedData] = useState({});

  useEffect(() => {
    loadValidation();
  }, [validationId]);

  const loadValidation = async () => {
    try {
      const data = await base44.entities.OCRValidationResult.list({ id: validationId });
      if (data.length > 0) {
        setValidation(data[0]);
        setEditedData(data[0].validated_data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Validierungsergebnis konnte nicht geladen werden');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      const updates = {
        approved: true,
        manual_corrections: editing ? editedData : {}
      };

      await base44.entities.OCRValidationResult.update(validation.id, updates);
      setValidation({ ...validation, ...updates });
      setEditing(false);
      toast.success('Daten genehmigt');

      if (onApprove) {
        onApprove(editedData);
      }
    } catch (err) {
      toast.error('Fehler beim Speichern');
    }
  };

  const handleEditField = (field, value) => {
    setEditedData({
      ...editedData,
      [field]: value
    });
  };

  if (loading) {
    return <div className="text-center py-8">Lade Validierungsergebnisse...</div>;
  }

  if (!validation) {
    return <div className="text-center py-8 text-gray-500">Keine Validierungsdaten vorhanden</div>;
  }

  const changedCount = validation.validation_report.filter(r => r.status !== 'valid').length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between items-center">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="text-2xl font-bold">
                  {Math.round(validation.overall_quality_score * 100)}%
                </div>
                <div className="text-sm text-gray-600">Qualitäts-Score</div>
              </div>
              <div className="text-xs text-gray-500">
                {changedCount} Felder korrigiert/validiert
              </div>
            </div>

            <div className="text-right">
              {validation.overall_quality_score >= 0.9 ? (
                <Badge className="bg-green-600">✅ Hochwertig</Badge>
              ) : validation.overall_quality_score >= 0.7 ? (
                <Badge className="bg-yellow-600">⚠️ Überprüfen</Badge>
              ) : (
                <Badge className="bg-red-600">❌ Manuell nötig</Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Validierungsbericht */}
      <Card>
        <CardHeader>
          <CardTitle>Validierungsergebnisse</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {validation.validation_report.map((report, idx) => (
            <div key={idx} className="p-3 border rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {report.status === 'valid' && (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  )}
                  {report.status === 'corrected' && (
                    <AlertCircle className="w-4 h-4 text-blue-600" />
                  )}
                  {(report.status === 'invalid' || report.status === 'flagged') && (
                    <AlertCircle className="w-4 h-4 text-red-600" />
                  )}
                  <span className="font-medium">{report.field}</span>
                </div>
                <Badge 
                  variant={report.status === 'valid' ? 'default' : 'secondary'}
                >
                  {report.status}
                </Badge>
              </div>

              <div className="text-sm text-gray-600 space-y-1">
                {report.original_value !== report.corrected_value ? (
                  <>
                    <div>
                      Original: <span className="line-through">{String(report.original_value)}</span>
                    </div>
                    <div>
                      Korrigiert: <span className="font-mono font-bold">{String(report.corrected_value)}</span>
                    </div>
                  </>
                ) : (
                  <div>Wert: <span className="font-mono">{String(report.corrected_value)}</span></div>
                )}
                
                {report.rule_applied && (
                  <div className="text-xs text-gray-500">
                    Regel: {report.rule_applied}
                  </div>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Edit-Modus */}
      {editing && (
        <Card>
          <CardHeader>
            <CardTitle>Manuelle Korrektionen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(editedData).map(([key, value]) => (
              <div key={key}>
                <label className="block text-sm font-medium mb-1">{key}</label>
                <Input
                  value={value}
                  onChange={(e) => handleEditField(key, e.target.value)}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button
          onClick={() => setEditing(!editing)}
          variant="outline"
          className="flex-1"
        >
          <Edit2 className="w-4 h-4 mr-2" />
          {editing ? 'Bearbeitung abbrechen' : 'Bearbeiten'}
        </Button>
        <Button
          onClick={handleApprove}
          disabled={validation.approved}
          className="flex-1"
        >
          <CheckCircle className="w-4 h-4 mr-2" />
          {validation.approved ? 'Genehmigt' : 'Genehmigen'}
        </Button>
      </div>
    </div>
  );
}
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import SmartFormField from './SmartFormField';
import { RotateCcw, RotateCw, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function SmartForm({ fields, onSubmit }) {
  const [formData, setFormData] = useState(
    fields.reduce((acc, f) => ({ ...acc, [f.name]: '' }), {})
  );
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [errors, setErrors] = useState({});

  const handleFieldChange = (fieldName, value) => {
    const newData = { ...formData, [fieldName]: value };
    setFormData(newData);
    
    // Add to history
    setHistory(prev => [...prev.slice(0, historyIndex + 1), newData]);
    setHistoryIndex(prev => prev + 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1);
      setFormData(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(prev => prev + 1);
      setFormData(history[historyIndex + 1]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate
    const newErrors = {};
    fields.forEach(field => {
      if (field.required && !formData[field.name]) {
        newErrors[field.name] = 'Erforderlich';
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Bitte füllen Sie alle erforderlichen Felder aus');
      return;
    }

    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {fields.map(field => (
        <div key={field.name}>
          <SmartFormField
            {...field}
            value={formData[field.name]}
            onChange={(value) => handleFieldChange(field.name, value)}
          />
          {errors[field.name] && (
            <div className="flex items-center gap-2 mt-1 text-red-500 text-xs">
              <AlertCircle className="w-3 h-3" />
              {errors[field.name]}
            </div>
          )}
        </div>
      ))}

      {/* Undo/Redo */}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleUndo}
          disabled={historyIndex <= 0}
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Rückgängig
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRedo}
          disabled={historyIndex >= history.length - 1}
        >
          <RotateCw className="w-4 h-4 mr-2" />
          Wiederherstellen
        </Button>
      </div>

      {/* Submit */}
      <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700">
        Senden
      </Button>
    </form>
  );
}
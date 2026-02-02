import React, { useState, useEffect } from 'react';
import { createDamageReport } from '../services/messaging';
import { useCentralData } from '../hooks/useCentralData';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import RecurringTaskManager from './RecurringTaskManager';

export default function DamageReportForm({ onSuccess }) {
  const { properties, units, loading } = useCentralData();
  const [selectedProperty, setSelectedProperty] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('normal');
  const [photos, setPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const filteredUnits = units.filter(u => u.building_id === selectedProperty);

  async function handleSubmit(e) {
    e.preventDefault();
    
    if (!selectedProperty || !title || !description) {
      toast.error('Bitte alle Pflichtfelder ausfüllen');
      return;
    }

    setSubmitting(true);
    const result = await createDamageReport({
      buildingId: selectedProperty,
      unitId: selectedUnit || null,
      title,
      description,
      priority,
      photos
    });

    setSubmitting(false);

    if (result.success) {
      toast.success('Schadensmeldung erstellt');
      onSuccess?.(result.task);
      // Reset form
      setTitle('');
      setDescription('');
      setPhotos([]);
    } else {
      toast.error('Fehler beim Erstellen der Meldung');
    }
  }

  function handlePhotoAdd(e) {
    const files = Array.from(e.target.files || []);
    setPhotos(prev => [...prev, ...files]);
  }

  function removePhoto(index) {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  }

  if (loading) {
    return <div className="p-4 text-center">Daten werden geladen...</div>;
  }

  return (
    <Card>
      <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-600" />
          Schadensmeldung erstellen
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Property Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">Objekt *</label>
            <Select value={selectedProperty} onValueChange={setSelectedProperty}>
              <SelectTrigger>
                <SelectValue placeholder="Objekt auswählen" />
              </SelectTrigger>
              <SelectContent>
                {properties.map(property => (
                  <SelectItem key={property.id} value={property.id}>
                    {property.name || property.address}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Unit Selection */}
          {selectedProperty && filteredUnits.length > 0 && (
            <div>
              <label className="block text-sm font-medium mb-2">Einheit (optional)</label>
              <Select value={selectedUnit} onValueChange={setSelectedUnit}>
                <SelectTrigger>
                  <SelectValue placeholder="Einheit auswählen" />
                </SelectTrigger>
                <SelectContent>
                  {filteredUnits.map(unit => (
                    <SelectItem key={unit.id} value={unit.id}>
                      {unit.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-2">Titel *</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="z.B. Wasserschaden im Badezimmer"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">Beschreibung *</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detaillierte Beschreibung des Schadens..."
              rows={4}
              required
            />
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium mb-2">Priorität</label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Niedrig</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="high">Hoch</SelectItem>
                <SelectItem value="urgent">Dringend</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Photos */}
          <div>
            <label className="block text-sm font-medium mb-2">Fotos</label>
            <div className="border-2 border-dashed rounded-lg p-4">
              <input
                type="file"
                id="photo-upload"
                multiple
                accept="image/*"
                onChange={handlePhotoAdd}
                className="hidden"
              />
              <label
                htmlFor="photo-upload"
                className="flex flex-col items-center gap-2 cursor-pointer text-gray-600 hover:text-gray-800"
              >
                <Upload className="w-8 h-8" />
                <span className="text-sm">Fotos hochladen</span>
              </label>
              {photos.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {photos.map((photo, idx) => (
                    <div key={idx} className="relative">
                      <img
                        src={URL.createObjectURL(photo)}
                        alt={`Foto ${idx + 1}`}
                        className="w-full h-24 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onSuccess?.(null)}
              className="flex-1"
            >
              Abbrechen
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-red-600 hover:bg-red-700"
            >
              {submitting ? 'Wird erstellt...' : 'Meldung erstellen'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function DamageReportWithRecurring({ buildingId, onSuccess }) {
  return (
    <div className="space-y-6">
      <DamageReportForm onSuccess={onSuccess} />
      {buildingId && <RecurringTaskManager buildingId={buildingId} onTaskCreated={onSuccess} />}
    </div>
  );
}
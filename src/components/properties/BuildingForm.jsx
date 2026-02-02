import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function BuildingForm({ onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    street: '',
    zip_code: '',
    city: '',
    property_type: 'mehrfamilienhaus',
    construction_year: new Date().getFullYear(),
    total_area: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/functions/v1/manageSuabaseObjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_building',
          data: formData
        })
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          toast.error('Dieses Gebäude existiert bereits');
        } else {
          toast.error(result.error || 'Fehler beim Erstellen');
        }
        return;
      }

      toast.success('Gebäude erstellt!');
      setFormData({
        name: '',
        street: '',
        zip_code: '',
        city: '',
        property_type: 'mehrfamilienhaus',
        construction_year: new Date().getFullYear(),
        total_area: ''
      });
      onSuccess?.(result.building);
    } catch (error) {
      toast.error('Fehler beim Erstellen des Gebäudes');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-purple-600" />
          <CardTitle>Neues Gebäude erstellen</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="Gebäudename"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <Input
            placeholder="Straße & Hausnummer"
            name="street"
            value={formData.street}
            onChange={handleChange}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              placeholder="PLZ"
              name="zip_code"
              value={formData.zip_code}
              onChange={handleChange}
              required
            />
            <Input
              placeholder="Stadt"
              name="city"
              value={formData.city}
              onChange={handleChange}
              required
            />
          </div>

          <Select value={formData.property_type} onValueChange={(value) => setFormData(prev => ({ ...prev, property_type: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Objekttyp" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mehrfamilienhaus">Mehrfamilienhaus</SelectItem>
              <SelectItem value="einfamilienhaus">Einfamilienhaus</SelectItem>
              <SelectItem value="wohnung">Wohnung</SelectItem>
              <SelectItem value="gewerbe">Gewerbe</SelectItem>
              <SelectItem value="gemischt">Gemischt</SelectItem>
            </SelectContent>
          </Select>

          <Input
            placeholder="Baujahr"
            name="construction_year"
            type="number"
            value={formData.construction_year}
            onChange={handleChange}
          />

          <Input
            placeholder="Gesamtfläche (m²)"
            name="total_area"
            type="number"
            value={formData.total_area}
            onChange={handleChange}
          />

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Wird erstellt...' : 'Gebäude erstellen'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
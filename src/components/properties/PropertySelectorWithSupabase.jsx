import React from 'react';
import { useCentralData } from '../hooks/useCentralData';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Home, Building } from 'lucide-react';

export default function PropertySelectorWithSupabase({ 
  value, 
  onChange, 
  includeUnits = false,
  label = 'Objekt auswählen'
}) {
  const { properties, units, loading } = useCentralData();

  if (loading) {
    return (
      <div className="p-4 border rounded-lg bg-gray-50 text-gray-500 text-center">
        Objekte werden geladen...
      </div>
    );
  }

  if (properties.length === 0) {
    return (
      <div className="p-4 border border-yellow-200 rounded-lg bg-yellow-50 text-yellow-800 text-center">
        <Home className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
        <p className="font-medium">Keine Objekte gefunden</p>
        <p className="text-sm mt-1">
          Legen Sie Objekte in Vermietify oder anderen Apps an
        </p>
      </div>
    );
  }

  return (
    <div>
      <label className="block text-sm font-medium mb-2">{label}</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Objekt auswählen" />
        </SelectTrigger>
        <SelectContent>
          {properties.map(property => (
            <SelectItem key={property.id} value={property.id}>
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4" />
                <span>{property.name || property.address}</span>
                {property.city && (
                  <span className="text-xs text-gray-500">({property.city})</span>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Units anzeigen falls gewünscht */}
      {includeUnits && value && (
        <div className="mt-2 text-sm text-gray-600">
          {units.filter(u => u.building_id === value).length} Einheiten
        </div>
      )}
    </div>
  );
}
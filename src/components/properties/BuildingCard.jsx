import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, MapPin, ChevronDown, ChevronUp, Trash2, Edit2 } from 'lucide-react';

export default function BuildingCard({ building, onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(false);

  const unitCount = building.units?.length || 0;
  const totalArea = building.total_area || 0;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <Building2 className="w-5 h-5 text-purple-600 mt-1" />
            <div className="flex-1">
              <CardTitle className="text-lg">{building.name}</CardTitle>
              <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                <MapPin className="w-4 h-4" />
                {building.address}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" onClick={() => onEdit(building)}>
              <Edit2 className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onDelete(building.id)}>
              <Trash2 className="w-4 h-4 text-red-500" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Typ</p>
            <p className="font-semibold capitalize">{building.property_type?.replace('_', ' ')}</p>
          </div>
          <div>
            <p className="text-gray-600">Baujahr</p>
            <p className="font-semibold">{building.construction_year}</p>
          </div>
          <div>
            <p className="text-gray-600">Fläche</p>
            <p className="font-semibold">{totalArea} m²</p>
          </div>
          <div>
            <p className="text-gray-600">Einheiten</p>
            <p className="font-semibold">{unitCount}</p>
          </div>
        </div>

        {building.units && building.units.length > 0 && (
          <div className="border-t pt-3">
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-2 text-sm font-semibold text-purple-600 hover:text-purple-700"
            >
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              Einheiten anzeigen ({building.units.length})
            </button>

            {expanded && (
              <div className="mt-3 space-y-2 pl-4 border-l-2 border-purple-200">
                {building.units.map(unit => (
                  <div key={unit.id} className="text-sm">
                    <p className="font-semibold">{unit.name}</p>
                    <p className="text-gray-600">{unit.area} m² • {unit.rooms} Zimmer</p>
                    {unit.tenants && unit.tenants.length > 0 && (
                      <p className="text-gray-500 text-xs">
                        {unit.tenants.map(t => `${t.first_name} ${t.last_name}`).join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
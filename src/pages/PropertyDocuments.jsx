import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import PropertyDocumentManager from '../components/properties/PropertyDocumentManager';
import { useCentralData } from '../components/hooks/useCentralData';

export default function PropertyDocuments() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const propertyId = searchParams.get('propertyId');
  const unitId = searchParams.get('unitId');
  const { properties, units } = useCentralData();

  const [property, setProperty] = useState(null);
  const [unit, setUnit] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!propertyId) {
      navigate(createPageUrl('Properties'));
      return;
    }

    setLoading(false);
    const prop = properties.find(p => p.id === propertyId);
    setProperty(prop);

    if (unitId) {
      const u = units.find(u => u.id === unitId);
      setUnit(u);
    }
  }, [propertyId, unitId, properties, units, navigate]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Lädt...</div>;
  }

  if (!property) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card>
          <CardContent className="py-8 px-12">
            <p className="text-gray-500">Objekt nicht gefunden</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50/20 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            className="mb-4 gap-2"
            onClick={() => navigate(createPageUrl('Properties'))}
          >
            <ArrowLeft className="w-4 h-4" />
            Zurück
          </Button>

          <div className="flex items-start gap-3">
            <FileText className="w-8 h-8 text-blue-600 mt-1" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dokumentenverwaltung</h1>
              <p className="text-gray-600 mt-1">
                {property.name}
                {unit && ` - ${unit.name}`}
              </p>
            </div>
          </div>
        </div>

        {/* Document Manager */}
        <PropertyDocumentManager propertyId={propertyId} unitId={unitId} />
      </div>
    </div>
  );
}
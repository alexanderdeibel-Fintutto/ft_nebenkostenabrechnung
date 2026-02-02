import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function PropertyDocumentsWidget({ propertyId, unitId }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadRecentDocuments();
  }, [propertyId, unitId]);

  const loadRecentDocuments = async () => {
    try {
      const query = { property_id: propertyId };
      if (unitId) {
        query.unit_id = unitId;
      }

      const docs = await base44.entities.PropertyDocument.filter(query);
      setDocuments((docs || []).filter(d => !d.is_archived).slice(0, 3));
    } catch (error) {
      console.error('Error loading documents:', error);
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  };

  const documentTypeLabels = {
    lease_contract: 'Mietvertrag',
    inspection_report: 'Inspektionsbericht',
    maintenance_log: 'Wartungsprotokoll',
    photo: 'Foto',
    certificate: 'Zertifikat',
    invoice: 'Rechnung',
    insurance: 'Versicherung',
    permit: 'Genehmigung',
    other: 'Sonstiges'
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          Dokumente
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(createPageUrl('PropertyDocuments') + `?propertyId=${propertyId}${unitId ? `&unitId=${unitId}` : ''}`)
          }
        >
          Alle <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="text-center text-gray-500 py-4 text-sm">Lädt...</div>
        ) : documents.length === 0 ? (
          <div className="text-center text-gray-500 py-4 text-sm">
            <p>Keine Dokumente vorhanden</p>
          </div>
        ) : (
          <div className="space-y-2">
            {documents.map(doc => (
              <div key={doc.id} className="p-2 rounded hover:bg-gray-50 transition-colors">
                <div className="flex items-start gap-2">
                  <FileText className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{doc.title}</p>
                    <Badge variant="outline" className="text-xs mt-1">
                      {documentTypeLabels[doc.document_type]}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
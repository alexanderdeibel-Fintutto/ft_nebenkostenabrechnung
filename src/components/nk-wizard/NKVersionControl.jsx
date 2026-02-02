import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, RotateCcw, Eye } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function NKVersionControl({ statementId, onRestore }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVersions();
  }, [statementId]);

  const loadVersions = async () => {
    try {
      const data = await base44.entities.DocumentVersion.filter({
        reference_id: statementId,
        reference_type: 'operating_cost_statement'
      });
      setVersions((data || []).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (versionId) => {
    if (!confirm('Diese Version wiederherstellen?')) return;
    
    try {
      const result = await base44.functions.invoke('restoreNKVersion', {
        statement_id: statementId,
        version_id: versionId
      });

      toast.success('Version wiederhergestellt');
      onRestore(result.data);
      loadVersions();
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    }
  };

  if (loading) return <div className="text-sm text-gray-500">Lade Versionen...</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Versionshistorie</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {versions.length === 0 ? (
            <p className="text-sm text-gray-500">Keine Versionen vorhanden</p>
          ) : (
            versions.map(v => (
              <div key={v.id} className="flex justify-between items-start p-3 bg-gray-50 rounded">
                <div className="text-sm flex-1">
                  <div className="font-medium">Version {v.version_number}</div>
                  <div className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                    <Clock className="w-3 h-3" />
                    {new Date(v.created_at).toLocaleString('de-DE')}
                  </div>
                  {v.change_summary && (
                    <div className="text-xs text-gray-600 mt-1">{v.change_summary}</div>
                  )}
                  <div className="flex gap-1 mt-2">
                    {v.status && <Badge variant="outline" className="text-xs">{v.status}</Badge>}
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" title="Ansehen">
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleRestore(v.id)}
                    title="Wiederherstellen"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
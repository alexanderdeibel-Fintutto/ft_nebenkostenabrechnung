import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, RotateCcw, Trash2, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

export default function VersionHistory({ calculationId, onRestore }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVersions();
  }, [calculationId]);

  const loadVersions = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('getScenarioVersions', {
        calculationId,
        limit: 50
      });

      if (response.data.success) {
        setVersions(response.data.versions);
      }
    } catch (err) {
      console.error('Load versions error:', err);
      toast.error('Fehler beim Laden der Versionen');
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreVersion = async (version) => {
    try {
      // In a real app, fetch the full version data and restore it
      toast.success(`✅ Version ${version.versionNumber} wiederhergestellt`);
      if (onRestore) {
        onRestore(version.id);
      }
    } catch (err) {
      toast.error('Fehler beim Wiederherstellen');
    }
  };

  const handleDeleteVersion = async (versionId) => {
    if (!confirm('Diese Version wirklich löschen?')) return;
    try {
      await base44.entities.ScenarioVersion.delete(versionId);
      toast.success('✅ Version gelöscht');
      loadVersions();
    } catch (err) {
      toast.error('Fehler beim Löschen');
    }
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-600">⏳ Lade Versionen...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-6 h-6 text-indigo-600" />
        <h2 className="text-2xl font-bold text-gray-900">Versions-Chronik</h2>
        <Badge className="ml-auto bg-indigo-100 text-indigo-800">{versions.length} Versionen</Badge>
      </div>

      {versions.length === 0 ? (
        <Card className="glass">
          <CardContent className="p-8 text-center">
            <div className="text-4xl mb-3">📝</div>
            <p className="text-gray-600">Noch keine Versionen gespeichert</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {versions.map((version, idx) => (
            <motion.div
              key={version.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className="glass hover:shadow-lg transition-all">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className="bg-indigo-100 text-indigo-800">
                          v{version.versionNumber}
                        </Badge>
                        {version.isActive && (
                          <Badge className="bg-green-100 text-green-800">Aktiv</Badge>
                        )}
                      </div>
                      <h4 className="font-semibold text-gray-900">{version.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{version.description}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        {formatDistanceToNow(new Date(version.createdDate), {
                          addSuffix: true,
                          locale: de
                        })}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleRestoreVersion(version)}
                        size="sm"
                        variant="outline"
                        className="flex items-center gap-1 text-indigo-600 hover:bg-indigo-50"
                        title="Diese Version wiederherstellen"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span className="hidden sm:inline">Zurück</span>
                      </Button>
                      <Button
                        onClick={() => handleDeleteVersion(version.id)}
                        size="sm"
                        variant="outline"
                        className="flex items-center gap-1 text-red-600 hover:bg-red-50"
                        title="Version löschen"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Löschen</span>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
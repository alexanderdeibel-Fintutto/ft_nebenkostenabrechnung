import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Upload, Loader, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';

export default function RestoreManager() {
  const [backups, setBackups] = useState([]);
  const [restores, setRestores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [backupsData, restoresData] = await Promise.all([
        base44.entities.BackupJob.filter({ status: 'completed' }, '-created_date', 10),
        base44.entities.RestorePoint.list('-created_date', 10)
      ]);
      setBackups(backupsData || []);
      setRestores(restoresData || []);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (backupId) => {
    if (!confirm('WARNUNG: Wiederherstellung wird vorhandene Daten überschreiben. Fortfahren?')) {
      return;
    }

    try {
      setRestoring(backupId);
      await base44.functions.invoke('restoreFromBackup', {
        backup_id: backupId,
        restore_type: 'full'
      });
      await loadData();
      alert('Wiederherstellung erfolgreich abgeschlossen');
    } catch (error) {
      console.error('Restore failed:', error);
      alert('Wiederherstellung fehlgeschlagen: ' + error.message);
    } finally {
      setRestoring(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader className="h-5 w-5 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Available Backups for Restore */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Wiederherstellung
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded flex gap-2">
            <AlertTriangle className="h-4 w-4 text-yellow-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-yellow-800">
              Wiederherstellung überschreibt vorhandene Daten. Erstellen Sie vorher ein Backup!
            </p>
          </div>

          {backups.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-4">Keine Backups verfügbar</p>
          ) : (
            <div className="space-y-2">
              {backups.map((backup) => (
                <div key={backup.id} className="p-3 bg-gray-50 rounded border">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{backup.name}</p>
                      <p className="text-xs text-gray-600">
                        {format(new Date(backup.created_date), 'dd.MM.yyyy HH:mm')} · {backup.records_count} Datensätze
                      </p>
                    </div>
                    <Button
                      onClick={() => handleRestore(backup.id)}
                      disabled={restoring === backup.id}
                      size="sm"
                      variant="outline"
                      className="gap-1"
                    >
                      {restoring === backup.id ? (
                        <Loader className="h-3 w-3 animate-spin" />
                      ) : (
                        <Upload className="h-3 w-3" />
                      )}
                      Wiederherstellen
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Restore History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Wiederherstellungs-Verlauf</CardTitle>
        </CardHeader>
        <CardContent>
          {restores.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-4">Keine Wiederherstellungen</p>
          ) : (
            <div className="space-y-2">
              {restores.map((restore) => (
                <div key={restore.id} className="p-2 bg-gray-50 rounded text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-900">
                      {restore.records_restored} Datensätze wiederhergestellt
                    </span>
                    <Badge className={restore.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {restore.status}
                    </Badge>
                  </div>
                  <p className="text-gray-600 mt-1">
                    {format(new Date(restore.created_date), 'dd.MM.yyyy HH:mm')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
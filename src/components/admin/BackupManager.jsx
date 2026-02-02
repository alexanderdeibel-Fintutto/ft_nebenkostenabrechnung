import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Database, Download, Loader, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';

export default function BackupManager() {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [backupName, setBackupName] = useState('');

  useEffect(() => {
    loadBackups();
  }, []);

  const loadBackups = async () => {
    try {
      setLoading(true);
      const data = await base44.entities.BackupJob.list('-created_date', 20);
      setBackups(data || []);
    } catch (error) {
      console.error('Failed to load backups:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBackup = async () => {
    if (!backupName.trim()) {
      alert('Bitte Backup-Namen eingeben');
      return;
    }

    try {
      setCreating(true);
      await base44.functions.invoke('createBackup', {
        name: backupName,
        backup_type: 'full',
        included_entities: ['Document', 'DocumentVersion', 'SharePermission']
      });
      setBackupName('');
      await loadBackups();
    } catch (error) {
      console.error('Failed to create backup:', error);
      alert('Backup-Erstellung fehlgeschlagen: ' + error.message);
    } finally {
      setCreating(false);
    }
  };

  const statusColors = {
    pending: 'bg-gray-100 text-gray-800',
    running: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800'
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader className="h-5 w-5 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Database className="h-4 w-4" />
          Backup Management
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Create Backup */}
        <div className="space-y-2">
          <label className="text-xs font-semibold">Neues Backup erstellen</label>
          <div className="flex gap-2">
            <Input
              placeholder="Backup Name (z.B. Daily Backup)"
              value={backupName}
              onChange={(e) => setBackupName(e.target.value)}
              className="text-sm"
            />
            <Button
              onClick={handleCreateBackup}
              disabled={creating}
              className="gap-2"
            >
              {creating ? (
                <Loader className="h-4 w-4 animate-spin" />
              ) : (
                <Database className="h-4 w-4" />
              )}
              Erstellen
            </Button>
          </div>
        </div>

        {/* Backup List */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold">Backups</label>
            <Button
              onClick={loadBackups}
              variant="ghost"
              size="sm"
              className="h-7 gap-1"
            >
              <RefreshCw className="h-3 w-3" />
              Aktualisieren
            </Button>
          </div>

          {backups.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-4">Keine Backups vorhanden</p>
          ) : (
            <div className="space-y-2">
              {backups.map((backup) => (
                <div
                  key={backup.id}
                  className="p-3 bg-gray-50 rounded border"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{backup.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={`text-xs ${statusColors[backup.status]}`}>
                          {backup.status}
                        </Badge>
                        <Badge className="text-xs bg-blue-100 text-blue-800">
                          {backup.backup_type}
                        </Badge>
                        {backup.records_count && (
                          <span className="text-xs text-gray-600">
                            {backup.records_count} Datensätze
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 mt-1">
                        {format(new Date(backup.created_date), 'dd.MM.yyyy HH:mm')}
                      </p>
                    </div>
                    {backup.file_url && backup.status === 'completed' && (
                      <a href={backup.file_url} download>
                        <Button size="sm" variant="outline" className="gap-1">
                          <Download className="h-3 w-3" />
                          Download
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
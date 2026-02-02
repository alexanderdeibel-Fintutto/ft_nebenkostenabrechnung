import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import {
  FileText, User, Lock, Download, Share2, Edit, Trash2, Clock,
  AlertCircle, CheckCircle, Shield, Loader, Filter, DownloadCloud
} from 'lucide-react';

const actionIcons = {
  create: FileText,
  read: FileText,
  update: Edit,
  delete: Trash2,
  download: Download,
  share: Share2,
  access_denied: AlertCircle,
  permission_changed: Lock,
  approval_completed: CheckCircle
};

const severityColors = {
  critical: 'text-red-700 bg-red-100 border-red-300',
  high: 'text-orange-700 bg-orange-100 border-orange-300',
  medium: 'text-yellow-700 bg-yellow-100 border-yellow-300',
  low: 'text-blue-700 bg-blue-100 border-blue-300'
};

export default function AuditTrailViewer({ documentId, compactMode = false }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showDetails, setShowDetails] = useState(null);
  const [expandedLog, setExpandedLog] = useState(null);

  useEffect(() => {
    loadAuditLogs();
  }, [documentId, filter]);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      const query = documentId ? { document_id: documentId } : {};
      
      if (filter !== 'all') {
        query.is_compliance_event = filter === 'compliance';
      }

      const data = await base44.entities.AuditLog.filter(
        query,
        '-timestamp',
        compactMode ? 20 : 100
      );
      setLogs(data || []);
    } catch (error) {
      console.error('Failed to load audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportLogs = async () => {
    try {
      const csv = [
        ['Zeitstempel', 'Aktion', 'Akteur', 'Ressource', 'Status', 'Compliance'].join(','),
        ...logs.map(log =>
          [
            new Date(log.timestamp).toLocaleString('de-DE'),
            log.action,
            log.actor_email,
            log.resource_name || log.resource_id,
            log.status,
            log.is_compliance_event ? 'Ja' : 'Nein'
          ].join(',')
        )
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-trail-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (error) {
      console.error('Failed to export logs:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-6">
        <Loader className="h-5 w-5 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <Shield className="h-4 w-4" />
          Audit Trail
          <Badge variant="outline" className="text-xs">{logs.length}</Badge>
        </h3>
        <div className="flex gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="text-xs border rounded px-2 py-1 h-7"
          >
            <option value="all">Alle</option>
            <option value="compliance">Nur Compliance</option>
          </select>
          <Button
            onClick={handleExportLogs}
            variant="outline"
            size="icon"
            className="h-7 w-7"
          >
            <DownloadCloud className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* Logs List */}
      <div className={`space-y-2 ${compactMode ? 'max-h-64 overflow-y-auto' : ''}`}>
        {logs.length === 0 ? (
          <Card>
            <CardContent className="p-3 text-center text-xs text-gray-600">
              Keine Audit Logs verfügbar
            </CardContent>
          </Card>
        ) : (
          logs.map((log) => {
            const IconComponent = actionIcons[log.action] || FileText;
            const isSeverity = log.is_compliance_event;

            return (
              <Card
                key={log.id}
                className={`cursor-pointer transition-all ${
                  isSeverity ? 'border-purple-300 bg-purple-50' : 'bg-white'
                }`}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className={`p-2 rounded-full ${
                      isSeverity ? 'bg-purple-200' : 'bg-gray-200'
                    }`}>
                      <IconComponent className="h-4 w-4" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-gray-900">
                          {log.action.toUpperCase()}
                        </span>
                        {log.is_compliance_event && (
                          <Badge className="text-xs bg-purple-600">
                            Compliance
                          </Badge>
                        )}
                        {log.status === 'failure' && (
                          <Badge className="text-xs bg-red-600">Fehler</Badge>
                        )}
                        <span className="text-xs text-gray-500 ml-auto">
                          {new Date(log.timestamp).toLocaleDateString('de-DE')}
                        </span>
                      </div>

                      <p className="text-xs text-gray-700 mt-1">
                        <span className="font-semibold">{log.actor_name}</span>
                        {' '}({log.actor_email})
                      </p>

                      <p className="text-xs text-gray-600 mt-0.5">
                        {log.resource_name || log.resource_id}
                      </p>

                      {log.reason && (
                        <p className="text-xs text-gray-500 italic mt-1">
                          Grund: {log.reason}
                        </p>
                      )}

                      {expandedLog === log.id && (
                        <div className="mt-2 pt-2 border-t border-gray-200 text-xs text-gray-600 space-y-1">
                          {log.actor_ip && <p>IP: {log.actor_ip}</p>}
                          {log.duration_ms && <p>Dauer: {log.duration_ms}ms</p>}
                          {log.old_values && (
                            <p>Alte Werte: {JSON.stringify(log.old_values).substring(0, 100)}...</p>
                          )}
                          {log.new_values && (
                            <p>Neue Werte: {JSON.stringify(log.new_values).substring(0, 100)}...</p>
                          )}
                          {log.error_message && (
                            <p className="text-red-700">Fehler: {log.error_message}</p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex-shrink-0">
                      <Button
                        onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                      >
                        <FileText className="h-4 w-4 text-gray-400" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
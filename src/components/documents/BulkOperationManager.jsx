import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, AlertCircle, Loader, Download, Zap, Filter, X } from 'lucide-react';

export default function BulkOperationManager() {
  const [documents, setDocuments] = useState([]);
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [operationType, setOperationType] = useState('bulk_tag');
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [operationParams, setOperationParams] = useState({});
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const operationTypes = [
    { value: 'bulk_tag', label: 'Tags hinzufügen', icon: '🏷️' },
    { value: 'bulk_share', label: 'Teilen', icon: '👥' },
    { value: 'bulk_delete', label: 'Archivieren', icon: '📦' },
    { value: 'bulk_apply_workflow', label: 'Workflow anwenden', icon: '⚙️' },
    { value: 'bulk_set_lifecycle', label: 'Lifecycle-Policy', icon: '🔄' },
    { value: 'bulk_export', label: 'Exportieren', icon: '💾' }
  ];

  useEffect(() => {
    loadDocuments();
    loadHistory();
  }, []);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const data = await base44.entities.Document.list('-updated_date', 1000);
      setDocuments(data || []);
    } catch (error) {
      console.error('Failed to load documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    try {
      const data = await base44.entities.BulkOperationHistory.filter(
        { status: { $in: ['completed', 'failed', 'partial'] } },
        '-completed_at',
        20
      );
      setHistory(data || []);
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  };

  const handleToggleDoc = (docId) => {
    setSelectedDocs(prev =>
      prev.includes(docId)
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    );
  };

  const handleSelectAll = () => {
    if (selectedDocs.length === documents.length) {
      setSelectedDocs([]);
    } else {
      setSelectedDocs(documents.map(d => d.id));
    }
  };

  const handleExecuteOperation = async () => {
    if (selectedDocs.length === 0) {
      alert('Bitte wählen Sie mindestens ein Dokument');
      return;
    }

    setExecuting(true);
    try {
      const response = await base44.functions.invoke('executeBulkOperation', {
        operationType,
        documentIds: selectedDocs,
        parameters: operationParams
      });

      if (response.data.success) {
        alert(`✓ Operation erfolgreich! ${response.data.successfulCount}/${selectedDocs.length} Dokumente verarbeitet`);
        setSelectedDocs([]);
        setOperationParams({});
        await loadHistory();
      }
    } catch (error) {
      console.error('Failed to execute operation:', error);
      alert('Fehler bei der Ausführung der Operation');
    } finally {
      setExecuting(false);
    }
  };

  const renderOperationForm = () => {
    switch (operationType) {
      case 'bulk_tag':
        return (
          <input
            type="text"
            placeholder="Tags (komma-getrennt)"
            value={operationParams.tags || ''}
            onChange={(e) => setOperationParams({...operationParams, tags: e.target.value})}
            className="w-full p-1.5 border rounded text-xs"
          />
        );

      case 'bulk_share':
        return (
          <div className="space-y-1.5">
            <input
              type="email"
              placeholder="Email-Adresse"
              value={operationParams.share_email || ''}
              onChange={(e) => setOperationParams({...operationParams, share_email: e.target.value})}
              className="w-full p-1.5 border rounded text-xs"
            />
            <select
              value={operationParams.permission_level || 'view'}
              onChange={(e) => setOperationParams({...operationParams, permission_level: e.target.value})}
              className="w-full p-1.5 border rounded text-xs"
            >
              <option value="view">Nur anschauen</option>
              <option value="edit">Bearbeiten</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        );

      case 'bulk_apply_workflow':
        return (
          <select
            value={operationParams.workflow_id || ''}
            onChange={(e) => setOperationParams({...operationParams, workflow_id: e.target.value})}
            className="w-full p-1.5 border rounded text-xs"
          >
            <option value="">-- Workflow wählen --</option>
            <option value="review">Review-Workflow</option>
            <option value="approval">Genehmigungsworkflow</option>
            <option value="publish">Publikation-Workflow</option>
          </select>
        );

      default:
        return null;
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'processing': 'bg-blue-100 text-blue-800',
      'completed': 'bg-green-100 text-green-800',
      'partial': 'bg-orange-100 text-orange-800',
      'failed': 'bg-red-100 text-red-800'
    };
    return colors[status] || colors.pending;
  };

  if (loading) {
    return <p className="text-xs text-gray-600">Lade Dokumente...</p>;
  }

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="font-semibold text-sm">Bulk-Operationen</h2>
        <Button
          onClick={() => setShowHistory(!showHistory)}
          variant="outline"
          className="text-xs h-7"
        >
          <Download className="h-3 w-3 mr-1" />
          Verlauf
        </Button>
      </div>

      {/* Operation Selector */}
      <Card>
        <CardContent className="p-3 space-y-3">
          <div>
            <label className="text-xs block mb-1.5 font-semibold">Operation auswählen</label>
            <div className="grid grid-cols-3 gap-1.5">
              {operationTypes.map(op => (
                <button
                  key={op.value}
                  onClick={() => setOperationType(op.value)}
                  className={`p-2 rounded text-xs font-semibold text-center border transition ${
                    operationType === op.value
                      ? 'bg-purple-100 border-purple-600 text-purple-900'
                      : 'bg-white border-gray-300 text-gray-700 hover:border-purple-400'
                  }`}
                >
                  <div>{op.icon}</div>
                  <div className="text-xs">{op.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Operation Parameters */}
          {renderOperationForm() && (
            <div>
              <label className="text-xs block mb-1 font-semibold">Parameter</label>
              {renderOperationForm()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Document Selector */}
      <Card>
        <CardHeader className="p-3 pb-2">
          <div className="flex justify-between items-center">
            <CardTitle className="text-xs">
              Dokumente ({selectedDocs.length}/{documents.length})
            </CardTitle>
            <Button
              onClick={handleSelectAll}
              variant="outline"
              className="text-xs h-6"
              size="sm"
            >
              {selectedDocs.length === documents.length ? 'Alle abwählen' : 'Alle wählen'}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-3 max-h-64 overflow-y-auto space-y-1">
          {documents.length === 0 ? (
            <p className="text-xs text-gray-600">Keine Dokumente vorhanden</p>
          ) : (
            documents.map(doc => (
              <label
                key={doc.id}
                className="flex items-center gap-2 p-1.5 border rounded hover:bg-gray-50 cursor-pointer text-xs"
              >
                <input
                  type="checkbox"
                  checked={selectedDocs.includes(doc.id)}
                  onChange={() => handleToggleDoc(doc.id)}
                  className="w-3 h-3"
                />
                <div className="flex-1">
                  <div className="font-semibold">{doc.name}</div>
                  <div className="text-gray-600">{doc.document_type}</div>
                </div>
              </label>
            ))
          )}
        </CardContent>
      </Card>

      {/* Execute Button */}
      <Button
        onClick={handleExecuteOperation}
        disabled={selectedDocs.length === 0 || executing}
        className="w-full text-xs h-8 bg-purple-600 hover:bg-purple-700"
      >
        {executing ? (
          <>
            <Loader className="h-3 w-3 mr-1 animate-spin" />
            Verarbeite...
          </>
        ) : (
          <>
            <Zap className="h-3 w-3 mr-1" />
            Operation ausführen
          </>
        )}
      </Button>

      {/* History */}
      {showHistory && (
        <Card className="border-blue-300">
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-xs flex justify-between items-center">
              <span>Operationsverlauf</span>
              <Button
                onClick={() => setShowHistory(false)}
                variant="ghost"
                className="text-xs h-5 px-2"
              >
                <X className="h-3 w-3" />
              </Button>
            </CardTitle>
          </CardHeader>

          <CardContent className="p-3 space-y-1.5 max-h-80 overflow-y-auto">
            {history.length === 0 ? (
              <p className="text-xs text-gray-600">Keine Operationen</p>
            ) : (
              history.map(op => (
                <div key={op.id} className="border rounded p-1.5 text-xs">
                  <div className="flex justify-between items-start mb-0.5">
                    <div className="font-semibold">{op.operation_type}</div>
                    <Badge className={getStatusColor(op.status)}>
                      {op.status === 'completed' ? 'Fertig' :
                       op.status === 'failed' ? 'Fehler' :
                       op.status === 'partial' ? 'Teilweise' : op.status}
                    </Badge>
                  </div>
                  <p className="text-gray-600">
                    {op.successful_count}/{op.document_count} erfolgreich
                  </p>
                  <p className="text-gray-500">
                    {new Date(op.completed_at).toLocaleDateString('de-DE')}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50">
        <CardContent className="p-2">
          <div className="grid grid-cols-3 gap-2 text-xs text-center">
            <div>
              <p className="text-gray-600">Dokumente</p>
              <p className="font-bold text-purple-600">{documents.length}</p>
            </div>
            <div>
              <p className="text-gray-600">Ausgewählt</p>
              <p className="font-bold text-blue-600">{selectedDocs.length}</p>
            </div>
            <div>
              <p className="text-gray-600">Operationen</p>
              <p className="font-bold text-green-600">{history.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
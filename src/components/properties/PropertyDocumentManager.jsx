import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { FileText, Trash2, Download, Plus, Calendar, Archive, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import DocumentUploadForm from './DocumentUploadForm';
import DocumentStatusBadge from './DocumentStatusBadge';
import DocumentApprovalPanel from './DocumentApprovalPanel';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function PropertyDocumentManager({ propertyId, unitId }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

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

  useEffect(() => {
    loadDocuments();
  }, [propertyId, unitId]);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const query = {
        property_id: propertyId
      };
      if (unitId) {
        query.unit_id = unitId;
      }

      const docs = await base44.entities.PropertyDocument.filter(query);
      setDocuments(docs.filter(doc => !doc.is_archived) || []);
    } catch (error) {
      console.error('Error loading documents:', error);
      toast.error('Fehler beim Laden der Dokumente');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (docId) => {
    if (!confirm('Dieses Dokument wirklich löschen?')) return;

    try {
      await base44.entities.PropertyDocument.delete(docId);
      setDocuments(documents.filter(d => d.id !== docId));
      toast.success('Dokument gelöscht');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Fehler beim Löschen');
    }
  };

  const handleArchive = async (docId) => {
    try {
      await base44.entities.PropertyDocument.update(docId, { is_archived: true });
      setDocuments(documents.filter(d => d.id !== docId));
      toast.success('Dokument archiviert');
    } catch (error) {
      console.error('Archive error:', error);
      toast.error('Fehler beim Archivieren');
    }
  };

  const handleInitiateApproval = async (doc) => {
    try {
      const result = await base44.functions.invoke('initiateDocumentApproval', {
        documentId: doc.id,
        documentType: doc.document_type
      });
      toast.success('Genehmigungsprozess gestartet');
      loadDocuments();
    } catch (error) {
      console.error('Approval error:', error);
      toast.error('Fehler beim Starten des Genehmigungsprozesses');
    }
  };

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || doc.document_type === filterType;
    return matchesSearch && matchesType;
  });

  if (loading) {
    return <div className="text-center text-gray-500">Dokumente werden geladen...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Input
          placeholder="Nach Dokumenten suchen..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
        <Dialog open={showUploadForm} onOpenChange={setShowUploadForm}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Dokument hochladen
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Dokument hochladen</DialogTitle>
            </DialogHeader>
            <DocumentUploadForm
              propertyId={propertyId}
              unitId={unitId}
              onSuccess={() => {
                setShowUploadForm(false);
                loadDocuments();
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {filteredDocs.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p>Keine Dokumente vorhanden</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filteredDocs.map(doc => (
            <Card key={doc.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <FileText className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm truncate">{doc.title}</h3>
                      {doc.description && (
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {doc.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                         <Badge variant="outline" className="text-xs">
                           {documentTypeLabels[doc.document_type]}
                         </Badge>
                         <DocumentStatusBadge status={doc.status} />
                         {doc.relevant_date && (
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Calendar className="w-3 h-3" />
                            {format(new Date(doc.relevant_date), 'dd.MM.yyyy', { locale: de })}
                          </div>
                        )}
                        {doc.expiration_date && (
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${
                              new Date(doc.expiration_date) < new Date()
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                            }`}
                          >
                            Ablauf: {format(new Date(doc.expiration_date), 'dd.MM.yyyy', { locale: de })}
                          </Badge>
                        )}
                        {doc.tags?.map(tag => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <a href={doc.file_url} download target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="icon" className="w-8 h-8">
                        <Download className="w-4 h-4" />
                      </Button>
                    </a>
                    {doc.status === 'draft' && (
                      <Button
                        variant="outline"
                        size="icon"
                        className="w-8 h-8 text-blue-600"
                        onClick={() => handleInitiateApproval(doc)}
                        title="Genehmigung einleiten"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </Button>
                    )}
                    {doc.status === 'review' && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            className="w-8 h-8"
                            onClick={() => setSelectedDoc(doc)}
                          >
                            <FileText className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Genehmigungsstatus</DialogTitle>
                          </DialogHeader>
                          {selectedDoc && (
                            <DocumentApprovalPanel
                              documentId={selectedDoc.id}
                              workflowId={selectedDoc.workflow_id}
                              currentUserEmail={user?.email}
                            />
                          )}
                        </DialogContent>
                      </Dialog>
                    )}
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-8 h-8"
                      onClick={() => handleArchive(doc.id)}
                      title="Archivieren"
                    >
                      <Archive className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-8 h-8 text-red-600 hover:text-red-700"
                      onClick={() => handleDelete(doc.id)}
                      title="Löschen"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
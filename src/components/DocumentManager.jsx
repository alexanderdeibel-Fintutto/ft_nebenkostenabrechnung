import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, Download, Share2, Trash2, Upload, Eye, Lock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function DocumentManager({ statementId, buildingId }) {
  const [documents, setDocuments] = useState([]);
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [shareEmail, setShareEmail] = useState('');
  const [selectedDoc, setSelectedDoc] = useState(null);

  useEffect(() => {
    loadDocuments();
  }, [statementId, buildingId]);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const { data: docs } = await base44.entities.Document.filter(
        { building_id: buildingId },
        '-created_date',
        50
      );
      setDocuments(docs || []);

      // Load shares
      const { data: sharesData } = await base44.entities.Document.list();
      setShares(sharesData?.filter(d => d.document_shares) || []);
    } catch (error) {
      toast.error('Fehler beim Laden von Dokumenten');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadProgress(10);
      const uploadedFile = await base44.integrations.Core.UploadFile({ file });
      setUploadProgress(50);

      // Create document record
      await base44.entities.Document.create({
        building_id: buildingId,
        statement_id: statementId,
        file_url: uploadedFile.file_url,
        file_name: file.name,
        document_type: 'nebenkostenabrechnung',
        visibility: 'private'
      });

      setUploadProgress(100);
      toast.success('Dokument hochgeladen');
      loadDocuments();
    } catch (error) {
      toast.error('Upload fehlgeschlagen');
      console.error(error);
    } finally {
      setUploadProgress(0);
    }
  };

  const handleShare = async (docId, email, accessLevel = 'download') => {
    try {
      const result = await base44.functions.invoke('generateShareLink', {
        documentId: docId,
        tenantEmail: email
      });

      if (result.data.success) {
        toast.success('Aktivierungslink versendet');
        setShareEmail('');
        loadDocuments();
      }
    } catch (error) {
      toast.error('Fehler beim Teilen');
      console.error(error);
    }
  };

  const handleDelete = async (docId) => {
    try {
      await base44.entities.Document.delete(docId);
      toast.success('Dokument gelöscht');
      loadDocuments();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Dokumentenverwaltung
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Upload Section */}
        <div className="border-2 border-dashed rounded-lg p-6 text-center">
          <Input
            type="file"
            accept=".pdf"
            onChange={handleUpload}
            className="hidden"
            id="doc-upload"
          />
          <label htmlFor="doc-upload" className="cursor-pointer">
            <div className="space-y-2">
              <Upload className="w-8 h-8 mx-auto text-gray-400" />
              <p className="text-sm text-gray-600">
                Klick zum Hochladen oder Datei hierher ziehen
              </p>
            </div>
          </label>
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-purple-600 h-2 rounded-full transition-all"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          )}
        </div>

        {/* Documents List */}
        <div className="space-y-3">
          <h3 className="font-semibold">Dokumente ({documents.length})</h3>
          {documents.map(doc => (
            <div
              key={doc.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
            >
              <div className="flex-1">
                <p className="font-medium">{doc.file_name}</p>
                <p className="text-xs text-gray-500">
                  {new Date(doc.created_date).toLocaleDateString('de-DE')}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedDoc(doc)}
                >
                  <Share2 className="w-4 h-4" />
                </Button>
                <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="ghost">
                    <Download className="w-4 h-4" />
                  </Button>
                </a>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDelete(doc.id)}
                  className="text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Share Modal */}
        {selectedDoc && (
          <div className="p-4 bg-blue-50 rounded-lg space-y-3">
            <h4 className="font-semibold">Dokument teilen: {selectedDoc.file_name}</h4>
            <div className="flex gap-2">
              <Input
                placeholder="Email-Adresse"
                value={shareEmail}
                onChange={e => setShareEmail(e.target.value)}
              />
              <Button
                onClick={() =>
                  handleShare(selectedDoc.id, shareEmail, 'download')
                }
              >
                Teilen
              </Button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedDoc(null)}
            >
              Abbrechen
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
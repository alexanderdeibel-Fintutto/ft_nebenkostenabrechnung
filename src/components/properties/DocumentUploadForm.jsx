import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, X, FileText, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentUploadForm({ propertyId, unitId, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    document_type: '',
    title: '',
    description: '',
    relevant_date: '',
    expiration_date: '',
    tags: ''
  });
  const [file, setFile] = useState(null);

  const documentTypes = [
    { value: 'lease_contract', label: 'Mietvertrag' },
    { value: 'inspection_report', label: 'Inspektionsbericht' },
    { value: 'maintenance_log', label: 'Wartungsprotokoll' },
    { value: 'photo', label: 'Foto' },
    { value: 'certificate', label: 'Zertifikat' },
    { value: 'invoice', label: 'Rechnung' },
    { value: 'insurance', label: 'Versicherung' },
    { value: 'permit', label: 'Genehmigung' },
    { value: 'other', label: 'Sonstiges' }
  ];

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 50 * 1024 * 1024) { // 50MB limit
        toast.error('Datei ist zu groß (max. 50MB)');
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.document_type || !formData.title || !file) {
      toast.error('Bitte füllen Sie alle erforderlichen Felder aus');
      return;
    }

    setLoading(true);
    try {
      // Upload file
      const fileResponse = await base44.integrations.Core.UploadFile({
        file: file
      });

      if (!fileResponse?.file_url) {
        throw new Error('Datei-Upload fehlgeschlagen');
      }

      // Create document record
      const documentData = {
        property_id: propertyId,
        unit_id: unitId || null,
        document_type: formData.document_type,
        title: formData.title,
        description: formData.description || '',
        file_url: fileResponse.file_url,
        file_name: file.name,
        file_size: file.size,
        file_type: file.type,
        tags: formData.tags ? formData.tags.split(',').map(t => t.trim()) : [],
        relevant_date: formData.relevant_date || null,
        expiration_date: formData.expiration_date || null
      };

      await base44.entities.PropertyDocument.create(documentData);

      toast.success('Dokument erfolgreich hochgeladen');
      
      // Reset form
      setFormData({
        document_type: '',
        title: '',
        description: '',
        relevant_date: '',
        expiration_date: '',
        tags: ''
      });
      setFile(null);
      
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Fehler beim Hochladen des Dokuments');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-white rounded-lg border">
      <div>
        <label className="block text-sm font-medium mb-1">Dokumenttyp *</label>
        <Select value={formData.document_type} onValueChange={(value) => setFormData({ ...formData, document_type: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Wählen Sie einen Typ" />
          </SelectTrigger>
          <SelectContent>
            {documentTypes.map(type => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Titel *</label>
        <Input
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="z.B. Mietvertrag 2024"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Beschreibung</label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Weitere Details..."
          className="h-20"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1 flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            Relevantes Datum
          </label>
          <Input
            type="date"
            value={formData.relevant_date}
            onChange={(e) => setFormData({ ...formData, relevant_date: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            Ablaufdatum
          </label>
          <Input
            type="date"
            value={formData.expiration_date}
            onChange={(e) => setFormData({ ...formData, expiration_date: e.target.value })}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Tags</label>
        <Input
          value={formData.tags}
          onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
          placeholder="Komma-getrennt, z.B. wichtig, 2024"
        />
      </div>

      <div className="border-2 border-dashed rounded-lg p-6 text-center">
        {file ? (
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FileText className="w-8 h-8 text-blue-600" />
              <div className="text-left">
                <p className="font-medium">{file.name}</p>
                <p className="text-sm text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setFile(null)}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        ) : (
          <label className="cursor-pointer">
            <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm font-medium">Datei auswählen</p>
            <p className="text-xs text-gray-500">oder hier ablegen</p>
            <Input
              type="file"
              onChange={handleFileChange}
              className="hidden"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
            />
          </label>
        )}
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Wird hochgeladen...' : 'Dokument hochladen'}
      </Button>
    </form>
  );
}
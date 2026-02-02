import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, FileText, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function ViewStatement() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [loading, setLoading] = useState(true);
  const [document, setDocument] = useState(null);
  const [step, setStep] = useState('activate'); // 'activate' | 'view'
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: ''
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!token) {
      setError('Ungültiger Aktivierungslink');
      setLoading(false);
      return;
    }
    loadDocumentByToken();
  }, [token]);

  const loadDocumentByToken = async () => {
    try {
      setLoading(true);
      // Query document by token (using service role)
      const { data: docs } = await base44.asServiceRole.entities.Document.filter(
        { access_token: token }
      );

      if (!docs || docs.length === 0) {
        setError('Aktivierungslink nicht gefunden oder abgelaufen');
        return;
      }

      const doc = docs[0];

      // Check if expired
      if (new Date(doc.access_expires_at) < new Date()) {
        setError('Aktivierungslink ist abgelaufen');
        return;
      }

      setDocument(doc);
      
      // If already activated, show directly
      if (doc.access_status === 'active') {
        setStep('view');
        setFormData({
          firstName: doc.tenant_first_name || '',
          lastName: doc.tenant_last_name || '',
          email: doc.shared_email || ''
        });
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Fehler beim Laden des Dokuments');
    } finally {
      setLoading(false);
    }
  };

  const handleActivate = async (e) => {
    e.preventDefault();

    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim()) {
      toast.error('Bitte füllen Sie alle Felder aus');
      return;
    }

    try {
      setLoading(true);
      
      // Activate document
      await base44.asServiceRole.entities.Document.update(document.id, {
        access_status: 'active',
        tenant_first_name: formData.firstName,
        tenant_last_name: formData.lastName
      });

      setStep('view');
      toast.success('Zugriff aktiviert!');
    } catch (err) {
      console.error('Error:', err);
      toast.error('Fehler beim Aktivieren des Zugriffs');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50 flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="animate-spin w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full mx-auto"></div>
          <p className="text-gray-600">Wird geladen...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <AlertCircle className="w-6 h-6" />
              <p className="font-semibold">{error}</p>
            </div>
            <p className="text-sm text-gray-600">
              Bitte überprüfen Sie Ihren Aktivierungslink oder kontaktieren Sie den Absender.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'activate') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Aktivieren Sie Ihren Zugriff
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleActivate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vorname
                </label>
                <Input
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="z.B. Max"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nachname
                </label>
                <Input
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  placeholder="z.B. Mustermann"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  E-Mail
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="max@example.com"
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-700"
                disabled={loading}
              >
                {loading ? 'Wird aktiviert...' : 'Zugriff aktivieren'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'view') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50 p-4">
        <div className="max-w-6xl mx-auto space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <CardTitle>NK-Abrechnung</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">
                      Willkommen, {formData.firstName} {formData.lastName}
                    </p>
                  </div>
                </div>
                <a href={document.file_url} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline">PDF Download</Button>
                </a>
              </div>
            </CardHeader>
          </Card>

          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <iframe
                src={document.file_url}
                className="w-full"
                style={{ height: 'calc(100vh - 200px)' }}
                title="NK-Abrechnung"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
}
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Link2, Copy, Lock, Trash2, Plus, Eye, Download } from 'lucide-react';

export default function PublicShareManager({ document }) {
  const [publicLinks, setPublicLinks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    password: '',
    expiresIn: 30,
    maxDownloads: null,
    allowPreview: true,
    allowDownload: true
  });
  const [loading, setLoading] = useState(false);

  const handleCreateLink = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await base44.functions.invoke('createPublicShareLink', {
        documentId: document.id,
        ...formData
      });

      setPublicLinks([...publicLinks, data.shareLink]);
      setFormData({
        password: '',
        expiresIn: 30,
        maxDownloads: null,
        allowPreview: true,
        allowDownload: true
      });
      setShowForm(false);
    } catch (error) {
      console.error('Failed to create link:', error);
      alert('Fehler beim Erstellen des Links');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (url) => {
    navigator.clipboard.writeText(url);
    alert('Link kopiert!');
  };

  const deleteLink = async (linkId) => {
    if (confirm('Link wirklich löschen?')) {
      try {
        await base44.entities.PublicShareLink.delete(linkId);
        setPublicLinks(publicLinks.filter(l => l.id !== linkId));
      } catch (error) {
        console.error('Failed to delete link:', error);
      }
    }
  };

  return (
    <div className="space-y-3">
      {/* Create Button */}
      {!showForm && (
        <Button
          onClick={() => setShowForm(true)}
          className="w-full text-xs h-8"
          size="sm"
        >
          <Plus className="h-3 w-3 mr-1" />
          Public Link erstellen
        </Button>
      )}

      {/* Form */}
      {showForm && (
        <Card>
          <CardContent className="p-3 space-y-2">
            <div>
              <label className="text-xs font-medium">Passwort (optional)</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-2 py-1 border rounded text-xs mt-1"
                placeholder="Passwort setzen..."
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-medium">Gültig für (Tage)</label>
                <input
                  type="number"
                  value={formData.expiresIn}
                  onChange={(e) => setFormData({ ...formData, expiresIn: parseInt(e.target.value) })}
                  className="w-full px-2 py-1 border rounded text-xs mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-medium">Max Downloads</label>
                <input
                  type="number"
                  value={formData.maxDownloads || ''}
                  onChange={(e) => setFormData({ ...formData, maxDownloads: e.target.value ? parseInt(e.target.value) : null })}
                  className="w-full px-2 py-1 border rounded text-xs mt-1"
                  placeholder="Unbegrenzt"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={formData.allowPreview}
                  onChange={(e) => setFormData({ ...formData, allowPreview: e.target.checked })}
                />
                Vorschau erlauben
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={formData.allowDownload}
                  onChange={(e) => setFormData({ ...formData, allowDownload: e.target.checked })}
                />
                Download erlauben
              </label>
            </div>

            <div className="flex gap-1">
              <Button
                onClick={handleCreateLink}
                disabled={loading}
                className="flex-1 text-xs h-7"
              >
                Erstellen
              </Button>
              <Button
                onClick={() => setShowForm(false)}
                variant="outline"
                className="flex-1 text-xs h-7"
              >
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Links List */}
      <div className="space-y-2">
        {publicLinks.map((link) => (
          <Card key={link.id}>
            <CardContent className="p-2">
              <div className="space-y-2">
                {/* Header */}
                <div className="flex items-start justify-between gap-1">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 flex-wrap">
                      <Badge variant="outline" className="text-xs">
                        <Link2 className="h-2.5 w-2.5 mr-0.5" />
                        Public
                      </Badge>
                      {link.is_password_protected && (
                        <Badge variant="outline" className="text-xs">
                          <Lock className="h-2.5 w-2.5 mr-0.5" />
                          Gesichert
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button
                    onClick={() => deleteLink(link.id)}
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                  >
                    <Trash2 className="h-3 w-3 text-red-600" />
                  </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-1 text-xs">
                  <div className="bg-gray-50 p-1 rounded">
                    <p className="text-gray-600">👁️ Views</p>
                    <p className="font-bold">{link.access_count || 0}</p>
                  </div>
                  <div className="bg-gray-50 p-1 rounded">
                    <p className="text-gray-600">📥 Downloads</p>
                    <p className="font-bold">{link.current_downloads || 0}{link.max_downloads ? `/${link.max_downloads}` : ''}</p>
                  </div>
                  <div className="bg-gray-50 p-1 rounded">
                    <p className="text-gray-600">📅 Ablauf</p>
                    <p className="font-bold text-xs">{new Date(link.expires_at).toLocaleDateString('de-DE')}</p>
                  </div>
                </div>

                {/* URL & Actions */}
                <div className="flex gap-1">
                  <input
                    type="text"
                    value={link.share_url}
                    readOnly
                    className="flex-1 px-2 py-1 border rounded text-xs bg-gray-50"
                  />
                  <Button
                    onClick={() => copyToClipboard(link.share_url)}
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>

                {/* Permissions */}
                <div className="flex gap-1 text-xs">
                  {link.allow_preview && (
                    <Badge variant="outline" className="text-xs">
                      <Eye className="h-2.5 w-2.5 mr-0.5" />
                      Vorschau
                    </Badge>
                  )}
                  {link.allow_download && (
                    <Badge variant="outline" className="text-xs">
                      <Download className="h-2.5 w-2.5 mr-0.5" />
                      Download
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {publicLinks.length === 0 && !showForm && (
        <div className="text-center py-4 text-xs text-gray-600">
          Noch keine Public Links vorhanden
        </div>
      )}
    </div>
  );
}
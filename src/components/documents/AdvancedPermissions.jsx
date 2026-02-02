import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Lock, Unlock, Eye, Download, Edit, Share2, Trash2 } from 'lucide-react';

export default function AdvancedPermissions({ documentId }) {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    target_email: '',
    permission_level: 'view'
  });

  useEffect(() => {
    loadPermissions();
  }, [documentId]);

  const loadPermissions = async () => {
    setLoading(true);
    try {
      const data = await base44.entities.SharePermission.filter({
        document_id: documentId
      }, '-created_date');
      setPermissions(data || []);
    } catch (error) {
      console.error('Failed to load permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPermission = async () => {
    if (!formData.target_email) {
      alert('Email erforderlich');
      return;
    }

    try {
      await base44.entities.SharePermission.create({
        share_id: `${documentId}-${Date.now()}`,
        document_id: documentId,
        target_email: formData.target_email,
        permission_level: formData.permission_level,
        can_view: true,
        can_download: formData.permission_level !== 'view',
        can_edit: formData.permission_level === 'admin',
        can_share: formData.permission_level === 'admin'
      });

      setFormData({ target_email: '', permission_level: 'view' });
      setShowForm(false);
      await loadPermissions();
    } catch (error) {
      console.error('Failed to add permission:', error);
    }
  };

  const handleRevokePermission = async (permissionId) => {
    if (!confirm('Berechtigung widerrufen?')) return;

    try {
      await base44.entities.SharePermission.delete(permissionId);
      await loadPermissions();
    } catch (error) {
      console.error('Failed to revoke permission:', error);
    }
  };

  const getPermissionIcon = (level) => {
    switch (level) {
      case 'view':
        return <Eye className="h-4 w-4" />;
      case 'edit':
        return <Edit className="h-4 w-4" />;
      case 'admin':
        return <Lock className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getPermissionColor = (level) => {
    switch (level) {
      case 'view':
        return 'bg-blue-100 text-blue-800';
      case 'edit':
        return 'bg-orange-100 text-orange-800';
      case 'admin':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) return <p className="text-xs text-gray-600">Lade Berechtigungen...</p>;

  return (
    <div className="space-y-3">
      {/* Add Permission Form */}
      {showForm && (
        <Card className="border-blue-300 bg-blue-50">
          <CardContent className="p-2 space-y-2">
            <input
              type="email"
              placeholder="E-Mail Adresse"
              value={formData.target_email}
              onChange={(e) => setFormData({ ...formData, target_email: e.target.value })}
              className="w-full p-2 border rounded text-xs"
            />

            <select
              value={formData.permission_level}
              onChange={(e) => setFormData({ ...formData, permission_level: e.target.value })}
              className="w-full p-2 border rounded text-xs"
            >
              <option value="view">Ansehen (Lesen)</option>
              <option value="edit">Bearbeiten</option>
              <option value="admin">Admin (Vollzugriff)</option>
            </select>

            <div className="flex gap-1">
              <Button
                onClick={handleAddPermission}
                className="flex-1 text-xs h-7"
              >
                Hinzufügen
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

      {!showForm && (
        <Button
          onClick={() => setShowForm(true)}
          variant="outline"
          className="w-full text-xs h-7"
        >
          <Share2 className="h-3 w-3 mr-1" />
          Berechtigung hinzufügen
        </Button>
      )}

      {/* Permissions List */}
      <div className="space-y-1">
        {permissions.length === 0 ? (
          <p className="text-xs text-gray-600 text-center py-4">Keine Berechtigungen vorhanden</p>
        ) : (
          permissions.map((perm) => (
            <Card key={perm.id}>
              <CardContent className="p-2">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate">{perm.target_email}</p>
                    <div className="flex gap-1 mt-1 flex-wrap">
                      <Badge className={`text-xs ${getPermissionColor(perm.permission_level)}`}>
                        {getPermissionIcon(perm.permission_level)}
                        <span className="ml-1">{perm.permission_level}</span>
                      </Badge>
                      {perm.can_view && <Badge variant="outline" className="text-xs"><Eye className="h-2 w-2 mr-0.5" />Lesen</Badge>}
                      {perm.can_download && <Badge variant="outline" className="text-xs"><Download className="h-2 w-2 mr-0.5" />Download</Badge>}
                      {perm.can_edit && <Badge variant="outline" className="text-xs"><Edit className="h-2 w-2 mr-0.5" />Edit</Badge>}
                      {perm.can_share && <Badge variant="outline" className="text-xs"><Share2 className="h-2 w-2 mr-0.5" />Share</Badge>}
                    </div>
                  </div>
                  <button
                    onClick={() => handleRevokePermission(perm.id)}
                    className="text-red-400 hover:text-red-600 p-1 rounded ml-2"
                    title="Berechtigung widerrufen"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Permission Legend */}
      <Card className="bg-gray-50">
        <CardHeader className="pb-1">
          <CardTitle className="text-xs">Berechtigungsebenen</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-xs">
          <p><Badge className="bg-blue-100 text-blue-800 text-xs">Ansehen</Badge> Nur Lesen</p>
          <p><Badge className="bg-orange-100 text-orange-800 text-xs">Bearbeiten</Badge> Lesen + Download</p>
          <p><Badge className="bg-red-100 text-red-800 text-xs">Admin</Badge> Vollzugriff</p>
        </CardContent>
      </Card>
    </div>
  );
}
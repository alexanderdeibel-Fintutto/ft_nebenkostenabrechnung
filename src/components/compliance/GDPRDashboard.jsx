import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield, Download, Trash2, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function GDPRDashboard() {
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const exportData = async () => {
    try {
      setExporting(true);
      const response = await base44.functions.invoke('exportUserData', {});

      if (response.data.success) {
        const blob = new Blob([JSON.stringify(response.data.data, null, 2)], {
          type: 'application/json'
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mein-daten-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
        toast.success('✅ Daten exportiert');
      }
    } catch (err) {
      toast.error('Fehler beim Export');
    } finally {
      setExporting(false);
    }
  };

  const deleteAccount = async () => {
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      return;
    }

    try {
      setDeleting(true);
      const response = await base44.functions.invoke('deleteUserData', {
        confirmPassword: 'confirmed'
      });

      if (response.data.success) {
        toast.success('✅ Alle Daten gelöscht');
        // Redirect after deletion
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
      }
    } catch (err) {
      toast.error('Fehler beim Löschen');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-4">
          <Shield className="w-6 h-6 text-indigo-600" />
          DSGVO & Datenschutz
        </h2>
        <p className="text-gray-600">
          Verwalte deine Daten und Privatsphäre nach DSGVO-Standards
        </p>
      </div>

      {/* Export */}
      <Card className="glass">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-1">
                <Download className="w-5 h-5 text-blue-600" />
                Datenexport (Recht auf Datenportabilität)
              </h3>
              <p className="text-sm text-gray-600">
                Lade eine Kopie all deiner Daten im JSON-Format herunter
              </p>
            </div>
          </div>
          <Button
            onClick={exportData}
            disabled={exporting}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {exporting ? 'Exportiert...' : 'Alle Daten exportieren'}
          </Button>
        </CardContent>
      </Card>

      {/* Audit Log */}
      <Card className="glass">
        <CardContent className="p-6">
          <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-4">
            <Lock className="w-5 h-5 text-green-600" />
            Aktivitätsverlauf
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Alle deine Aktionen werden protokolliert für Transparenz und Sicherheit
          </p>
          <Button variant="outline" className="w-full">
            Audit Log anzeigen
          </Button>
        </CardContent>
      </Card>

      {/* Delete Account */}
      <Card className="glass border-2 border-red-500">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-1">
                <Trash2 className="w-5 h-5 text-red-600" />
                Konto löschen (Recht auf Vergessen)
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                ⚠️ Dies ist permanent - alle deine Daten werden unwiederbringlich gelöscht
              </p>
              {deleteConfirm && (
                <div className="bg-red-50 p-3 rounded-lg mb-3 border border-red-200">
                  <p className="text-sm text-red-900 font-semibold mb-2">
                    ⚠️ Diese Aktion kann nicht rückgängig gemacht werden!
                  </p>
                  <p className="text-xs text-red-800">
                    Alle Szenarien, Favoriten, Watchlist-Einträge und persönlichen Daten werden gelöscht.
                  </p>
                </div>
              )}
            </div>
          </div>
          <Button
            onClick={deleteAccount}
            disabled={deleting}
            className={`w-full ${
              deleteConfirm
                ? 'bg-red-700 hover:bg-red-800 text-white'
                : 'bg-red-600 hover:bg-red-700 text-white'
            }`}
          >
            {deleteConfirm ? (
              deleting ? (
                'Löscht...'
              ) : (
                'JA, WIRKLICH LÖSCHEN'
              )
            ) : (
              'Konto & alle Daten löschen'
            )}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
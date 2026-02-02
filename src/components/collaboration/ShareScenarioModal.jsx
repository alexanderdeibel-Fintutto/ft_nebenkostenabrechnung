import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Mail, Lock, MessageSquare, Edit2, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

const permissions = [
  { value: 'view', label: '👁️ Nur ansehen', icon: Lock, color: 'blue' },
  { value: 'comment', label: '💬 Kommentieren', icon: MessageSquare, color: 'green' },
  { value: 'edit', label: '✏️ Bearbeiten', icon: Edit2, color: 'purple' }
];

export default function ShareScenarioModal({ open, onOpenChange, calculationId, calculationTitle }) {
  const [selectedPermission, setSelectedPermission] = useState('view');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sharedEmails, setSharedEmails] = useState([]);

  const handleShare = async (e) => {
    e.preventDefault();
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      toast.error('Bitte geben Sie eine gültige E-Mail ein');
      return;
    }

    try {
      setLoading(true);
      const response = await base44.functions.invoke('shareScenario', {
        calculationId,
        sharedWithEmail: email,
        permission: selectedPermission,
        message
      });

      if (response.data.success) {
        toast.success(response.data.message);
        setSharedEmails([...sharedEmails, email]);
        setEmail('');
        setMessage('');
      }
    } catch (err) {
      console.error('Share error:', err);
      toast.error('Fehler beim Teilen');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            📤 "{calculationTitle}" teilen
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Direct Email Sharing */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h3 className="font-semibold text-gray-900">Per E-Mail teilen</h3>
            
            <form onSubmit={handleShare} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  E-Mail-Adresse
                </label>
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="team@example.com"
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Berechtigung
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {permissions.map((perm) => (
                    <button
                      key={perm.value}
                      type="button"
                      onClick={() => setSelectedPermission(perm.value)}
                      className={`p-3 rounded-lg border-2 transition-all text-sm font-medium ${
                        selectedPermission === perm.value
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                          : 'border-gray-200 bg-white text-gray-900 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1">
                        <perm.icon className="w-4 h-4" />
                        <span>{perm.label.split(' ')[0]}</span>
                      </div>
                      <div className="text-xs text-gray-600 mt-1">{perm.label.split(' ').slice(1).join(' ')}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Nachricht (optional)
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Füge eine persönliche Nachricht hinzu..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 min-h-[80px]"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
              >
                {loading ? '⏳ Wird geteilt...' : '✉️ Szenario teilen'}
              </Button>
            </form>

            {/* Shared emails list */}
            {sharedEmails.length > 0 && (
              <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm font-medium text-green-900 mb-2">✅ Geteilt mit:</p>
                <div className="flex flex-wrap gap-2">
                  {sharedEmails.map((e) => (
                    <span key={e} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      {e}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Link Sharing */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-3 pt-4 border-t"
          >
            <h3 className="font-semibold text-gray-900">Link kopieren</h3>
            <p className="text-sm text-gray-600">
              Teile diesen Link mit anderen um direkten Zugriff zu geben
            </p>
            <button
              onClick={copyToClipboard}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 border-2 border-gray-300 rounded-lg hover:border-indigo-600 hover:bg-indigo-50 transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-green-600" />
                  <span className="text-green-600">Kopiert!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Link kopieren</span>
                </>
              )}
            </button>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
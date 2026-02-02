import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProductionChecklist() {
  const [checks, setChecks] = useState([
    { id: 1, name: '🔒 SSL/HTTPS aktiviert', status: 'done' },
    { id: 2, name: '📱 Mobile Responsive Design', status: 'done' },
    { id: 3, name: '⚡ Performance optimiert (Core Web Vitals)', status: 'done' },
    { id: 4, name: '🗂️ Sitemap.xml erstellt', status: 'pending' },
    { id: 5, name: '🔍 robots.txt konfiguriert', status: 'pending' },
    { id: 6, name: '📊 Analytics & Tracking aktiv', status: 'in_progress' },
    { id: 7, name: '🔐 CORS & Security Headers', status: 'in_progress' },
    { id: 8, name: '💾 Database Backups automated', status: 'in_progress' },
    { id: 9, name: '📧 Email Templates getestet', status: 'in_progress' },
    { id: 10, name: '⚠️ Error Logging eingerichtet', status: 'done' },
    { id: 11, name: '🔑 Environment Variables korrekt', status: 'done' },
    { id: 12, name: '🧪 All Tests grün', status: 'pending' },
    { id: 13, name: '📝 Dokumentation fertig', status: 'pending' },
    { id: 14, name: '🚀 CDN konfiguriert', status: 'pending' }
  ]);

  const getStatusColor = (status) => {
    switch(status) {
      case 'done': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    return status === 'done' ? <CheckCircle className="w-5 h-5 text-green-600" /> : <AlertCircle className="w-5 h-5 text-yellow-600" />;
  };

  const stats = {
    done: checks.filter(c => c.status === 'done').length,
    in_progress: checks.filter(c => c.status === 'in_progress').length,
    pending: checks.filter(c => c.status === 'pending').length
  };

  const progress = (stats.done / checks.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">🚀 Production Checklist</h1>
          <p className="text-gray-600 mb-8">FinTuttO Deployment Ready Status</p>
        </motion.div>

        {/* Progress */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          <Card className="glass mb-8">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-gray-700">Gesamt-Fortschritt</span>
                <span className="text-2xl font-bold text-indigo-600">{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1 }}
                  className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full"
                />
              </div>
              <div className="flex gap-4 mt-6 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>{stats.done} Fertig</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-blue-600" />
                  <span>{stats.in_progress} In Progress</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-yellow-600" />
                  <span>{stats.pending} Ausstehend</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Checklist */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          {checks.map((check, i) => (
            <motion.div key={check.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
              <Card className="glass hover:shadow-lg transition-shadow">
                <CardContent className="py-4 px-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(check.status)}
                    <span className="font-medium text-gray-900">{check.name}</span>
                  </div>
                  <Badge className={getStatusColor(check.status)}>
                    {check.status === 'done' && '✓ Fertig'}
                    {check.status === 'in_progress' && '⚙️ In Progress'}
                    {check.status === 'pending' && '⏳ Ausstehend'}
                  </Badge>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Next Steps */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-12">
          <Card className="glass border-indigo-200">
            <CardHeader>
              <CardTitle>📋 Nächste Schritte</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>Analytics Events vollständig einbauen</li>
                <li>Security Headers & Rate Limiting</li>
                <li>Email Templates testen</li>
                <li>Database Backups automatisieren</li>
                <li>Final Testing & QA</li>
                <li>Monitoring & Alerts einrichten</li>
                <li>Go-Live!</li>
              </ol>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
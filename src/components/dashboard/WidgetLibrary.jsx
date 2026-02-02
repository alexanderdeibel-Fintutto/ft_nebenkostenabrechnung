import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AVAILABLE_WIDGETS = [
  { id: 'kpi-total-costs', name: 'Gesamtkosten', category: 'finance' },
  { id: 'kpi-tenant-count', name: 'Mieteranzahl', category: 'tenants' },
  { id: 'chart-costs', name: 'Kostentrends', category: 'analytics' },
  { id: 'chart-distribution', name: 'Kostenverteilung', category: 'analytics' },
  { id: 'recent-statements', name: 'Aktuelle Abrechnungen', category: 'statements' },
  { id: 'anomalies', name: 'Anomalien-Alerts', category: 'alerts' },
  { id: 'tasks', name: 'Aufgaben', category: 'tasks' },
  { id: 'activity-feed', name: 'Aktivitätsfeed', category: 'activity' }
];

export default function WidgetLibrary({ onAddWidget, addedWidgetIds = [] }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = AVAILABLE_WIDGETS.filter(w =>
    w.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !addedWidgetIds.includes(w.id)
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Widget-Bibliothek</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <input
          type="text"
          placeholder="Widgets suchen..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white/50 dark:bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
        />

        <AnimatePresence>
          <div className="grid grid-cols-2 gap-2">
            {filtered.map(widget => (
              <motion.div
                key={widget.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Button
                  onClick={() => onAddWidget(widget)}
                  variant="outline"
                  className="w-full justify-start gap-2 h-auto py-2"
                >
                  <Plus className="w-4 h-4" />
                  <div className="text-left">
                    <div className="text-xs font-medium">{widget.name}</div>
                    <div className="text-xs text-gray-500">{widget.category}</div>
                  </div>
                </Button>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="text-center py-6 text-gray-500 text-sm">
            Keine weiteren Widgets verfügbar
          </div>
        )}
      </CardContent>
    </Card>
  );
}
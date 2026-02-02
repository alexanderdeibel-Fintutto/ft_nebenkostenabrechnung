import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Plus, MapPin, Target, Bell, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';

export default function WatchlistWidget({ watchlist = [], onUpdate }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    address: '',
    target_price: '',
    target_yield: '',
    notes: ''
  });

  const handleAdd = async () => {
    try {
      await base44.entities.Watchlist.create({
        ...formData,
        target_price: parseFloat(formData.target_price) || null,
        target_yield: parseFloat(formData.target_yield) || null,
        status: 'beobachten',
        tags: []
      });
      setShowAddForm(false);
      setFormData({ title: '', address: '', target_price: '', target_yield: '', notes: '' });
      onUpdate?.();
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      alert('Fehler beim Hinzufügen');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Möchtest du diese Immobilie aus der Watchlist entfernen?')) return;
    try {
      await base44.entities.Watchlist.delete(id);
      onUpdate?.();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const statusColors = {
    beobachten: 'bg-blue-100 text-blue-700',
    kontaktiert: 'bg-yellow-100 text-yellow-700',
    besichtigt: 'bg-purple-100 text-purple-700',
    angebot: 'bg-orange-100 text-orange-700',
    gekauft: 'bg-green-100 text-green-700',
    nicht_interessiert: 'bg-gray-100 text-gray-700'
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Watchlist
            <Badge variant="secondary" className="ml-2">{watchlist.length}</Badge>
          </CardTitle>
          <Button
            size="sm"
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-gradient-to-r from-purple-600 to-orange-500"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 p-4 bg-purple-50 rounded-xl border border-purple-200"
            >
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Titel (z.B. 'Wohnung München')"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Adresse"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    placeholder="Ziel-Preis (€)"
                    value={formData.target_price}
                    onChange={(e) => setFormData({ ...formData, target_price: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                  <input
                    type="number"
                    placeholder="Ziel-Rendite (%)"
                    value={formData.target_yield}
                    onChange={(e) => setFormData({ ...formData, target_yield: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <textarea
                  placeholder="Notizen..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg h-20"
                />
                <div className="flex gap-2">
                  <Button onClick={handleAdd} className="flex-1">Hinzufügen</Button>
                  <Button variant="outline" onClick={() => setShowAddForm(false)}>Abbrechen</Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {watchlist.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Eye className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>Keine Immobilien in der Watchlist</p>
          </div>
        ) : (
          <div className="space-y-3">
            {watchlist.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 border border-gray-200 rounded-xl hover:border-purple-300 hover:shadow-md transition-all group"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-gray-900">{item.title}</h4>
                      <Badge className={statusColors[item.status]}>
                        {item.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mb-2">
                      <MapPin className="w-3 h-3" />
                      {item.address}
                    </p>
                    {(item.target_price || item.target_yield) && (
                      <div className="flex gap-3 text-xs text-gray-600">
                        {item.target_price && (
                          <span className="flex items-center gap-1">
                            <Target className="w-3 h-3" />
                            {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(item.target_price)}
                          </span>
                        )}
                        {item.target_yield && (
                          <span>{item.target_yield}% Rendite</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1">
                    {item.notification_enabled && (
                      <Bell className="w-4 h-4 text-purple-500" />
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(item.id)}
                      className="opacity-0 group-hover:opacity-100 text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                {item.notes && (
                  <p className="text-xs text-gray-500 mt-2 italic">{item.notes}</p>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
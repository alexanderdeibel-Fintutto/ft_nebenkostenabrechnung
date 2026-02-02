import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Settings, Save, Grid3x3, List } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import WidgetLibrary from './WidgetLibrary';

export default function DashboardCustomizer() {
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [widgets, setWidgets] = useState(() => {
    const saved = localStorage.getItem('dashboard-widgets');
    return saved ? JSON.parse(saved) : [
      { id: 'kpi-total-costs', position: 0 },
      { id: 'chart-costs', position: 1 }
    ];
  });
  const [layoutMode, setLayoutMode] = useState('grid'); // grid or list

  const handleAddWidget = (widget) => {
    const newWidget = {
      id: widget.id,
      position: widgets.length
    };
    setWidgets([...widgets, newWidget]);
  };

  const handleRemoveWidget = (id) => {
    setWidgets(widgets.filter(w => w.id !== id));
  };

  const handleSaveLayout = () => {
    localStorage.setItem('dashboard-widgets', JSON.stringify(widgets));
    setIsCustomizing(false);
  };

  const addedWidgetIds = widgets.map(w => w.id);

  return (
    <>
      {/* Customize Button */}
      <Button
        onClick={() => setIsCustomizing(true)}
        variant="outline"
        size="sm"
        className="gap-2"
      >
        <Settings className="w-4 h-4" />
        Anpassen
      </Button>

      {/* Customization Dialog */}
      <Dialog open={isCustomizing} onOpenChange={setIsCustomizing}>
        <DialogContent className="max-w-4xl max-h-96 overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Dashboard anpassen</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4">
            {/* Current Widgets */}
            <div>
              <h3 className="font-semibold mb-3">Aktuelle Widgets</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                <AnimatePresence>
                  {widgets.length === 0 ? (
                    <div className="text-sm text-gray-500">Keine Widgets</div>
                  ) : (
                    widgets.map(widget => (
                      <motion.div
                        key={widget.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded"
                      >
                        <span className="text-sm">{widget.id}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleRemoveWidget(widget.id)}
                        >
                          Remove
                        </Button>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Widget Library */}
            <WidgetLibrary onAddWidget={handleAddWidget} addedWidgetIds={addedWidgetIds} />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCustomizing(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleSaveLayout} className="bg-purple-600 hover:bg-purple-700">
              <Save className="w-4 h-4 mr-2" />
              Speichern
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
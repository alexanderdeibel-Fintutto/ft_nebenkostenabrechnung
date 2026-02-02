import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Users, Settings, BookOpen, Zap, CheckCircle2 } from 'lucide-react';

const checklistItems = [
  { id: 1, label: 'Erste Nebenkostenabrechnung erstellen', icon: FileText, link: 'Nebenkostenabrechnung' },
  { id: 2, label: 'Objekte hinzufügen', icon: Users, link: 'Properties' },
  { id: 3, label: 'Einstellungen konfigurieren', icon: Settings, link: 'Settings' },
];

export default function OnboardingWidgets() {
  const [completedItems, setCompletedItems] = React.useState([]);

  const toggleItem = (id) => {
    setCompletedItems(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-600" />
              Willkommen! Hier sind deine nächsten Schritte
            </CardTitle>
            <CardDescription>
              {completedItems.length} von {checklistItems.length} abgeschlossen
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {checklistItems.map((item, idx) => {
                const Icon = item.icon;
                const isCompleted = completedItems.includes(item.id);

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Link to={createPageUrl(item.link)} className="block">
                      <div className={`flex items-center gap-3 p-3 rounded-lg transition-all cursor-pointer ${
                        isCompleted
                          ? 'bg-green-50 border border-green-200'
                          : 'bg-white border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50'
                      }`}>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            toggleItem(item.id);
                          }}
                          className="flex-shrink-0"
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                          ) : (
                            <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                          )}
                        </button>
                        <Icon className="w-4 h-4 text-gray-500 flex-shrink-0" />
                        <span className={`flex-1 text-sm font-medium ${
                          isCompleted ? 'text-green-700' : 'text-gray-700'
                        }`}>
                          {item.label}
                        </span>
                        <div className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded">
                          → Los geht's
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <BookOpen className="w-4 h-4 text-amber-600" />
              Schnelle Tipps
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2 text-amber-900">
            <p>✓ Beginnen Sie mit einer Abrechnung, um die Funktionen kennenzulernen</p>
            <p>✓ Sie können Ihre Schritte jederzeit speichern und später fortsetzen</p>
            <p>✓ Alle Daten werden automatisch gesichert</p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
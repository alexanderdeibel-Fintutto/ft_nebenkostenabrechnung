import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calculator, FileText, Eye, Settings, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function QuickActionsWidget() {
  const navigate = useNavigate();

  const actions = [
    {
      icon: Calculator,
      label: 'Neue Berechnung',
      description: 'Rendite berechnen',
      onClick: () => navigate(createPageUrl('Tool')),
      color: 'from-purple-500 to-indigo-600'
    },
    {
      icon: FileText,
      label: 'Szenarien',
      description: 'Alle ansehen',
      onClick: () => navigate(createPageUrl('SavedScenarios')),
      color: 'from-blue-500 to-cyan-600'
    },
    {
      icon: TrendingUp,
      label: 'Vergleichen',
      description: 'Immobilien vergleichen',
      onClick: () => navigate(createPageUrl('PropertyComparison')),
      color: 'from-green-500 to-emerald-600'
    },
    {
      icon: Settings,
      label: 'Einstellungen',
      description: 'Profil anpassen',
      onClick: () => navigate(createPageUrl('UserSettings')),
      color: 'from-orange-500 to-red-600'
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Schnellaktionen</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-2 gap-3">
          {actions.map((action, index) => (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <Button
                onClick={action.onClick}
                variant="outline"
                className="w-full h-auto p-4 flex items-start gap-3 hover:shadow-md transition-all group"
              >
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${action.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                  <action.icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-gray-900">{action.label}</div>
                  <div className="text-xs text-gray-500">{action.description}</div>
                </div>
              </Button>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
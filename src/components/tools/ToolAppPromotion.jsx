import React from 'react';
import { Home, Users, File, FolderOpen, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  { icon: Users, text: 'Mieter & Mietverträge verwalten' },
  { icon: File, text: 'Nebenkostenabrechnungen erstellen' },
  { icon: Home, text: 'Renditen aller Objekte im Blick' },
  { icon: FolderOpen, text: 'Dokumente sicher speichern' }
];

export default function ToolAppPromotion() {
  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 text-white">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center">
          <Home className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-bold text-lg">Vermietify</h3>
          <p className="text-gray-400 text-sm">Verwalte alle deine Immobilien</p>
        </div>
      </div>
      
      <ul className="space-y-2 mb-6">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <li key={index} className="flex items-center gap-2 text-sm text-gray-300">
              <Icon className="w-4 h-4 text-indigo-400 flex-shrink-0" />
              {feature.text}
            </li>
          );
        })}
      </ul>
      
      <Button 
        className="w-full bg-indigo-600 hover:bg-indigo-700 font-semibold"
        onClick={() => window.open('https://vermietify.de', '_blank')}
      >
        Kostenlos starten
        <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </div>
  );
}
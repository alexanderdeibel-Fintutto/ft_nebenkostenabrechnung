import React from 'react';
import { Lock, Globe, Check, Zap } from 'lucide-react';

export default function TrustBadges() {
  const badges = [
    {
      icon: <Lock className="w-5 h-5" />,
      title: 'SSL verschlüsselt',
      subtitle: 'Sichere Datenübertragung'
    },
    {
      icon: <Globe className="w-5 h-5" />,
      title: 'Made in Germany',
      subtitle: 'DSGVO-konform'
    },
    {
      icon: <Check className="w-5 h-5" />,
      title: '100% Kostenlos',
      subtitle: 'Keine versteckten Kosten'
    },
    {
      icon: <Zap className="w-5 h-5" />,
      title: 'Sofort-Ergebnis',
      subtitle: 'In 30 Sekunden'
    }
  ];

  return (
    <div className="bg-gray-50 border-y border-gray-200">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {badges.map((badge, index) => (
            <div key={index} className="flex flex-col items-center text-center">
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 mb-3">
                {badge.icon}
              </div>
              <div>
                <div className="font-semibold text-gray-900 text-sm">{badge.title}</div>
                <div className="text-gray-600 text-xs">{badge.subtitle}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
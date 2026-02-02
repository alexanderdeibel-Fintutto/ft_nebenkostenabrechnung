import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Strategische Internal Links für bessere SEO und User Journey
// Verbessert: Crawlability, Autorität-Verteilung, User Engagement

export function ToolLink({ text = 'Zum Mietrendite-Rechner', className = '' }) {
  return (
    <Link to={createPageUrl('Tool')}>
      <Button className={`bg-indigo-600 hover:bg-indigo-700 ${className}`}>
        {text}
        <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </Link>
  );
}

export function HomeLink({ text = 'Zurück zur Startseite', className = '' }) {
  return (
    <Link to={createPageUrl('Home')} className={`text-indigo-600 hover:text-indigo-700 ${className}`}>
      {text}
    </Link>
  );
}

export function RelatedToolsLinks() {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
      <h3 className="font-semibold text-gray-900 mb-3">📚 Weitere hilfreiche Tools:</h3>
      <ul className="space-y-2 text-sm">
        <li>
          <Link to={createPageUrl('Tool')} className="text-indigo-600 hover:text-indigo-700">
            → Detaillierter Mietrendite-Rechner mit Finanzierung
          </Link>
        </li>
        <li>
          <Link to={createPageUrl('MietrechtAssistent')} className="text-indigo-600 hover:text-indigo-700">
            → Mietrecht-Assistent für rechtliche Fragen
          </Link>
        </li>
        <li>
          <Link to={createPageUrl('Dashboard')} className="text-indigo-600 hover:text-indigo-700">
            → Dashboard für alle deine Berechnungen
          </Link>
        </li>
      </ul>
    </div>
  );
}
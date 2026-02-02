import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { Clock, Eye, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function RecentScenariosWidget({ scenarios, loading }) {
  const navigate = useNavigate();

  if (loading) {
    return <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
      ))}
    </div>;
  }

  const recent = scenarios.slice(0, 5);

  return (
    <div className="space-y-2">
      {recent.map(scenario => {
        const rendite = scenario.results?.nettoRendite || 0;
        const color = rendite >= 4 ? 'green' : rendite >= 2.5 ? 'yellow' : 'red';
        
        return (
          <div
            key={scenario.id}
            onClick={() => navigate(createPageUrl('SavedScenarios') + `?view=${scenario.id}`)}
            className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors"
          >
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-gray-900 truncate">
                {scenario.title}
              </p>
              <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                <Clock className="w-3 h-3" />
                {new Date(scenario.created_date).toLocaleDateString('de-DE')}
              </p>
            </div>
            <div className="flex items-center gap-2 ml-3">
              <Badge variant="outline" className={`
                ${color === 'green' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                ${color === 'yellow' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : ''}
                ${color === 'red' ? 'bg-red-50 text-red-700 border-red-200' : ''}
              `}>
                {rendite.toFixed(1)}%
              </Badge>
              <Eye className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        );
      })}

      {recent.length === 0 && (
        <div className="text-center py-8 text-gray-500 text-sm">
          Noch keine Szenarien vorhanden
        </div>
      )}
    </div>
  );
}
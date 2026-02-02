import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Trophy, Star, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

const MEDAL_COLORS = {
  0: 'text-yellow-500',
  1: 'text-gray-400',
  2: 'text-orange-600'
};

export default function TopTemplatesWidget() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTopTemplates();
  }, []);

  const loadTopTemplates = async () => {
    try {
      const allTemplates = await base44.entities.ScenarioTemplate.list();
      const sorted = allTemplates
        .filter(t => t.usage_count > 0)
        .sort((a, b) => (b.usage_count || 0) - (a.usage_count || 0))
        .slice(0, 5);
      setTemplates(sorted);
    } catch (error) {
      console.error('Error loading top templates:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {templates.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Trophy className="w-12 h-12 mx-auto mb-2 text-gray-300" />
          <p className="text-sm">Noch keine verwendeten Vorlagen</p>
        </div>
      ) : (
        templates.map((template, idx) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-100"
          >
            <div className="flex-shrink-0">
              {idx < 3 ? (
                <Trophy className={`w-6 h-6 ${MEDAL_COLORS[idx]}`} />
              ) : (
                <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                  {idx + 1}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-gray-900 truncate">{template.name}</h4>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Badge variant="outline" className="text-xs">
                  {template.category}
                </Badge>
              </div>
            </div>
            <div className="flex items-center gap-1 text-sm font-semibold text-indigo-600">
              <TrendingUp className="w-4 h-4" />
              {template.usage_count}
            </div>
          </motion.div>
        ))
      )}
    </div>
  );
}
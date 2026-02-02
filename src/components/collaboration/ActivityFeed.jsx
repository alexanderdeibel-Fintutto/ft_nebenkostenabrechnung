import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Plus, Edit3, Trash2, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const getActivityIcon = (action) => {
  switch (action) {
    case 'created': return <Plus className="w-4 h-4 text-green-600" />;
    case 'edited': return <Edit3 className="w-4 h-4 text-blue-600" />;
    case 'deleted': return <Trash2 className="w-4 h-4 text-red-600" />;
    case 'approved': return <CheckCircle className="w-4 h-4 text-purple-600" />;
    default: return <Clock className="w-4 h-4 text-gray-600" />;
  }
};

export default function ActivityFeed({ activities = [] }) {
  return (
    <div className="space-y-3">
      <h3 className="font-semibold flex items-center gap-2">
        <Clock className="w-5 h-5" />
        Aktivitätsfeed
      </h3>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {activities.map((activity, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="flex items-start gap-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded transition-colors"
          >
            <div className="mt-1">{getActivityIcon(activity.action)}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-medium text-sm">{activity.user}</span>
                <span className="text-xs text-gray-600 dark:text-gray-400">{activity.action}</span>
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                {activity.description}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {new Date(activity.timestamp).toLocaleTimeString('de-DE')}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
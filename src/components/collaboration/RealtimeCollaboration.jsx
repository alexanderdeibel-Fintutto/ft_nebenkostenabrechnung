import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useRealTimeSync } from '../hooks/useRealTimeSync';
import { motion } from 'framer-motion';
import { Users, Check } from 'lucide-react';

export default function RealtimeCollaboration({ scenarioId }) {
  const [activeUsers, setActiveUsers] = useState([]);
  const comments = useRealTimeSync('ScenarioComment', { scenario_id: scenarioId });

  useEffect(() => {
    const loadActiveUsers = async () => {
      try {
        const shared = await base44.entities.SharedScenario.filter(
          { scenario_id: scenarioId, permission: { $ne: 'view' } }
        );
        setActiveUsers(shared.map(s => ({ email: s.shared_with_email, permission: s.permission })));
      } catch (err) {
        console.error('Error loading active users:', err);
      }
    };

    loadActiveUsers();
  }, [scenarioId]);

  return (
    <div className="space-y-4">
      {/* Active Users */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 flex-wrap">
        <Users className="w-4 h-4 text-indigo-600" />
        <span className="text-sm font-medium text-gray-900">Aktiv: </span>
        {activeUsers.map((user, idx) => (
          <motion.span
            key={user.email}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded-full"
          >
            {user.email.split('@')[0]}
            {user.permission !== 'view' && <Check className="w-3 h-3" />}
          </motion.span>
        ))}
      </motion.div>

      {/* Real-time Comments Count */}
      {comments.data.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-gray-600">
          💬 {comments.data.length} aktive Diskussionen
        </motion.div>
      )}
    </div>
  );
}
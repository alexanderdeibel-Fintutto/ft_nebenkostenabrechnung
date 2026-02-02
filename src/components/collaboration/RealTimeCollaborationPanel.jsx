import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Users, Eye, Edit, LogOut, MessageSquare } from 'lucide-react';

export default function RealTimeCollaborationPanel({ documentId }) {
  const [collaborators, setCollaborators] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCollaborators();
    loadActivityStream();

    const unsubscribePresence = base44.entities.CollaboratorPresence.subscribe((event) => {
      if (event.data.document_id === documentId) {
        loadCollaborators();
      }
    });

    const unsubscribeActivity = base44.entities.ActivityStream.subscribe((event) => {
      if (event.data.document_id === documentId) {
        loadActivityStream();
      }
    });

    return () => {
      unsubscribePresence();
      unsubscribeActivity();
    };
  }, [documentId]);

  const loadCollaborators = async () => {
    try {
      const data = await base44.entities.CollaboratorPresence.filter(
        { document_id: documentId, status: { $ne: 'offline' } },
        '-last_activity',
        50
      );
      setCollaborators(data || []);
    } catch (error) {
      console.error('Failed to load collaborators:', error);
    }
  };

  const loadActivityStream = async () => {
    try {
      const data = await base44.entities.ActivityStream.filter(
        { document_id: documentId },
        '-timestamp',
        20
      );
      setActivities(data || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load activities:', error);
      setLoading(false);
    }
  };

  const getActivityIcon = (type) => {
    const icons = {
      joined: Users,
      left: LogOut,
      edited: Edit,
      commented: MessageSquare,
      version_created: Edit
    };
    return icons[type] || Eye;
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-green-600',
      idle: 'bg-yellow-600',
      away: 'bg-orange-600',
      offline: 'bg-gray-400'
    };
    return colors[status] || 'bg-gray-400';
  };

  return (
    <div className="space-y-3">
      {/* Active Collaborators */}
      <Card>
        <CardHeader className="p-3 pb-2">
          <CardTitle className="text-xs flex items-center gap-2">
            <Users className="h-3 w-3" />
            Aktive Mitarbeiter ({collaborators.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 space-y-1.5">
          {collaborators.length === 0 ? (
            <p className="text-xs text-gray-500">Keine aktiven Mitarbeiter</p>
          ) : (
            collaborators.map((collab) => (
              <div
                key={collab.id}
                className="flex items-center gap-2 p-1.5 bg-gray-50 rounded border"
              >
                <div
                  className={`h-8 w-8 rounded-full ${getStatusColor(collab.status)} flex items-center justify-center text-xs font-semibold text-white`}
                  title={collab.user_name}
                >
                  {collab.user_name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900 truncate">
                    {collab.user_name}
                  </p>
                  <div className="flex gap-1 text-xs text-gray-500 mt-0.5">
                    {collab.is_editing && (
                      <Badge className="text-xs bg-orange-100 text-orange-800">
                        Bearbeitet
                      </Badge>
                    )}
                    <Badge className={`text-xs ${
                      collab.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {collab.status}
                    </Badge>
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Activity Stream */}
      <Card>
        <CardHeader className="p-3 pb-2">
          <CardTitle className="text-xs">Aktivitätsverlauf</CardTitle>
        </CardHeader>
        <CardContent className="p-3 max-h-64 overflow-y-auto space-y-1.5">
          {activities.length === 0 ? (
            <p className="text-xs text-gray-500">Keine Aktivitäten</p>
          ) : (
            activities.map((activity) => {
              const Icon = getActivityIcon(activity.activity_type);
              return (
                <div
                  key={activity.id}
                  className="flex gap-2 p-1.5 border-l-2 border-purple-200"
                >
                  <Icon className="h-3 w-3 text-purple-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-900">
                      <span className="font-semibold">{activity.actor_name}</span>
                      {' '}{activity.action_description}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {new Date(activity.timestamp).toLocaleTimeString('de-DE', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
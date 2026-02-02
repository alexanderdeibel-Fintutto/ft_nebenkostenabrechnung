import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { format, formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  FileText, Share2, MessageSquare, CheckCircle2, XCircle, Tag,
  Archive, RefreshCw, Zap, Clock, AlertCircle
} from 'lucide-react';

const ACTIVITY_ICONS = {
  created: <FileText className="h-4 w-4" />,
  updated: <RefreshCw className="h-4 w-4" />,
  shared: <Share2 className="h-4 w-4" />,
  accessed: <Clock className="h-4 w-4" />,
  approved: <CheckCircle2 className="h-4 w-4 text-green-600" />,
  rejected: <XCircle className="h-4 w-4 text-red-600" />,
  commented: <MessageSquare className="h-4 w-4" />,
  tagged: <Tag className="h-4 w-4" />,
  archived: <Archive className="h-4 w-4" />,
  restored: <RefreshCw className="h-4 w-4" />,
  deleted: <AlertCircle className="h-4 w-4 text-red-600" />,
  version_created: <FileText className="h-4 w-4" />,
  suggestion_applied: <Zap className="h-4 w-4 text-purple-600" />,
  workflow_started: <RefreshCw className="h-4 w-4" />,
  workflow_completed: <CheckCircle2 className="h-4 w-4 text-green-600" />
};

const ACTIVITY_COLORS = {
  created: 'bg-blue-50 border-blue-300',
  updated: 'bg-gray-50 border-gray-300',
  shared: 'bg-purple-50 border-purple-300',
  accessed: 'bg-gray-50 border-gray-300',
  approved: 'bg-green-50 border-green-300',
  rejected: 'bg-red-50 border-red-300',
  commented: 'bg-yellow-50 border-yellow-300',
  tagged: 'bg-orange-50 border-orange-300',
  archived: 'bg-slate-50 border-slate-300',
  restored: 'bg-blue-50 border-blue-300',
  deleted: 'bg-red-50 border-red-300',
  version_created: 'bg-cyan-50 border-cyan-300',
  suggestion_applied: 'bg-purple-50 border-purple-300',
  workflow_started: 'bg-indigo-50 border-indigo-300',
  workflow_completed: 'bg-green-50 border-green-300'
};

export default function CollaborationActivityFeed({ documentId, maxItems = 10, showImportantOnly = false }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadActivityFeed();
    const interval = setInterval(loadActivityFeed, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, [documentId]);

  const loadActivityFeed = async () => {
    try {
      const response = await base44.functions.invoke('getActivityFeed', {
        documentId,
        limit: maxItems,
        importantOnly: showImportantOnly
      });

      setActivities(response.data.activities || []);
    } catch (error) {
      console.error('Failed to load activity feed:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <p className="text-xs text-gray-600">Lade Activity Feed...</p>;
  }

  if (activities.length === 0) {
    return (
      <Card>
        <CardContent className="p-3 text-center text-xs text-gray-600">
          Keine Aktivitäten vorhanden
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold text-xs">Aktivitäts-Feed</h3>
        <Badge variant="outline" className="text-xs">
          {activities.length} Aktivitäten
        </Badge>
      </div>

      <div className="space-y-1 max-h-96 overflow-y-auto">
        {activities.map((activity, index) => (
          <div
            key={activity.id}
            className={`border rounded p-2.5 text-xs ${ACTIVITY_COLORS[activity.activity_type]}`}
          >
            <div className="flex items-start gap-2 mb-1">
              <div className="flex-shrink-0 mt-0.5">
                {ACTIVITY_ICONS[activity.activity_type]}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">
                  {activity.action_description}
                </p>
                
                <div className="flex items-center gap-1 text-gray-600 mt-0.5">
                  <span>von <strong>{activity.actor_name || activity.actor_email}</strong></span>
                  {activity.is_important && (
                    <Badge variant="outline" className="text-xs bg-red-100 text-red-800 border-red-300">
                      ⭐ Wichtig
                    </Badge>
                  )}
                </div>

                {activity.changes && (
                  <div className="bg-white/50 rounded p-1.5 mt-1 text-xs text-gray-700 border border-gray-200">
                    <div className="font-semibold mb-0.5">Änderungen:</div>
                    {Array.isArray(activity.changes) ? (
                      activity.changes.map((change, i) => (
                        <div key={i} className="flex gap-1">
                          <span className="font-semibold">{change.field_name}:</span>
                          <span className="line-through text-red-600">{change.old_value}</span>
                          <span>→</span>
                          <span className="text-green-600">{change.new_value}</span>
                        </div>
                      ))
                    ) : (
                      <div>
                        {activity.changes.field_name}: 
                        <span className="line-through text-red-600"> {activity.changes.old_value}</span>
                        <span> → </span>
                        <span className="text-green-600">{activity.changes.new_value}</span>
                      </div>
                    )}
                  </div>
                )}

                {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                  <details className="mt-1 text-xs text-gray-600 cursor-pointer">
                    <summary className="font-semibold hover:text-gray-900">Details</summary>
                    <div className="bg-white/50 p-1 mt-0.5 rounded border border-gray-200 font-mono text-xs">
                      {JSON.stringify(activity.metadata, null, 2)}
                    </div>
                  </details>
                )}
              </div>

              <div className="flex-shrink-0 text-right">
                <div className="text-xs text-gray-600 whitespace-nowrap">
                  {formatDistanceToNow(new Date(activity.timestamp), {
                    addSuffix: true,
                    locale: de
                  })}
                </div>
                <div className="text-xs text-gray-500">
                  {format(new Date(activity.timestamp), 'HH:mm', { locale: de })}
                </div>
              </div>
            </div>

            {activity.related_users?.length > 0 && (
              <div className="flex items-center gap-1 mt-1.5 text-xs text-gray-600 ml-6">
                <span>Betroffene:</span>
                <div className="flex gap-0.5">
                  {activity.related_users.slice(0, 3).map(email => (
                    <Badge key={email} variant="outline" className="text-xs">
                      {email.split('@')[0]}
                    </Badge>
                  ))}
                  {activity.related_users.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{activity.related_users.length - 3}
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
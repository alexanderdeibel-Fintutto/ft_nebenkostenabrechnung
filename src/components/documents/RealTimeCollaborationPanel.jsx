import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { Users, Circle, MessageSquare, Activity, Share2, Play, Pause } from 'lucide-react';

export default function RealTimeCollaborationPanel({ documentId }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeParticipants, setActiveParticipants] = useState([]);
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    loadSession();
    const interval = setInterval(loadSession, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, [documentId]);

  const loadSession = async () => {
    try {
      const response = await base44.functions.invoke('getActiveCollaborationSession', {
        documentId
      });

      if (response.data.session) {
        setSession(response.data.session);
        setActiveParticipants(response.data.session.participants?.filter(p => p.is_active) || []);
      }

      // Load metrics
      const metricsResp = await base44.functions.invoke('getDocumentMetrics', {
        documentId,
        period: 'daily'
      });

      if (metricsResp.data.metrics) {
        setMetrics(metricsResp.data.metrics);
      }
    } catch (error) {
      console.error('Failed to load session:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartSession = async () => {
    try {
      const response = await base44.functions.invoke('initializeCollaborationSession', {
        documentId,
        sessionType: 'real_time_edit'
      });

      if (response.data.session) {
        setSession(response.data.session);
      }
    } catch (error) {
      console.error('Failed to start session:', error);
    }
  };

  const handleEndSession = async () => {
    if (!session) return;

    try {
      await base44.functions.invoke('endCollaborationSession', {
        sessionId: session.session_id
      });

      setSession(null);
      setActiveParticipants([]);
    } catch (error) {
      console.error('Failed to end session:', error);
    }
  };

  if (loading) {
    return <p className="text-xs text-gray-600">Lade Collaboration Session...</p>;
  }

  return (
    <div className="space-y-2">
      {/* Active Session Card */}
      {session && session.status === 'active' ? (
        <Card className="bg-green-50 border-green-300">
          <CardHeader className="p-3 pb-2">
            <div className="flex justify-between items-center">
              <CardTitle className="text-xs flex items-center gap-2">
                <Circle className="h-2 w-2 fill-green-600 text-green-600 animate-pulse" />
                Live Collaboration
              </CardTitle>
              <Button
                onClick={handleEndSession}
                variant="outline"
                className="text-xs h-6 px-2"
              >
                <Pause className="h-3 w-3" />
                Beenden
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            {/* Active Participants */}
            <div>
              <p className="text-xs font-semibold mb-1.5 flex items-center gap-2">
                <Users className="h-3 w-3" />
                Aktive Teilnehmer ({activeParticipants.length})
              </p>
              <div className="space-y-1">
                {activeParticipants.map(participant => (
                  <div
                    key={participant.email}
                    className="flex items-center justify-between p-1.5 bg-white rounded border text-xs"
                  >
                    <div>
                      <p className="font-semibold">{participant.name || participant.email.split('@')[0]}</p>
                      <p className="text-gray-600 text-xs">{participant.role}</p>
                    </div>
                    <Badge variant="outline" className="text-xs bg-green-100 text-green-800">
                      Online
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Session Stats */}
            <div className="grid grid-cols-3 gap-1.5 pt-2 border-t">
              <div className="text-center">
                <div className="text-sm font-bold text-green-700">{session.changes_made || 0}</div>
                <p className="text-xs text-gray-600">Änderungen</p>
              </div>
              <div className="text-center">
                <div className="text-sm font-bold text-blue-700">{session.comments_count || 0}</div>
                <p className="text-xs text-gray-600">Kommentare</p>
              </div>
              <div className="text-center">
                <div className="text-sm font-bold text-purple-700">
                  {session.duration_minutes || 0}m
                </div>
                <p className="text-xs text-gray-600">Dauer</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-3 text-center space-y-2">
            <p className="text-xs text-gray-600">Keine aktive Collaboration Session</p>
            <Button
              onClick={handleStartSession}
              className="w-full text-xs h-7 bg-green-600"
            >
              <Play className="h-3 w-3" />
              Session Starten
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Daily Metrics */}
      {metrics && (
        <Card>
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-xs flex items-center gap-2">
              <Activity className="h-3 w-3" />
              Heutige Metriken
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-blue-50 p-2 rounded border border-blue-200">
                <p className="text-xs text-gray-600">Aufrufe</p>
                <p className="text-sm font-bold text-blue-700">{metrics.total_views}</p>
              </div>
              <div className="bg-purple-50 p-2 rounded border border-purple-200">
                <p className="text-xs text-gray-600">Downloads</p>
                <p className="text-sm font-bold text-purple-700">{metrics.total_downloads}</p>
              </div>
              <div className="bg-green-50 p-2 rounded border border-green-200">
                <p className="text-xs text-gray-600">Shares</p>
                <p className="text-sm font-bold text-green-700">{metrics.total_shares}</p>
              </div>
              <div className="bg-orange-50 p-2 rounded border border-orange-200">
                <p className="text-xs text-gray-600">Kommentare</p>
                <p className="text-sm font-bold text-orange-700">{metrics.total_comments}</p>
              </div>
            </div>

            {metrics.collaboration_score !== undefined && (
              <div className="bg-indigo-50 p-2 rounded border border-indigo-200">
                <p className="text-xs text-gray-600 mb-1">Zusammenarbeits-Score</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all"
                      style={{ width: `${metrics.collaboration_score}%` }}
                    />
                  </div>
                  <span className="text-sm font-bold text-indigo-700">
                    {Math.round(metrics.collaboration_score)}%
                  </span>
                </div>
              </div>
            )}

            {metrics.engagement_trend && (
              <Badge variant="outline" className="text-xs">
                Trend: {metrics.engagement_trend === 'increasing' ? '📈' :
                        metrics.engagement_trend === 'decreasing' ? '📉' : '➡️'}
                {metrics.engagement_trend}
              </Badge>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
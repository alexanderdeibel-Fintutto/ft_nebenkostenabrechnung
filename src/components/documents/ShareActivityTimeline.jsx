import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Share2, Download, Eye, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function ShareActivityTimeline({ logs = [] }) {
  const timeline = useMemo(() => {
    return logs
      .sort((a, b) => new Date(b.access_timestamp) - new Date(a.access_timestamp))
      .map(log => ({
        ...log,
        icon: log.action === 'share' ? Share2 : log.action === 'download' ? Download : Eye,
        color: log.status === 'success' ? 'text-green-600' : log.status === 'denied' ? 'text-red-600' : 'text-blue-600'
      }));
  }, [logs]);

  const actionLabels = {
    share: 'Geteilt',
    download: 'Heruntergeladen',
    view: 'Angesehen',
    edit: 'Bearbeitet',
    revoke: 'Widerrufen',
    extend: 'Verlängert',
    email_opened: 'Email geöffnet'
  };

  const statusIcons = {
    success: CheckCircle2,
    failed: AlertCircle,
    denied: XCircle
  };

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">Aktivitätsverlauf</h3>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {timeline.length > 0 ? (
          timeline.map((event, idx) => {
            const StatusIcon = statusIcons[event.status];
            const Icon = event.icon;

            return (
              <Card key={event.id} className="border-l-2 border-l-purple-400">
                <CardContent className="p-2">
                  <div className="flex items-start gap-2">
                    <div className="flex-shrink-0 mt-0.5">
                      <Icon className={`h-3 w-3 ${event.color}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium flex items-center gap-1 flex-wrap">
                        {actionLabels[event.action] || event.action}
                        {StatusIcon && (
                          <StatusIcon
                            className={`h-3 w-3 ${
                              event.status === 'success'
                                ? 'text-green-600'
                                : event.status === 'denied'
                                ? 'text-red-600'
                                : 'text-yellow-600'
                            }`}
                          />
                        )}
                      </p>

                      <p className="text-xs text-gray-600 mt-0.5">
                        {event.user_email || event.shared_email}
                      </p>

                      <div className="flex gap-1 flex-wrap mt-1">
                        <Badge variant="outline" className="text-xs">
                          {event.resource_type}
                        </Badge>
                        {event.device_type && (
                          <Badge variant="secondary" className="text-xs">
                            {event.device_type}
                          </Badge>
                        )}
                        {event.location && (
                          <Badge variant="outline" className="text-xs">
                            {event.location}
                          </Badge>
                        )}
                      </div>

                      <p className="text-xs text-gray-500 mt-1">
                        {format(new Date(event.access_timestamp), 'd. MMM yyyy HH:mm:ss', {
                          locale: de
                        })}
                      </p>
                    </div>

                    {event.failure_reason && (
                      <Badge variant="destructive" className="text-xs flex-shrink-0">
                        {event.failure_reason}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <div className="text-center py-6 text-gray-500 text-xs">
            Keine Aktivitäten vorhanden
          </div>
        )}
      </div>
    </div>
  );
}
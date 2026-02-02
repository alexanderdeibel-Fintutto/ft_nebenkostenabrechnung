import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Bell, Trash2, CheckCircle2, AlertCircle, Download, Share2, Clock } from 'lucide-react';

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadNotifications = async () => {
    try {
      const user = await base44.auth.me();
      if (!user) return;

      const notifs = await base44.entities.SystemNotification.filter({
        recipient_email: user.email
      }, '-created_date', 50);

      setNotifications(notifs || []);
      setUnreadCount(notifs?.filter(n => !n.is_read).length || 0);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await base44.entities.SystemNotification.update(id, {
        is_read: true,
        read_at: new Date().toISOString()
      });
      await loadNotifications();
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await base44.entities.SystemNotification.delete(id);
      await loadNotifications();
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const getIcon = (type) => {
    const icons = {
      share_created: <Share2 className="h-4 w-4" />,
      share_revoked: <AlertCircle className="h-4 w-4 text-red-600" />,
      document_downloaded: <Download className="h-4 w-4" />,
      document_accessed: <CheckCircle2 className="h-4 w-4" />,
      share_expired: <Clock className="h-4 w-4 text-orange-600" />,
      permission_changed: <AlertCircle className="h-4 w-4" />
    };
    return icons[type] || <Bell className="h-4 w-4" />;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'bg-red-50 border-red-200',
      normal: 'bg-blue-50 border-blue-200',
      low: 'bg-gray-50 border-gray-200'
    };
    return colors[priority] || colors.normal;
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4" />
          <h3 className="font-medium text-sm">Benachrichtigungen</h3>
          {unreadCount > 0 && (
            <Badge className="bg-red-600 text-white text-xs">{unreadCount}</Badge>
          )}
        </div>
        {notifications.length > 0 && (
          <Button
            onClick={() => {
              notifications.forEach(n => markAsRead(n.id));
            }}
            variant="ghost"
            size="sm"
            className="text-xs h-6"
          >
            Alle gelesen
          </Button>
        )}
      </div>

      {/* Notifications List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {loading ? (
          <div className="text-center py-4 text-xs text-gray-600">
            Lade Benachrichtigungen...
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-4 text-xs text-gray-600">
            Keine Benachrichtigungen vorhanden
          </div>
        ) : (
          notifications.map((notif) => (
            <Card key={notif.id} className={`border ${getPriorityColor(notif.priority)} ${notif.is_read ? 'opacity-75' : ''}`}>
              <CardContent className="p-2">
                <div className="flex gap-2">
                  {/* Icon */}
                  <div className="flex-shrink-0 pt-0.5">
                    {getIcon(notif.notification_type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <div className="flex-1">
                        <p className="text-xs font-semibold">{notif.title}</p>
                        <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{notif.message}</p>
                      </div>

                      {!notif.is_read && (
                        <div className="h-2 w-2 rounded-full bg-blue-600 flex-shrink-0 mt-1" />
                      )}
                    </div>

                    {/* Meta */}
                    <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                      <span>{new Date(notif.created_date).toLocaleString('de-DE')}</span>
                      {notif.actor_name && (
                        <>
                          <span>•</span>
                          <span>Von {notif.actor_name}</span>
                        </>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-1 mt-2">
                      {!notif.is_read && (
                        <Button
                          onClick={() => markAsRead(notif.id)}
                          variant="ghost"
                          size="sm"
                          className="text-xs h-6 px-2"
                        >
                          ✓ Gelesen
                        </Button>
                      )}
                      {notif.action_url && (
                        <a href={notif.action_url}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs h-6 px-2"
                          >
                            Öffnen
                          </Button>
                        </a>
                      )}
                      <Button
                        onClick={() => deleteNotification(notif.id)}
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                      >
                        <Trash2 className="h-3 w-3 text-gray-400" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
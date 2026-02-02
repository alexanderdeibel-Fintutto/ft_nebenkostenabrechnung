import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import {
  Bell, CheckCircle, AlertCircle, Share2, MessageSquare, User,
  Loader, Trash2, Archive, Clock, Zap, Settings
} from 'lucide-react';

const notificationIcons = {
  document_shared: Share2,
  document_updated: AlertCircle,
  collaboration_joined: User,
  approval_requested: CheckCircle,
  approval_completed: CheckCircle,
  comment_mentioned: MessageSquare,
  version_created: Zap,
  health_alert: AlertCircle,
  task_assigned: CheckCircle,
  access_revoked: AlertCircle
};

const priorityColors = {
  low: 'text-gray-700 bg-gray-100',
  normal: 'text-blue-700 bg-blue-100',
  high: 'text-orange-700 bg-orange-100',
  urgent: 'text-red-700 bg-red-100'
};

export default function DocumentNotificationCenter() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('unread');
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState(null);

  useEffect(() => {
    loadNotifications();
    loadPreferences();
    
    // Subscribe to real-time updates
    const unsubscribe = base44.entities.DocumentNotification.subscribe((event) => {
      if (event.type === 'create') {
        setNotifications(prev => [event.data, ...prev]);
      } else if (event.type === 'update') {
        setNotifications(prev =>
          prev.map(n => n.id === event.id ? event.data : n)
        );
      }
    });

    return unsubscribe;
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const user = await base44.auth.me();
      const data = await base44.entities.DocumentNotification.filter({
        recipient_email: user.email,
        archived: false
      }, '-created_at', 50);
      setNotifications(data || []);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPreferences = async () => {
    try {
      const user = await base44.auth.me();
      const prefs = await base44.entities.NotificationPreference.filter({
        user_email: user.email
      });
      setPreferences(prefs?.[0]);
    } catch (error) {
      console.error('Failed to load preferences:', error);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await base44.entities.DocumentNotification.update(notificationId, {
        is_read: true,
        read_at: new Date().toISOString()
      });
      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
      );
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleArchive = async (notificationId) => {
    try {
      await base44.entities.DocumentNotification.update(notificationId, {
        archived: true
      });
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    } catch (error) {
      console.error('Failed to archive notification:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id);
    
    for (const id of unreadIds) {
      await base44.entities.DocumentNotification.update(id, {
        is_read: true,
        read_at: new Date().toISOString()
      });
    }
    
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const getFilteredNotifications = () => {
    if (filter === 'unread') return notifications.filter(n => !n.is_read);
    if (filter === 'high') return notifications.filter(n => ['high', 'urgent'].includes(n.priority));
    return notifications;
  };

  const filteredNotifications = getFilteredNotifications();
  const unreadCount = notifications.filter(n => !n.is_read).length;

  if (loading) {
    return (
      <div className="flex justify-center items-center p-6">
        <Loader className="h-5 w-5 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <Bell className="h-4 w-4" />
          Benachrichtigungen
          {unreadCount > 0 && (
            <Badge className="bg-red-600 text-white text-xs">{unreadCount}</Badge>
          )}
        </h3>
        <Button
          onClick={() => setShowSettings(!showSettings)}
          variant="ghost"
          size="icon"
          className="h-6 w-6"
        >
          <Settings className="h-4 w-4" />
        </Button>
      </div>

      {/* Settings */}
      {showSettings && (
        <Card className="border-indigo-300 bg-indigo-50">
          <CardContent className="p-3 space-y-2 text-xs">
            <p className="font-semibold">⚙️ Einstellungen</p>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                defaultChecked={preferences?.channels?.email}
                className="w-3 h-3"
              />
              Email-Benachrichtigungen
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                defaultChecked={preferences?.digest_enabled}
                className="w-3 h-3"
              />
              Digest aktivieren
            </label>
          </CardContent>
        </Card>
      )}

      {/* Filter Buttons */}
      <div className="flex gap-2">
        <Button
          onClick={() => setFilter('all')}
          variant={filter === 'all' ? 'default' : 'outline'}
          className="text-xs h-7"
        >
          Alle
        </Button>
        <Button
          onClick={() => setFilter('unread')}
          variant={filter === 'unread' ? 'default' : 'outline'}
          className="text-xs h-7"
        >
          Ungelesen ({unreadCount})
        </Button>
        <Button
          onClick={() => setFilter('high')}
          variant={filter === 'high' ? 'default' : 'outline'}
          className="text-xs h-7"
        >
          Wichtig
        </Button>
        {unreadCount > 0 && (
          <Button
            onClick={handleMarkAllAsRead}
            variant="outline"
            className="text-xs h-7 ml-auto"
          >
            Alle als gelesen
          </Button>
        )}
      </div>

      {/* Notifications List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredNotifications.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-center text-sm text-gray-600">
              {filter === 'unread' ? '✓ Keine neuen Benachrichtigungen' : 'Keine Benachrichtigungen'}
            </CardContent>
          </Card>
        ) : (
          filteredNotifications.map((notification) => {
            const IconComponent = notificationIcons[notification.notification_type] || Bell;

            return (
              <Card
                key={notification.id}
                className={`cursor-pointer transition-all ${
                  !notification.is_read
                    ? 'border-purple-300 bg-purple-50'
                    : 'bg-white hover:bg-gray-50'
                }`}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-full ${
                        !notification.is_read
                          ? 'bg-purple-200'
                          : 'bg-gray-200'
                      }`}
                    >
                      <IconComponent className="h-4 w-4" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className={`text-xs font-semibold ${
                            !notification.is_read ? 'text-gray-900' : 'text-gray-700'
                          }`}>
                            {notification.title}
                          </p>
                          <p className="text-xs text-gray-600 mt-0.5">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Von: <span className="font-semibold">{notification.actor_name}</span>
                          </p>
                        </div>

                        <Badge className={`text-xs flex-shrink-0 ${
                          priorityColors[notification.priority]
                        }`}>
                          {notification.priority}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                        <Clock className="h-3 w-3" />
                        <span>
                          {new Date(notification.created_at).toLocaleDateString('de-DE', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-1 flex-shrink-0">
                      {!notification.is_read && (
                        <Button
                          onClick={() => handleMarkAsRead(notification.id)}
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                        >
                          <CheckCircle className="h-4 w-4 text-gray-400" />
                        </Button>
                      )}
                      <Button
                        onClick={() => handleArchive(notification.id)}
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                      >
                        <Archive className="h-4 w-4 text-gray-400" />
                      </Button>
                    </div>
                  </div>

                  {notification.action_url && (
                    <Button
                      onClick={() => window.location.href = notification.action_url}
                      className="w-full mt-2 text-xs h-6"
                      variant="outline"
                    >
                      Zu Dokument
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
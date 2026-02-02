import React, { useState, useEffect } from 'react';
import { 
  getUnreadNotifications, 
  markNotificationRead, 
  markAllNotificationsRead,
  subscribeToNotifications,
  getCurrentUser
} from '../services/messaging';
import { Bell, Check, MessageSquare, FileText, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function NotificationBellCrossApp() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
    setupRealtimeSubscription();
  }, []);

  async function loadNotifications() {
    setLoading(true);
    const data = await getUnreadNotifications();
    setNotifications(data);
    setUnreadCount(data.length);
    setLoading(false);
  }

  async function setupRealtimeSubscription() {
    const user = await getCurrentUser();
    if (!user) return;

    subscribeToNotifications(user.id, (newNotification) => {
      setNotifications(prev => [newNotification, ...prev]);
      setUnreadCount(prev => prev + 1);
    });
  }

  async function handleMarkRead(notificationId) {
    await markNotificationRead(notificationId);
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    setUnreadCount(prev => Math.max(0, prev - 1));
  }

  async function handleMarkAllRead() {
    await markAllNotificationsRead();
    setNotifications([]);
    setUnreadCount(0);
  }

  const notificationIcons = {
    message: MessageSquare,
    task_created: AlertCircle,
    task_updated: Check,
    document_shared: FileText
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-600"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto">
        <div className="p-3 border-b flex items-center justify-between">
          <h3 className="font-semibold">Benachrichtigungen</h3>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllRead}
              className="text-xs"
            >
              Alle lesen
            </Button>
          )}
        </div>

        {loading ? (
          <div className="p-4 text-center text-sm text-gray-500">Laden...</div>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center">
            <Bell className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p className="text-sm text-gray-500">Keine neuen Benachrichtigungen</p>
          </div>
        ) : (
          notifications.map(notification => {
            const Icon = notificationIcons[notification.notification_type] || Bell;
            
            return (
              <DropdownMenuItem
                key={notification.id}
                onClick={() => handleMarkRead(notification.id)}
                className="p-3 cursor-pointer hover:bg-gray-50"
              >
                <div className="flex gap-3">
                  <div className="p-2 bg-purple-50 rounded-lg flex-shrink-0">
                    <Icon className="w-4 h-4 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">
                      {notification.title}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      {notification.message}
                    </p>
                    <span className="text-xs text-gray-500 mt-1 inline-block">
                      {formatTime(notification.created_at)}
                    </span>
                  </div>
                </div>
              </DropdownMenuItem>
            );
          })
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMinutes = Math.floor((now - date) / (1000 * 60));

  if (diffMinutes < 1) return 'Jetzt';
  if (diffMinutes < 60) return `vor ${diffMinutes} Min.`;
  if (diffMinutes < 1440) return `vor ${Math.floor(diffMinutes / 60)} Std.`;
  return date.toLocaleDateString('de-DE');
}
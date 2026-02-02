import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Bell, Share2, AlertCircle, Check, X } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';

export default function ShareNotificationCenter({ notifications = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const unread = notifications.filter(n => !n.read).length;
    setUnreadCount(unread);
  }, [notifications]);

  const handleMarkAsRead = (id) => {
    // Update notification read status
  };

  const handleDismiss = (id) => {
    // Remove notification
  };

  return (
    <div className="relative">
      {/* Bell Icon */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 hover:bg-gray-100 rounded-lg transition"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 h-5 w-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Popup */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border z-50">
          {/* Header */}
          <div className="p-3 border-b flex items-center justify-between">
            <h3 className="font-semibold text-sm">Benachrichtigungen</h3>
            {unreadCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                {unreadCount} neu
              </Badge>
            )}
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.slice(0, 10).map(notification => (
                <div
                  key={notification.id}
                  className={`p-3 border-b hover:bg-gray-50 transition ${
                    !notification.read ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex gap-2">
                    {notification.type === 'share' && (
                      <Share2 className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                    )}
                    {notification.type === 'expiry' && (
                      <AlertCircle className="h-4 w-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                    )}
                    {notification.type === 'access' && (
                      <Check className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    )}

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium">{notification.title}</p>
                      <p className="text-xs text-gray-600 mt-0.5">{notification.message}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {format(new Date(notification.timestamp), 'HH:mm', {
                          locale: de
                        })}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDismiss(notification.id)}
                      className="flex-shrink-0 text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500 text-xs">
                Keine Benachrichtigungen
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-2 border-t text-center">
              <Button variant="ghost" size="sm" className="text-xs">
                Alle anzeigen
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Hook for sending toast notifications on share events
 */
export function useShareNotifications() {
  return {
    notifyShareCreated: (email, docName) => {
      toast.success(`Dokument mit ${email} geteilt`, {
        description: docName,
        duration: 3000
      });
    },
    notifyShareRevoked: (email) => {
      toast.info(`Freigabe widerrufen`, {
        description: email,
        duration: 3000
      });
    },
    notifyShareExpired: (docName) => {
      toast.warning(`Zugriff abgelaufen`, {
        description: docName,
        duration: 3000
      });
    },
    notifyAccessAttempt: (email, success) => {
      if (success) {
        toast.success(`${email} hat zugegriffen`, { duration: 2000 });
      } else {
        toast.error(`Zugriff verweigert: ${email}`, { duration: 2000 });
      }
    },
    notifyBatchOperation: (count, action) => {
      toast.success(`${count} Freigaben ${action}`, { duration: 3000 });
    }
  };
}
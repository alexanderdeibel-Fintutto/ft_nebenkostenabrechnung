import React, { useState, useEffect } from 'react';
import { getMyConversations, getCurrentUser } from '../services/messaging';
import { MessageSquare, Home, FileText, CheckCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function ConversationList({ onSelect, selectedId }) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadConversations();
  }, [filter]);

  async function loadConversations() {
    setLoading(true);
    try {
      const user = await getCurrentUser();
      if (!user) {
        setConversations([]);
        setLoading(false);
        return;
      }
      
      const data = await getMyConversations({
        type: filter === 'all' ? null : filter
      });
      setConversations(data || []);
    } catch (error) {
      console.error('Error loading conversations:', error);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  }

  const typeIcons = {
    direct: MessageSquare,
    task: CheckCircle,
    building: Home,
    document: FileText
  };

  return (
    <div className="flex flex-col h-full bg-white border-r">
      {/* Header */}
      <div className="p-4 border-b bg-gradient-to-r from-purple-50 to-pink-50">
        <h2 className="font-semibold text-lg mb-3">Unterhaltungen</h2>
        <div className="flex gap-2 flex-wrap">
          {['all', 'direct', 'task', 'building'].map(type => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-3 py-1 rounded-full text-sm transition-colors ${
                filter === type
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {type === 'all' ? 'Alle' : type}
            </button>
          ))}
        </div>
      </div>

      {/* Conversations */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-center text-gray-500">Laden...</div>
        ) : conversations.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            <MessageSquare className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>Keine Unterhaltungen</p>
          </div>
        ) : (
          conversations.map(conv => {
            const Icon = typeIcons[conv.conversation_type] || MessageSquare;
            const isSelected = conv.id === selectedId;

            return (
              <div
                key={conv.id}
                onClick={() => onSelect(conv)}
                className={`p-4 border-b cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-purple-50 border-l-4 border-l-purple-600'
                    : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    isSelected ? 'bg-purple-100' : 'bg-gray-100'
                  }`}>
                    <Icon className={`w-5 h-5 ${
                      isSelected ? 'text-purple-600' : 'text-gray-600'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-medium truncate">
                        {conv.title || 'Unterhaltung'}
                      </h3>
                      {conv.unread_count > 0 && (
                        <Badge className="bg-purple-600">
                          {conv.unread_count}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 truncate mt-1">
                      {conv.last_message_content || 'Keine Nachrichten'}
                    </p>
                    <span className="text-xs text-gray-500 mt-1 inline-block">
                      {conv.last_message_at && formatTime(conv.last_message_at)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays === 1) {
    return 'Gestern';
  } else if (diffDays < 7) {
    return date.toLocaleDateString('de-DE', { weekday: 'short' });
  } else {
    return date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
  }
}
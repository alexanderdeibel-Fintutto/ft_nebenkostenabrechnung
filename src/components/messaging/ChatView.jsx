import React, { useState, useEffect, useRef } from 'react';
import { 
  getMessages, 
  sendMessage, 
  sendImageMessage,
  subscribeToConversation,
  getCurrentUser
} from '../services/messaging';
import { Send, Image, Paperclip, Check, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ChatView({ conversationId, conversation }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  
  useEffect(() => {
    initUser();
  }, []);
  
  useEffect(() => {
    if (!conversationId) return;
    
    loadMessages();
    
    const subscription = subscribeToConversation(conversationId, (newMessage) => {
      setMessages(prev => [...prev, newMessage]);
      scrollToBottom();
    });
    
    return () => {
      subscription.unsubscribe();
    };
  }, [conversationId]);
  
  async function initUser() {
    const user = await getCurrentUser();
    setCurrentUserId(user?.id);
  }
  
  async function loadMessages() {
    setLoading(true);
    const data = await getMessages(conversationId);
    setMessages(data);
    setLoading(false);
    setTimeout(scrollToBottom, 100);
  }
  
  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }
  
  async function handleSend() {
    if (!input.trim() || sending) return;
    
    setSending(true);
    const result = await sendMessage(conversationId, input);
    setSending(false);
    
    if (result.success) {
      setInput('');
    }
  }
  
  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setSending(true);
    await sendImageMessage(conversationId, file);
    setSending(false);
  }
  
  if (!conversationId) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        Wählen Sie eine Unterhaltung
      </div>
    );
  }
  
  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-4 border-b bg-gradient-to-r from-purple-50 to-pink-50">
        <h3 className="font-semibold text-lg">{conversation?.title || 'Chat'}</h3>
        {conversation?.task_status && (
          <span className="text-sm text-gray-600">
            Status: {conversation.task_status}
          </span>
        )}
      </div>
      
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {loading ? (
          <div className="text-center text-gray-500">Laden...</div>
        ) : messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p>Noch keine Nachrichten</p>
            <p className="text-sm mt-2">Schreiben Sie die erste Nachricht</p>
          </div>
        ) : (
          messages.map(msg => (
            <MessageBubble 
              key={msg.id} 
              message={msg} 
              isMine={msg.sender_id === currentUserId}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      
      {/* Input */}
      <div className="p-4 border-t bg-white">
        <div className="flex gap-2">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleImageUpload}
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            variant="ghost"
            size="icon"
            disabled={sending}
          >
            <Image className="w-5 h-5" />
          </Button>
          <Input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Nachricht schreiben..."
            disabled={sending}
            className="flex-1"
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || sending}
            size="icon"
            className="bg-purple-600 hover:bg-purple-700"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message, isMine }) {
  const isSystem = message.content_type === 'system' || message.content_type === 'status';
  
  if (isSystem) {
    return (
      <div className="text-center">
        <span className="text-sm text-gray-500 bg-gray-200 px-3 py-1 rounded-full inline-block">
          {message.content}
        </span>
      </div>
    );
  }
  
  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[70%] ${isMine ? 'bg-purple-600 text-white' : 'bg-white border border-gray-200'} rounded-2xl p-3 shadow-sm`}>
        {!isMine && (
          <div className="text-xs font-semibold mb-1 text-gray-700">
            {message.sender_name}
            <span className="font-normal text-gray-500 ml-1">
              ({message.sender_type})
            </span>
          </div>
        )}
        
        {message.content_type === 'image' && message.message_attachments?.[0] && (
          <img 
            src={message.message_attachments[0].file_url}
            alt="Bild"
            className="rounded-lg mb-2 max-w-full"
          />
        )}
        
        <p className="whitespace-pre-wrap">{message.content}</p>
        
        <div className={`text-xs mt-1 flex items-center gap-1 ${isMine ? 'text-purple-200 justify-end' : 'text-gray-500'}`}>
          <span>
            {new Date(message.created_at).toLocaleTimeString('de-DE', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
          {isMine && <CheckCheck className="w-3 h-3" />}
        </div>
      </div>
    </div>
  );
}
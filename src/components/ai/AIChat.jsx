import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useAIContext, getPersonaForUserType } from '../hooks/useAIContext';
import { Send, AlertCircle, Sparkles, Euro } from 'lucide-react';
import { toast } from 'sonner';
import AIRateLimitWidget from './AIRateLimitWidget';

export default function AIChat({ conversationType = 'general' }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [persona, setPersona] = useState(null);
  const [userTier, setUserTier] = useState('free');
  const [conversationId, setConversationId] = useState(null);
  const messagesEndRef = useRef(null);

  const { context, personas, systemPrompts, loading: contextLoading } = useAIContext();

  // Load user data and conversation
  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (user) {
      loadConversation();
    }
  }, [user, conversationType]);

  // Set persona when user and personas are loaded
  useEffect(() => {
    if (user && personas.length > 0) {
      const userPersona = getPersonaForUserType(user.role || 'landlord', userTier, personas);
      setPersona(userPersona);
    }
  }, [user, personas, userTier]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      console.error('User load error:', error);
    }
  };

  const loadConversation = async () => {
    try {
      const conversations = await base44.entities.AIConversation.filter({
        user_email: user.email,
        conversation_type: conversationType,
        is_archived: false
      }, '-last_activity', 1);

      if (conversations && conversations.length > 0) {
        const conv = conversations[0];
        setConversationId(conv.id);
        setMessages(conv.messages || []);
      } else {
        // Create new conversation
        const newConv = await base44.entities.AIConversation.create({
          user_email: user.email,
          conversation_type: conversationType,
          messages: [],
          total_messages: 0,
          total_cost_eur: 0,
          last_activity: new Date().toISOString()
        });
        setConversationId(newConv.id);
      }
    } catch (error) {
      console.error('Conversation load error:', error);
    }
  };

  const saveMessage = async (newMessages, cost = 0) => {
    if (!conversationId) return;

    try {
      await base44.entities.AIConversation.update(conversationId, {
        messages: newMessages,
        total_messages: newMessages.length,
        total_cost_eur: newMessages.reduce((sum, m) => sum + (m.cost || 0), 0),
        last_activity: new Date().toISOString()
      });
    } catch (error) {
      console.error('Save message error:', error);
    }
  };

  const checkCrossSell = async (userMessage) => {
    try {
      const response = await base44.functions.invoke('checkCrossSell', {
        userMessage
      });

      return response.data?.recommendation || null;
    } catch (error) {
      console.error('Cross-sell check error:', error);
      return null;
    }
  };

  const callKI = async (userMessage) => {
    try {
      const response = await base44.functions.invoke('aiCoreService', {
        action: 'chat',
        prompt: userMessage,
        userId: user?.email || 'anonymous',
        featureKey: 'chat',
        conversationId: conversationType,
      });

      if (response.data?.success) {
        return {
          content: response.data.content,
          usage: response.data.usage,
          model: response.data.model
        };
      } else {
        throw new Error(response.data?.error || 'AI request failed');
      }
    } catch (error) {
      console.error('KI call error:', error);
      throw error;
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');

    // Add user message to chat
    const userMsg = {
      id: Date.now(),
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);

    setLoading(true);

    try {
      // 1. Check for cross-sell opportunity
      const crossSellRec = await checkCrossSell(userMessage);

      // 2. Get KI response with conversation context
      const kiResult = await callKI(userMessage);

      // 3. Combine response with cross-sell if applicable
      let fullResponse = kiResult.content || kiResult;
      if (crossSellRec) {
        fullResponse += `\n\n💡 **Tipp:** ${crossSellRec.message}`;
      }

      // Add KI message to chat
      const assistantMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: fullResponse,
        recommendation: crossSellRec,
        usage: kiResult.usage,
        cost: kiResult.usage?.cost_eur,
        timestamp: new Date().toISOString()
      };
      
      const finalMessages = [...updatedMessages, assistantMsg];
      setMessages(finalMessages);
      
      // Save conversation
      await saveMessage(finalMessages, assistantMsg.cost);
    } catch (error) {
      toast.error('Fehler bei KI-Antwort');
      const errorMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'Entschuldigung, es gab einen Fehler. Bitte versuchen Sie es später erneut.',
        isError: true,
        timestamp: new Date().toISOString()
      };
      const finalMessages = [...updatedMessages, errorMsg];
      setMessages(finalMessages);
      await saveMessage(finalMessages);
    } finally {
      setLoading(false);
    }
  };

  if (contextLoading || !persona) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Sparkles className="w-8 h-8 text-purple-600 mx-auto mb-2 animate-spin" />
          <p>KI wird geladen...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-50 to-purple-50">
      {/* Header */}
      <div className="bg-white border-b p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            <h2 className="font-semibold text-lg">FinTuttO KI-Assistent</h2>
          </div>
          <AIRateLimitWidget userId={user?.email} />
        </div>
        <p className="text-sm text-gray-600 mt-1">
          {persona?.description || 'Ihr persönlicher KI-Assistent'}
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center max-w-md">
              <Sparkles className="w-12 h-12 text-purple-200 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Willkommen beim KI-Assistenten</h3>
              <p className="text-gray-600 mb-4">
                Fragen Sie mich zu Nebenkostenabrechnungen, Mietrecht und verwandten Themen.
              </p>
              <div className="space-y-2 text-sm">
                <p className="text-gray-500">Beispiel-Fragen:</p>
                <ul className="text-left text-gray-600 space-y-1">
                  <li>• Wie erstelle ich eine Nebenkostenabrechnung?</li>
                  <li>• Was gehört in die Betriebskostenabrechnung?</li>
                  <li>• Welche Deadlines sind zu beachten?</li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          messages.map(msg => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-md px-4 py-2 rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-purple-600 text-white rounded-br-none'
                    : msg.isError
                    ? 'bg-red-50 border border-red-200 rounded-bl-none'
                    : 'bg-white border border-gray-200 rounded-bl-none shadow-sm'
                }`}
              >
                {msg.isError && (
                  <div className="flex items-start gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  </div>
                )}
                <p className={msg.isError ? 'text-red-700' : ''}>
                  {msg.content}
                </p>
                {msg.cost && msg.role === 'assistant' && (
                  <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                    <Euro className="w-3 h-3" />
                    <span>€{msg.cost.toFixed(4)}</span>
                    {msg.usage?.savings_eur > 0 && (
                      <span className="text-green-600">
                        (€{msg.usage.savings_eur.toFixed(4)} gespart)
                      </span>
                    )}
                  </div>
                )}
                {msg.recommendation && (
                  <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-sm text-blue-800">
                    💡 {msg.recommendation.appName}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="border-t bg-white p-4">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Fragen Sie den KI-Assistenten..."
            disabled={loading}
            className="flex-1"
          />
          <Button
            type="submit"
            disabled={loading || !input.trim()}
            className="gap-2"
          >
            <Send className="w-4 h-4" />
            {loading ? 'Lädt...' : 'Senden'}
          </Button>
        </div>
      </form>
    </div>
  );
}
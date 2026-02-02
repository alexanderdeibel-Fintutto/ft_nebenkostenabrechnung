import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, ThumbsUp, Bug, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

const FEEDBACK_TYPES = [
  { id: 'praise', label: 'Lob', icon: ThumbsUp, color: 'text-green-600', bg: 'bg-green-50' },
  { id: 'bug', label: 'Bug', icon: Bug, color: 'text-red-600', bg: 'bg-red-50' },
  { id: 'idea', label: 'Idee', icon: Lightbulb, color: 'text-yellow-600', bg: 'bg-yellow-50' }
];

export default function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!message.trim() || !type) {
      toast.error('Bitte wähle einen Typ und schreibe eine Nachricht');
      return;
    }

    setLoading(true);
    try {
      const user = await base44.auth.me();
      
      // Create notification for admin
      await base44.entities.UserNotification.create({
        type: 'feedback',
        title: `Feedback: ${FEEDBACK_TYPES.find(t => t.id === type)?.label}`,
        message: message,
        data: {
          feedback_type: type,
          user_email: user.email,
          page: window.location.pathname,
          timestamp: new Date().toISOString()
        },
        priority: type === 'bug' ? 'high' : 'medium'
      });

      toast.success('Vielen Dank für dein Feedback! 🎉');
      setMessage('');
      setType(null);
      setOpen(false);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Fehler beim Senden des Feedbacks');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(true)}
        className="fixed bottom-24 right-6 w-14 h-14 bg-purple-600 hover:bg-purple-700 text-white rounded-full shadow-lg flex items-center justify-center z-40"
      >
        <MessageCircle className="w-6 h-6" />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-24 right-6 w-96 glass rounded-xl shadow-2xl z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                <h3 className="font-semibold">Feedback geben</h3>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="hover:bg-white/20 rounded p-1 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Was möchtest du uns mitteilen?
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {FEEDBACK_TYPES.map(feedbackType => {
                    const Icon = feedbackType.icon;
                    return (
                      <button
                        key={feedbackType.id}
                        onClick={() => setType(feedbackType.id)}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          type === feedbackType.id
                            ? `${feedbackType.bg} border-current ${feedbackType.color}`
                            : 'bg-white border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <Icon className={`w-6 h-6 mx-auto mb-1 ${
                          type === feedbackType.id ? feedbackType.color : 'text-gray-400'
                        }`} />
                        <div className="text-xs font-medium text-gray-700">
                          {feedbackType.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Deine Nachricht
                </label>
                <Textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Erzähl uns mehr..."
                  rows={4}
                  className="w-full"
                />
              </div>

              <Button
                onClick={handleSubmit}
                disabled={loading || !type || !message.trim()}
                className="w-full bg-purple-600 hover:bg-purple-700 flex items-center justify-center gap-2"
              >
                {loading ? 'Wird gesendet...' : (
                  <>
                    Absenden <Send className="w-4 h-4" />
                  </>
                )}
              </Button>

              <p className="text-xs text-gray-500 text-center">
                Dein Feedback hilft uns, FinTuttO zu verbessern
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
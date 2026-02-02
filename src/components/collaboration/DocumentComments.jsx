import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageCircle, Send, AtSign } from 'lucide-react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function DocumentComments({ documentId, onCommentAdded }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [mentions, setMentions] = useState([]);
  const [showMentions, setShowMentions] = useState(false);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      await base44.asServiceRole.entities.DocumentComment.create({
        document_id: documentId,
        content: newComment,
        mentions: mentions
      });

      toast.success('Kommentar hinzugefügt');
      setNewComment('');
      setMentions([]);
      onCommentAdded?.();
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    }
  };

  const handleMention = (user) => {
    setNewComment(prev => prev + `@${user.name} `);
    setMentions([...mentions, user.id]);
    setShowMentions(false);
  };

  return (
    <div className="space-y-4">
      <h3 className="font-semibold flex items-center gap-2">
        <MessageCircle className="w-5 h-5" />
        Kommentare
      </h3>

      {/* Existing Comments */}
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {comments.map(comment => (
          <motion.div
            key={comment.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
          >
            <div className="flex justify-between items-start">
              <div className="font-medium text-sm">{comment.author}</div>
              <span className="text-xs text-gray-500">{comment.created_at}</span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{comment.content}</p>
          </motion.div>
        ))}
      </div>

      {/* New Comment */}
      <div className="space-y-2">
        <div className="relative">
          <Textarea
            placeholder="Kommentar eingeben... Nutzen Sie @ für Erwähnungen"
            value={newComment}
            onChange={(e) => {
              setNewComment(e.target.value);
              setShowMentions(e.target.value.endsWith('@'));
            }}
            rows={3}
          />
          {showMentions && (
            <div className="absolute top-10 left-0 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded shadow-lg z-10 max-h-40 overflow-y-auto">
              {/* Placeholder für User Liste */}
              <button
                onClick={() => handleMention({ id: 1, name: 'Admin' })}
                className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm flex items-center gap-2"
              >
                <AtSign className="w-3 h-3" />
                Admin
              </button>
            </div>
          )}
        </div>
        <Button onClick={handleAddComment} className="w-full bg-purple-600 hover:bg-purple-700">
          <Send className="w-4 h-4 mr-2" />
          Kommentieren
        </Button>
      </div>
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageCircle, Send, Loader } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

export default function CommentsSection({ calculationId, user }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [expandedReplies, setExpandedReplies] = useState({});

  useEffect(() => {
    loadComments();
    const interval = setInterval(loadComments, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, [calculationId]);

  const loadComments = async () => {
    try {
      const response = await base44.functions.invoke('getScenarioComments', {
        calculationId,
        limit: 100
      });

      if (response.data.success) {
        setComments(response.data.comments);
      }
    } catch (err) {
      console.error('Load comments error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setSubmitting(true);
      const response = await base44.functions.invoke('addScenarioComment', {
        calculationId,
        content: newComment
      });

      if (response.data.success) {
        setNewComment('');
        loadComments();
        toast.success('💬 Kommentar hinzugefügt');
      }
    } catch (err) {
      console.error('Add comment error:', err);
      toast.error('Fehler beim Hinzufügen des Kommentars');
    } finally {
      setSubmitting(false);
    }
  };

  const topLevelComments = comments.filter(c => !c.parentCommentId);
  const replies = (parentId) => comments.filter(c => c.parentCommentId === parentId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <MessageCircle className="w-6 h-6 text-indigo-600" />
        <h2 className="text-2xl font-bold text-gray-900">Diskussionen</h2>
        <span className="ml-auto px-3 py-1 bg-indigo-100 text-indigo-800 text-sm font-medium rounded-full">
          {comments.length} Kommentare
        </span>
      </div>

      {/* Comment Input */}
      <form onSubmit={handleAddComment} className="space-y-3">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Schreibe einen Kommentar oder eine Frage..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 min-h-[100px] resize-none"
        />
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={submitting || !newComment.trim()}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
          >
            {submitting ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Wird gesendet...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Kommentar senden
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Comments List */}
      {loading ? (
        <div className="text-center py-8 text-gray-600">⏳ Lade Kommentare...</div>
      ) : topLevelComments.length === 0 ? (
        <Card className="glass">
          <CardContent className="p-8 text-center">
            <div className="text-4xl mb-3">💭</div>
            <p className="text-gray-600">Noch keine Kommentare. Sei der erste!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {topLevelComments.map((comment, idx) => {
            const commentReplies = replies(comment.id);
            const showReplies = expandedReplies[comment.id];

            return (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="glass hover:shadow-lg transition-all">
                  <CardContent className="p-4">
                    {/* Main Comment */}
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <p className="font-semibold text-gray-900">{comment.authorName}</p>
                          <p className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(comment.createdDate), {
                              addSuffix: true,
                              locale: de
                            })}
                          </p>
                        </div>
                        {user?.email === comment.authorEmail && (
                          <span className="px-2 py-1 bg-indigo-100 text-indigo-800 text-xs font-medium rounded">
                            Du
                          </span>
                        )}
                      </div>
                      <p className="text-gray-700 leading-relaxed">{comment.content}</p>
                    </div>

                    {/* Replies */}
                    {commentReplies.length > 0 && (
                      <div className="mt-4 ml-4 border-l-2 border-gray-200 pl-4 space-y-3">
                        {showReplies ? (
                          <>
                            {commentReplies.map((reply) => (
                              <div key={reply.id} className="text-sm">
                                <p className="font-semibold text-gray-900">{reply.authorName}</p>
                                <p className="text-gray-700">{reply.content}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                  {formatDistanceToNow(new Date(reply.createdDate), {
                                    addSuffix: true,
                                    locale: de
                                  })}
                                </p>
                              </div>
                            ))}
                            <button
                              onClick={() => setExpandedReplies({ ...expandedReplies, [comment.id]: false })}
                              className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                            >
                              Antworten ausblenden
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => setExpandedReplies({ ...expandedReplies, [comment.id]: true })}
                            className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                          >
                            ↓ {commentReplies.length} Antwort(en) anzeigen
                          </button>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
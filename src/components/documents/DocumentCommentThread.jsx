import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { MessageSquare, Reply, Trash2, CheckCircle2, Pin, MoreVertical } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

export default function DocumentCommentThread({ documentId, documentName }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
    loadComments();
  }, [documentId]);

  const loadUser = async () => {
    try {
      const u = await base44.auth.me();
      setUser(u);
    } catch (error) {
      console.error('Failed to load user:', error);
    }
  };

  const loadComments = async () => {
    setLoading(true);
    try {
      const data = await base44.entities.DocumentComment.filter({
        document_id: documentId,
        deleted_at: null
      }, '-created_date');
      setComments(data || []);
    } catch (error) {
      console.error('Failed to load comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      const comment = await base44.entities.DocumentComment.create({
        document_id: documentId,
        author_email: user.email,
        author_name: user.full_name,
        content: newComment,
        parent_comment_id: replyingTo,
        is_visible: true
      });

      // Parse mentions and notify
      const mentionRegex = /@([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
      const mentions = newComment.match(mentionRegex)?.map(m => m.slice(1)) || [];

      if (mentions.length > 0) {
        await base44.functions.invoke('mentionUserInComment', {
          commentId: comment.id,
          mentionedEmails: mentions,
          documentId,
          documentName
        });
      }

      setNewComment('');
      setReplyingTo(null);
      await loadComments();
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  const handleResolve = async (commentId) => {
    try {
      await base44.entities.DocumentComment.update(commentId, {
        is_resolved: true,
        resolved_by: user.email,
        resolved_at: new Date().toISOString()
      });
      await loadComments();
    } catch (error) {
      console.error('Failed to resolve comment:', error);
    }
  };

  const handleDelete = async (commentId) => {
    if (!confirm('Kommentar löschen?')) return;

    try {
      await base44.entities.DocumentComment.update(commentId, {
        deleted_at: new Date().toISOString()
      });
      await loadComments();
    } catch (error) {
      console.error('Failed to delete comment:', error);
    }
  };

  const handlePin = async (commentId) => {
    try {
      const comment = comments.find(c => c.id === commentId);
      await base44.entities.DocumentComment.update(commentId, {
        is_pinned: !comment.is_pinned
      });
      await loadComments();
    } catch (error) {
      console.error('Failed to pin comment:', error);
    }
  };

  const getReplies = (parentId) => comments.filter(c => c.parent_comment_id === parentId);
  const mainComments = comments.filter(c => !c.parent_comment_id);

  if (loading) return <p className="text-xs text-gray-600">Lade Kommentare...</p>;

  return (
    <div className="space-y-3">
      {/* Pinned Comments */}
      {comments.filter(c => c.is_pinned).map((comment) => (
        <Card key={comment.id} className="border-l-4 border-l-orange-500 bg-orange-50">
          <CardContent className="p-2">
            <div className="flex gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold">{comment.author_name}</p>
                  <Badge variant="secondary" className="text-xs">Gepinnt</Badge>
                </div>
                <p className="text-xs text-gray-700 mt-1">{comment.content}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {formatDistanceToNow(new Date(comment.created_date), { locale: de, addSuffix: true })}
                </p>
              </div>
              <button
                onClick={() => handlePin(comment.id)}
                className="text-orange-600 hover:bg-orange-100 p-1 rounded"
              >
                <Pin className="h-3 w-3" />
              </button>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Main Comments */}
      <div className="space-y-2">
        {mainComments.map((comment) => {
          const replies = getReplies(comment.id);

          return (
            <div key={comment.id}>
              <Card className={comment.is_resolved ? 'opacity-60 bg-gray-50' : ''}>
                <CardContent className="p-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-semibold">{comment.author_name}</p>
                        {comment.is_resolved && (
                          <Badge className="bg-green-100 text-green-800 text-xs">
                            <CheckCircle2 className="h-2 w-2 mr-0.5" />
                            Gelöst
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-700 mt-1">{comment.content}</p>
                      <div className="flex gap-2 mt-1">
                        <p className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(comment.created_date), { locale: de, addSuffix: true })}
                        </p>
                        {replies.length > 0 && (
                          <Badge variant="outline" className="text-xs">
                            {replies.length} Antwort{replies.length !== 1 ? 'en' : ''}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-1">
                      {!comment.is_resolved && (
                        <button
                          onClick={() => handleResolve(comment.id)}
                          className="text-green-600 hover:bg-green-100 p-1 rounded"
                          title="Markiere als gelöst"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                        </button>
                      )}
                      <button
                        onClick={() => handlePin(comment.id)}
                        className="text-gray-400 hover:text-orange-600 p-1 rounded"
                        title="Pin"
                      >
                        <Pin className="h-3 w-3" />
                      </button>
                      {comment.author_email === user?.email && (
                        <button
                          onClick={() => handleDelete(comment.id)}
                          className="text-red-400 hover:text-red-600 p-1 rounded"
                          title="Löschen"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Reply Button */}
                  {!comment.is_resolved && (
                    <Button
                      onClick={() => setReplyingTo(comment.id)}
                      variant="ghost"
                      size="sm"
                      className="mt-1 text-xs h-6"
                    >
                      <Reply className="h-3 w-3 mr-1" />
                      Antwort
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* Replies */}
              {replies.map((reply) => (
                <div key={reply.id} className="ml-4 mt-1">
                  <Card className="bg-gray-50">
                    <CardContent className="p-2">
                      <div className="flex justify-between gap-2">
                        <div className="flex-1">
                          <p className="text-xs font-semibold">{reply.author_name}</p>
                          <p className="text-xs text-gray-700 mt-0.5">{reply.content}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {formatDistanceToNow(new Date(reply.created_date), { locale: de, addSuffix: true })}
                          </p>
                        </div>
                        {reply.author_email === user?.email && (
                          <button
                            onClick={() => handleDelete(reply.id)}
                            className="text-red-400 hover:text-red-600 p-1 rounded"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Add Comment Form */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-2">
          <p className="text-xs font-semibold mb-1">
            {replyingTo ? 'Antwort hinzufügen' : 'Kommentar hinzufügen'}
          </p>
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Schreibe einen Kommentar... (@email um zu erwähnen)"
            className="w-full p-2 border rounded text-xs resize-none"
            rows={3}
          />
          <div className="flex gap-1 mt-1">
            <Button
              onClick={handleAddComment}
              disabled={!newComment.trim()}
              className="text-xs h-7"
            >
              <MessageSquare className="h-3 w-3 mr-1" />
              Senden
            </Button>
            {replyingTo && (
              <Button
                onClick={() => setReplyingTo(null)}
                variant="outline"
                className="text-xs h-7"
              >
                Abbrechen
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
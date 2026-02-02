import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function DocumentApprovalPanel({ documentId, workflowId, currentUserEmail }) {
  const [approvals, setApprovals] = useState([]);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadApprovals();
  }, [documentId, workflowId]);

  const loadApprovals = async () => {
    try {
      const apps = await base44.entities.DocumentApproval.filter({
        document_id: documentId,
        workflow_id: workflowId
      });
      setApprovals(apps.sort((a, b) => a.order - b.order));
    } catch (error) {
      console.error('Error loading approvals:', error);
    } finally {
      setLoading(false);
    }
  };

  const myApproval = approvals.find(a => a.approver_email === currentUserEmail);
  const canApprove = myApproval && myApproval.status === 'pending';

  const handleApprove = async (approve) => {
    if (!myApproval) {
      toast.error('Keine Berechtigung zu genehmigen');
      return;
    }

    setSubmitting(true);
    try {
      await base44.entities.DocumentApproval.update(myApproval.id, {
        status: approve ? 'approved' : 'rejected',
        comment: comment,
        approved_at: new Date().toISOString()
      });

      // Update document status if all approvals done
      const allApprovals = await base44.entities.DocumentApproval.filter({
        document_id: documentId
      });
      const allApproved = allApprovals.every(a => a.status !== 'pending');
      if (allApproved) {
        const anyRejected = allApprovals.some(a => a.status === 'rejected');
        await base44.entities.PropertyDocument.update(documentId, {
          status: anyRejected ? 'rejected' : 'approved'
        });
      }

      toast.success(approve ? 'Genehmigt' : 'Abgelehnt');
      setComment('');
      loadApprovals();
    } catch (error) {
      console.error('Error updating approval:', error);
      toast.error('Fehler beim Speichern');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-gray-500">Wird geladen...</div>;
  }

  if (approvals.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Genehmigungsprozess</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {approvals.map((approval, idx) => (
          <div key={approval.id} className="flex items-start gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium">{approval.approver_email}</span>
                {approval.status === 'approved' && (
                  <CheckCircle className="w-4 h-4 text-green-600" />
                )}
                {approval.status === 'rejected' && (
                  <XCircle className="w-4 h-4 text-red-600" />
                )}
                {approval.status === 'pending' && (
                  <Clock className="w-4 h-4 text-yellow-600" />
                )}
              </div>
              {approval.comment && (
                <p className="text-xs text-gray-600 italic">{approval.comment}</p>
              )}
              {approval.approved_at && (
                <p className="text-xs text-gray-500">
                  {format(new Date(approval.approved_at), 'dd.MM.yyyy HH:mm', { locale: de })}
                </p>
              )}
            </div>
          </div>
        ))}

        {canApprove && (
          <div className="border-t pt-4 space-y-3">
            <Textarea
              placeholder="Kommentar (optional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="h-20 text-sm"
            />
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleApprove(false)}
                disabled={submitting}
                className="text-red-600 hover:text-red-700"
              >
                Ablehnen
              </Button>
              <Button
                size="sm"
                onClick={() => handleApprove(true)}
                disabled={submitting}
                className="bg-green-600 hover:bg-green-700"
              >
                Genehmigen
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
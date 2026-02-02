import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, AlertCircle, Clock, Send } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function NKApprovalWorkflow({ statementId, userRole }) {
  const [workflow, setWorkflow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [approving, setApproving] = useState(false);

  useEffect(() => {
    loadWorkflow();
  }, [statementId]);

  const loadWorkflow = async () => {
    try {
      const data = await base44.entities.ApprovalWorkflow.filter({
        reference_id: statementId,
        reference_type: 'operating_cost_statement'
      });
      if (data.length > 0) {
        setWorkflow(data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (status) => {
    if (!comment && status === 'rejected') {
      toast.error('Begründung erforderlich');
      return;
    }

    setApproving(true);
    try {
      await base44.functions.invoke('submitNKApproval', {
        statement_id: statementId,
        status,
        comment
      });

      toast.success(status === 'approved' ? 'Genehmigt' : 'Abgelehnt');
      loadWorkflow();
      setComment('');
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    } finally {
      setApproving(false);
    }
  };

  if (loading) return <div className="text-sm">Lade Genehmigung...</div>;
  if (!workflow) return null;

  const isAdmin = userRole === 'admin';
  const isPending = workflow.status === 'pending';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Genehmigungsworkflow</span>
          <Badge 
            variant={workflow.status === 'approved' ? 'default' : workflow.status === 'rejected' ? 'destructive' : 'secondary'}
          >
            {workflow.status === 'approved' && <><CheckCircle className="w-3 h-3 mr-1" />Genehmigt</>}
            {workflow.status === 'rejected' && <><AlertCircle className="w-3 h-3 mr-1" />Abgelehnt</>}
            {workflow.status === 'pending' && <><Clock className="w-3 h-3 mr-1" />Ausstehend</>}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          {workflow.approvers?.map((approver, idx) => (
            <div key={idx} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
              <div className="flex-1">
                <div className="font-medium text-sm">{approver.name || approver.email}</div>
                <div className="text-xs text-gray-600">
                  {approver.status === 'approved' ? '✓ Genehmigt' : approver.status === 'rejected' ? '✗ Abgelehnt' : 'Ausstehend'}
                </div>
              </div>
              {approver.comment && (
                <div className="text-xs bg-white p-2 rounded max-w-xs">
                  {approver.comment}
                </div>
              )}
            </div>
          ))}
        </div>

        {isAdmin && isPending && (
          <div className="space-y-3 pt-3 border-t">
            <Textarea
              placeholder="Kommentar (optional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={2}
            />
            <div className="flex gap-2">
              <Button
                onClick={() => handleApprove('approved')}
                disabled={approving}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Genehmigen
              </Button>
              <Button
                onClick={() => handleApprove('rejected')}
                disabled={approving}
                variant="outline"
                className="flex-1"
              >
                <AlertCircle className="w-4 h-4 mr-2" />
                Ablehnen
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
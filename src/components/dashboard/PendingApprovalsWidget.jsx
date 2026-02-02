import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { CheckCircle, AlertCircle } from 'lucide-react';

export default function PendingApprovalsWidget() {
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadApprovals();
  }, []);

  const loadApprovals = async () => {
    try {
      const allApprovals = await base44.entities.DocumentApproval.list();
      
      const counts = {
        pending: allApprovals.filter(a => a.status === 'pending').length,
        approved: allApprovals.filter(a => a.status === 'approved').length,
        rejected: allApprovals.filter(a => a.status === 'rejected').length
      };
      
      setStats(counts);
      
      // Get details for pending approvals
      const pendingApprovals = allApprovals
        .filter(a => a.status === 'pending')
        .slice(0, 5);
      
      const approvalsWithDocs = await Promise.all(
        pendingApprovals.map(async (approval) => {
          const docs = await base44.entities.PropertyDocument.filter({ id: approval.document_id });
          return {
            ...approval,
            document: docs?.[0]
          };
        })
      );
      
      setApprovals(approvalsWithDocs);
    } catch (error) {
      console.error('Error loading approvals:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Card><CardContent className="py-6 text-center text-gray-500 text-sm">Wird geladen...</CardContent></Card>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          Ausstehende Genehmigungen
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-yellow-50 rounded p-3 text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-xs text-gray-600">Ausstehend</div>
          </div>
          <div className="bg-green-50 rounded p-3 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
            <div className="text-xs text-gray-600">Genehmigt</div>
          </div>
          <div className="bg-red-50 rounded p-3 text-center">
            <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
            <div className="text-xs text-gray-600">Abgelehnt</div>
          </div>
        </div>

        {approvals.length > 0 && (
          <div className="mt-4 pt-4 border-t space-y-2">
            <h4 className="text-xs font-semibold text-gray-700">Letzte ausstehend:</h4>
            {approvals.map(approval => (
              <div key={approval.id} className="text-xs bg-gray-50 p-2 rounded flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{approval.document?.title || 'Dokument'}</p>
                  <p className="text-gray-500 truncate">{approval.approver_email}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {approvals.length === 0 && stats.pending === 0 && (
          <div className="text-center text-gray-500 text-sm py-6">
            Alle Genehmigungen abgeschlossen
          </div>
        )}
      </CardContent>
    </Card>
  );
}
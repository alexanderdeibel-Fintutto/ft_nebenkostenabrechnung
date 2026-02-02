import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, XCircle, Clock, AlertCircle, Send, Plus, Trash2, ChevronRight } from 'lucide-react';

export default function ApprovalWorkflowManager({ documentId }) {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    workflow_name: '',
    approval_type: 'sequential',
    approvers: [],
    deadline: null
  });
  const [newApprover, setNewApprover] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    Promise.all([loadUser(), loadWorkflows()]);
  }, [documentId]);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      console.error('Failed to load user:', error);
    }
  };

  const loadWorkflows = async () => {
    setLoading(true);
    try {
      const data = await base44.entities.ApprovalWorkflow.filter({
        document_id: documentId
      }, '-initiated_at', 20);
      setWorkflows(data || []);
    } catch (error) {
      console.error('Failed to load workflows:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddApprover = () => {
    if (!newApprover.trim()) return;

    setFormData({
      ...formData,
      approvers: [
        ...formData.approvers,
        {
          email: newApprover,
          order: formData.approvers.length + 1,
          approval_status: 'pending'
        }
      ]
    });
    setNewApprover('');
  };

  const handleRemoveApprover = (index) => {
    setFormData({
      ...formData,
      approvers: formData.approvers.filter((_, i) => i !== index)
    });
  };

  const handleCreateWorkflow = async () => {
    if (!formData.workflow_name || formData.approvers.length === 0) {
      alert('Bitte füllen Sie alle erforderlichen Felder aus');
      return;
    }

    try {
      await base44.functions.invoke('initializeApprovalWorkflow', {
        documentId,
        ...formData
      });

      await loadWorkflows();
      setShowForm(false);
      setFormData({
        workflow_name: '',
        approval_type: 'sequential',
        approvers: [],
        deadline: null
      });
    } catch (error) {
      console.error('Failed to create workflow:', error);
      alert('Fehler beim Erstellen des Workflows');
    }
  };

  const handleApprove = async (workflowId, comment = '') => {
    try {
      await base44.functions.invoke('processApproval', {
        workflowId,
        decision: 'approved',
        comment
      });
      await loadWorkflows();
    } catch (error) {
      console.error('Failed to approve:', error);
    }
  };

  const handleReject = async (workflowId, reason = '') => {
    try {
      await base44.functions.invoke('processApproval', {
        workflowId,
        decision: 'rejected',
        comment: reason
      });
      await loadWorkflows();
    } catch (error) {
      console.error('Failed to reject:', error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'in_progress': 'bg-blue-100 text-blue-800',
      'approved': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800',
      'cancelled': 'bg-gray-100 text-gray-800'
    };
    return colors[status] || colors.pending;
  };

  if (loading) {
    return <p className="text-xs text-gray-600">Lade Genehmigungsworkflows...</p>;
  }

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="font-semibold text-sm">Genehmigungsworkflows</h2>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="text-xs h-7"
        >
          <Plus className="h-3 w-3 mr-1" />
          {showForm ? 'Abbrechen' : 'Neu'}
        </Button>
      </div>

      {/* Create Workflow Form */}
      {showForm && (
        <Card className="border-blue-300 bg-blue-50">
          <CardContent className="p-3 space-y-3">
            <div>
              <label className="text-xs block mb-1 font-semibold">Workflow-Name</label>
              <input
                type="text"
                value={formData.workflow_name}
                onChange={(e) => setFormData({...formData, workflow_name: e.target.value})}
                placeholder="z.B. 'Mietvertrag Genehmigung'"
                className="w-full p-1.5 border rounded text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs block mb-1 font-semibold">Genehmigungsart</label>
                <select
                  value={formData.approval_type}
                  onChange={(e) => setFormData({...formData, approval_type: e.target.value})}
                  className="w-full p-1.5 border rounded text-xs"
                >
                  <option value="sequential">Sequenziell</option>
                  <option value="parallel">Parallel</option>
                </select>
              </div>
              <div>
                <label className="text-xs block mb-1 font-semibold">Frist (optional)</label>
                <input
                  type="date"
                  value={formData.deadline ? formData.deadline.split('T')[0] : ''}
                  onChange={(e) => {
                    const date = e.target.value ? new Date(e.target.value).toISOString() : null;
                    setFormData({...formData, deadline: date});
                  }}
                  className="w-full p-1.5 border rounded text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs block mb-1 font-semibold">Genehmiger hinzufügen</label>
              <div className="flex gap-1 mb-2">
                <input
                  type="email"
                  value={newApprover}
                  onChange={(e) => setNewApprover(e.target.value)}
                  placeholder="Email-Adresse"
                  className="flex-1 p-1.5 border rounded text-xs"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddApprover()}
                />
                <Button onClick={handleAddApprover} className="text-xs h-8 px-2">
                  <Plus className="h-3 w-3" />
                </Button>
              </div>

              <div className="space-y-1">
                {formData.approvers.map((approver, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between bg-white p-1.5 rounded text-xs border"
                  >
                    <div>
                      <div className="font-semibold">{i + 1}. {approver.email}</div>
                    </div>
                    <Button
                      onClick={() => handleRemoveApprover(i)}
                      variant="ghost"
                      className="text-xs h-5 px-1 text-red-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleCreateWorkflow}
                className="flex-1 text-xs h-7 bg-blue-600 hover:bg-blue-700"
              >
                <Send className="h-3 w-3 mr-1" />
                Workflow starten
              </Button>
              <Button
                onClick={() => setShowForm(false)}
                variant="outline"
                className="flex-1 text-xs h-7"
              >
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Workflows List */}
      <div className="space-y-2">
        {workflows.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-xs text-gray-600">Keine Genehmigungsworkflows</p>
            </CardContent>
          </Card>
        ) : (
          workflows.map((workflow) => (
            <Card key={workflow.id} className="border-l-4 border-l-purple-600">
              <CardContent className="p-3">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-xs">{workflow.workflow_name}</h3>
                      <Badge className={getStatusColor(workflow.status)}>
                        {workflow.status === 'pending' ? 'Ausstehend' :
                         workflow.status === 'in_progress' ? 'In Bearbeitung' :
                         workflow.status === 'approved' ? 'Genehmigt' :
                         workflow.status === 'rejected' ? 'Abgelehnt' : 'Storniert'}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5">
                      Gestartet am: {new Date(workflow.initiated_at).toLocaleDateString('de-DE')}
                    </p>
                  </div>
                </div>

                {/* Approval Chain */}
                <div className="space-y-1.5 mb-3">
                  {workflow.approvers?.map((approver, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 text-xs"
                    >
                      <div className="flex-shrink-0">
                        {getStatusIcon(approver.approval_status)}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">{approver.email}</p>
                        {approver.comment && (
                          <p className="text-gray-600">{approver.comment}</p>
                        )}
                      </div>
                      {approver.approval_status === 'pending' && (
                        <div className="flex gap-1">
                          <Button
                            onClick={() => {
                              const reason = prompt('Approval-Kommentar (optional):');
                              handleApprove(workflow.id, reason || '');
                            }}
                            className="text-xs h-6 px-2 bg-green-600 hover:bg-green-700"
                          >
                            Ja
                          </Button>
                          <Button
                            onClick={() => {
                              const reason = prompt('Ablehnungsgrund:');
                              if (reason) handleReject(workflow.id, reason);
                            }}
                            className="text-xs h-6 px-2 bg-red-600 hover:bg-red-700"
                          >
                            Nein
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Deadline Status */}
                {workflow.deadline && (
                  <div className={`text-xs p-1.5 rounded ${
                    workflow.is_overdue
                      ? 'bg-red-50 text-red-700'
                      : 'bg-blue-50 text-blue-700'
                  }`}>
                    <p>
                      Frist: {new Date(workflow.deadline).toLocaleDateString('de-DE')}
                      {workflow.is_overdue && ' - ÜBERFÄLLIG'}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Statistics */}
      {workflows.length > 0 && (
        <Card className="bg-gradient-to-r from-purple-50 to-blue-50">
          <CardContent className="p-2">
            <div className="grid grid-cols-4 gap-2 text-xs text-center">
              <div>
                <p className="text-gray-600">Total</p>
                <p className="font-bold text-purple-600">{workflows.length}</p>
              </div>
              <div>
                <p className="text-gray-600">Genehmigt</p>
                <p className="font-bold text-green-600">
                  {workflows.filter(w => w.status === 'approved').length}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Ausstehend</p>
                <p className="font-bold text-yellow-600">
                  {workflows.filter(w => w.status === 'in_progress' || w.status === 'pending').length}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Abgelehnt</p>
                <p className="font-bold text-red-600">
                  {workflows.filter(w => w.status === 'rejected').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
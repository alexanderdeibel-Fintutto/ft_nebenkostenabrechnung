import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Processes an approval decision (approve or reject)
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { workflowId, decision, comment = '' } = await req.json();

    if (!workflowId || !decision || !['approved', 'rejected'].includes(decision)) {
      return Response.json({ error: 'Invalid parameters' }, { status: 400 });
    }

    // Get workflow
    const workflows = await base44.entities.ApprovalWorkflow.list();
    const workflow = workflows?.find(w => w.id === workflowId);

    if (!workflow) {
      return Response.json({ error: 'Workflow not found' }, { status: 404 });
    }

    // Find current approver
    const currentApprover = workflow.approvers?.[workflow.current_approver_index];

    if (!currentApprover || currentApprover.email !== user.email) {
      return Response.json({
        error: 'You are not the current approver for this workflow'
      }, { status: 403 });
    }

    // Update approver status
    const updatedApprovers = [...workflow.approvers];
    updatedApprovers[workflow.current_approver_index] = {
      ...currentApprover,
      approval_status: decision,
      approved_at: new Date().toISOString(),
      comment: comment || ''
    };

    let newStatus = workflow.status;
    let newIndex = workflow.current_approver_index;
    let finalStatus = null;

    // Determine next step
    if (decision === 'rejected') {
      newStatus = 'rejected';
      finalStatus = 'rejected';
    } else if (workflow.approval_type === 'sequential') {
      // Check if there are more approvers
      if (workflow.current_approver_index < workflow.approvers.length - 1) {
        newIndex = workflow.current_approver_index + 1;
      } else {
        newStatus = 'approved';
        finalStatus = 'approved';
      }
    } else if (workflow.approval_type === 'parallel') {
      // Check if required approvals reached
      const approvedCount = updatedApprovers.filter(a => a.approval_status === 'approved').length;
      if (approvedCount >= (workflow.required_approvals || 1)) {
        newStatus = 'approved';
        finalStatus = 'approved';
      }
    }

    // Update workflow
    const updatedWorkflow = await base44.entities.ApprovalWorkflow.update(workflowId, {
      approvers: updatedApprovers,
      current_approver_index: newIndex,
      status: newStatus,
      final_status: finalStatus,
      completed_at: finalStatus ? new Date().toISOString() : null
    });

    // Send notifications
    const document = (await base44.entities.Document.list())?.find(d => d.id === workflow.document_id);

    if (newStatus === 'approved' || newStatus === 'rejected') {
      // Notify initiator
      try {
        const statusText = newStatus === 'approved' ? 'genehmigt' : 'abgelehnt';
        await base44.integrations.Core.SendEmail({
          to: workflow.initiator_email,
          subject: `Genehmigungsworkflow ${statusText}: ${document?.name || 'Dokument'}`,
          body: `
            Das Dokument "${document?.name}" wurde ${statusText}.
            
            Workflow: ${workflow.workflow_name}
            Entscheidung: ${newStatus === 'approved' ? 'Genehmigt' : 'Abgelehnt'}
            Genehmiger: ${currentApprover.email}
            ${comment ? `Kommentar: ${comment}` : ''}
          `
        });
      } catch (error) {
        console.error('Failed to send completion email:', error);
      }
    } else if (newIndex < workflow.approvers.length) {
      // Notify next approver
      const nextApprover = workflow.approvers[newIndex];
      try {
        await base44.integrations.Core.SendEmail({
          to: nextApprover.email,
          subject: `Genehmigung erforderlich: ${document?.name}`,
          body: `
            Das Dokument "${document?.name}" benötigt nun Ihre Genehmigung.
            
            Workflow: ${workflow.workflow_name}
            Vorheriger Genehmiger: ${currentApprover.email}
          `
        });
      } catch (error) {
        console.error('Failed to send next approver email:', error);
      }
    }

    // Log action
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'approval_decision',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'workflow',
      resource_id: workflowId,
      action: `approval_${decision}`,
      status: 'success',
      metadata: {
        workflow_id: workflowId,
        decision,
        comment,
        workflow_status: newStatus
      }
    });

    return Response.json({
      success: true,
      workflow: updatedWorkflow,
      message: `Dokument wurde ${decision === 'approved' ? 'genehmigt' : 'abgelehnt'}`
    });
  } catch (error) {
    console.error('Approval processing error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});
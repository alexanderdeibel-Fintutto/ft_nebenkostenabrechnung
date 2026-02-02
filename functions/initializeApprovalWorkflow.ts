import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Initializes an approval workflow for a document
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      documentId,
      workflow_name,
      approval_type = 'sequential',
      approvers = [],
      deadline = null
    } = await req.json();

    if (!documentId || !workflow_name || approvers.length === 0) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get document
    const documents = await base44.entities.Document.list();
    const document = documents?.find(d => d.id === documentId);

    if (!document) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Format approvers
    const formattedApprovers = approvers.map((approver, index) => ({
      email: typeof approver === 'string' ? approver : approver.email,
      name: typeof approver === 'string' ? approver.split('@')[0] : approver.name,
      order: index + 1,
      approval_status: 'pending'
    }));

    // Create workflow
    const workflow = await base44.entities.ApprovalWorkflow.create({
      document_id: documentId,
      workflow_name,
      status: 'pending',
      approval_type,
      approvers: formattedApprovers,
      current_approver_index: 0,
      initiator_email: user.email,
      initiated_at: new Date().toISOString(),
      deadline: deadline,
      notification_sent: false
    });

    // Send notifications to first approver(s)
    const firstApprovers = approval_type === 'sequential'
      ? [formattedApprovers[0]]
      : formattedApprovers;

    for (const approver of firstApprovers) {
      try {
        await base44.integrations.Core.SendEmail({
          to: approver.email,
          subject: `Genehmigung erforderlich: ${document.name}`,
          body: `
            Hallo ${approver.name},
            
            das Dokument "${document.name}" benötigt Ihre Genehmigung.
            
            Workflow: ${workflow_name}
            Typ: ${approval_type === 'sequential' ? 'Sequenziell' : 'Parallel'}
            ${deadline ? `Frist: ${new Date(deadline).toLocaleDateString('de-DE')}` : ''}
            
            Bitte überprüfen und genehmigen oder lehnen Sie ab.
          `
        });
      } catch (error) {
        console.error(`Failed to send email to ${approver.email}:`, error);
      }
    }

    // Update workflow status
    await base44.entities.ApprovalWorkflow.update(workflow.id, {
      status: 'in_progress',
      notification_sent: true
    });

    // Log action
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'approval_workflow_created',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'document',
      resource_id: documentId,
      action: 'create_approval_workflow',
      status: 'success',
      metadata: {
        workflow_id: workflow.id,
        workflow_name,
        approval_type,
        approver_count: formattedApprovers.length
      }
    });

    return Response.json({
      success: true,
      workflow,
      message: 'Genehmigungsworkflow gestartet'
    });
  } catch (error) {
    console.error('Workflow initialization error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});
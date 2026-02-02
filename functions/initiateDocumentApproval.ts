import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, documentType } = await req.json();

    if (!documentId || !documentType) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get the document
    const doc = await base44.entities.PropertyDocument.filter({ id: documentId });
    if (!doc || doc.length === 0) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Find applicable workflows
    const workflows = await base44.entities.DocumentApprovalWorkflow.filter({
      is_active: true
    });

    const applicableWorkflow = workflows.find(w =>
      w.document_types.includes(documentType) &&
      (!w.property_id || w.property_id === doc[0].property_id)
    );

    if (!applicableWorkflow) {
      return Response.json({ error: 'No workflow found for this document type' }, { status: 400 });
    }

    // Create approval records for each approver
    const approvals = [];
    for (const approver of applicableWorkflow.approvers) {
      const approval = await base44.entities.DocumentApproval.create({
        document_id: documentId,
        workflow_id: applicableWorkflow.id,
        approver_email: approver.email,
        order: approver.order,
        status: 'pending'
      });
      approvals.push(approval);
    }

    // Update document status
    await base44.entities.PropertyDocument.update(documentId, {
      status: 'review',
      workflow_id: applicableWorkflow.id
    });

    // Send notifications
    for (const approver of applicableWorkflow.approvers) {
      await base44.integrations.Core.SendEmail({
        to: approver.email,
        subject: `Dokument zur Überprüfung bereit: ${doc[0].title}`,
        body: `Das Dokument "${doc[0].title}" (${documentType}) ist zur Überprüfung bereit.\n\nBitte überprüfen und genehmigen oder lehnen Sie ab.`
      });
    }

    return Response.json({
      success: true,
      workflow: applicableWorkflow,
      approvals: approvals
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
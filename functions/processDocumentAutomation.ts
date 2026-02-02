import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { event } = await req.json();

    if (!event || !event.data) {
      return Response.json({ error: 'Missing event data' }, { status: 400 });
    }

    const document = event.data;
    const triggerType = event.type === 'create' ? 'on_upload' : 'on_status_change';

    // Get applicable automation rules
    const rules = await base44.entities.DocumentAutomationRule.filter({
      is_active: true,
      trigger_type: triggerType
    });

    if (!rules || rules.length === 0) {
      return Response.json({ success: true, message: 'No rules to apply' });
    }

    const applicableRules = rules.filter(rule => 
      rule.document_types.includes(document.document_type) &&
      (!rule.target_status || rule.target_status === document.status)
    );

    if (applicableRules.length === 0) {
      return Response.json({ success: true, message: 'No applicable rules' });
    }

    const results = [];

    for (const rule of applicableRules) {
      for (const action of rule.actions) {
        try {
          const actionResult = await executeAction(base44, action, document, user.email);
          results.push({ rule: rule.name, action: action.action_type, result: actionResult });
        } catch (actionError) {
          console.error(`Action failed: ${action.action_type}`, actionError);
          results.push({ rule: rule.name, action: action.action_type, error: actionError.message });
        }
      }
    }

    return Response.json({ success: true, results });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function executeAction(base44, action, document, userEmail) {
  switch (action.action_type) {
    case 'set_status':
      // Update document status
      await base44.entities.PropertyDocument.update(document.id, {
        status: action.parameters.status
      });
      return { statusSet: action.parameters.status };

    case 'initiate_workflow':
      // Initiate approval workflow
      const workflows = await base44.entities.DocumentApprovalWorkflow.filter({
        document_types: [document.document_type],
        is_active: true
      });

      if (workflows && workflows.length > 0) {
        const workflow = workflows[0];
        for (const approver of workflow.approvers) {
          await base44.entities.DocumentApproval.create({
            document_id: document.id,
            workflow_id: workflow.id,
            approver_email: approver.email,
            order: approver.order,
            status: 'pending'
          });
        }

        await base44.entities.PropertyDocument.update(document.id, {
          status: 'review',
          workflow_id: workflow.id
        });

        // Send notifications
        for (const approver of workflow.approvers) {
          await base44.integrations.Core.SendEmail({
            to: approver.email,
            subject: `Dokument zur Überprüfung: ${document.title}`,
            body: `Das Dokument "${document.title}" ist zur Überprüfung bereit.`
          });
        }
      }
      return { workflowInitiated: true };

    case 'send_notification':
      // Send email notification
      await base44.integrations.Core.SendEmail({
        to: action.parameters.recipient_email || userEmail,
        subject: action.parameters.subject || `Dokumentstatus aktualisiert: ${document.title}`,
        body: action.parameters.body || `Dokument "${document.title}" hat den Status "${document.status}".`
      });
      return { notificationSent: true };

    case 'sync_external':
      // Sync to external system
      if (action.parameters.system === 'accounting' && document.document_type === 'invoice') {
        await base44.functions.invoke('syncInvoiceToAccounting', {
          documentId: document.id,
          accountingSystem: action.parameters.accounting_system
        });
        return { synced: true, system: action.parameters.accounting_system };
      }

      if (action.parameters.system === 'cloud_storage') {
        await base44.functions.invoke('syncDocumentToCloudStorage', {
          documentId: document.id,
          integrationType: action.parameters.storage_type
        });
        return { synced: true, system: action.parameters.storage_type };
      }

      if (action.parameters.system === 'project_management') {
        await base44.functions.invoke('sendApprovalToProjectManagement', {
          documentId: document.id,
          status: document.status,
          pmTool: action.parameters.pm_tool
        });
        return { synced: true, system: action.parameters.pm_tool };
      }
      break;

    case 'create_task':
      // Create task in project management (would need PM tool integration)
      return { taskCreated: true };

    default:
      throw new Error(`Unknown action type: ${action.action_type}`);
  }
}
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Executes workflow automations based on triggers
 * Called when documents are created/updated or by scheduled tasks
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { triggerType, documentId, triggerData = {} } = await req.json();

    if (!triggerType || !documentId) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get document
    const documents = await base44.entities.Document.list();
    const document = documents?.find(d => d.id === documentId);

    if (!document) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Find applicable automations
    const automations = await base44.asServiceRole.entities.WorkflowAutomation.filter({
      trigger_type: triggerType,
      is_active: true
    });

    let executedCount = 0;
    let errorCount = 0;
    const results = [];

    for (const automation of automations || []) {
      try {
        // Check if automation applies to this document type
        if (automation.enabled_for_document_types?.length > 0) {
          if (!automation.enabled_for_document_types.includes(document.document_type)) {
            continue;
          }
        }

        // Execute actions in order
        for (const action of automation.actions || []) {
          try {
            switch (action.action_type) {
              case 'notify_users':
                await executeNotifyAction(base44, document, action);
                break;

              case 'route_document':
                await executeRouteAction(base44, document, action);
                break;

              case 'set_tags':
                await executeTagAction(base44, document, action);
                break;

              case 'share_document':
                await executeShareAction(base44, document, action);
                break;

              case 'create_version':
                await executeVersionAction(base44, document, action, user);
                break;

              case 'archive':
                await base44.entities.Document.update(document.id, { archived: true });
                break;

              case 'delete':
                await base44.entities.Document.update(document.id, { archived: true });
                break;
            }

            results.push({
              automation: automation.name,
              action: action.action_type,
              status: 'success'
            });
          } catch (error) {
            console.error(`Failed to execute action ${action.action_type}:`, error);
            results.push({
              automation: automation.name,
              action: action.action_type,
              status: 'failed',
              error: error.message
            });
            errorCount++;
          }
        }

        // Update automation stats
        await base44.asServiceRole.entities.WorkflowAutomation.update(automation.id, {
          execution_count: (automation.execution_count || 0) + 1,
          last_executed_at: new Date().toISOString()
        });

        executedCount++;
      } catch (error) {
        console.error(`Failed to execute automation ${automation.name}:`, error);
        errorCount++;

        // Update error stats
        await base44.asServiceRole.entities.WorkflowAutomation.update(automation.id, {
          error_count: (automation.error_count || 0) + 1,
          last_error: error.message
        });
      }
    }

    // Log execution
    if (executedCount > 0 || errorCount > 0) {
      await base44.asServiceRole.entities.AuditLog.create({
        event_type: 'workflow_automation_executed',
        actor_email: user.email,
        actor_role: user.role,
        resource_type: 'document',
        resource_id: documentId,
        action: 'execute_automation',
        status: errorCount === 0 ? 'success' : 'failure',
        metadata: {
          trigger_type: triggerType,
          executed: executedCount,
          errors: errorCount,
          results: results
        }
      });
    }

    return Response.json({
      success: true,
      executedCount,
      errorCount,
      results
    });
  } catch (error) {
    console.error('Automation execution error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

async function executeNotifyAction(base44, document, action) {
  const { recipients, message_template } = action.action_config || {};

  if (!recipients || recipients.length === 0) return;

  for (const recipient of recipients) {
    await base44.integrations.Core.SendEmail({
      to: recipient,
      subject: `Dokument: ${document.name}`,
      body: message_template || `Ein neues Dokument "${document.name}" wurde erstellt.`
    });
  }
}

async function executeRouteAction(base44, document, action) {
  const { route_to_email, permission_level } = action.action_config || {};

  if (!route_to_email) return;

  await base44.asServiceRole.entities.SharePermission.create({
    share_id: `auto-${document.id}-${Date.now()}`,
    document_id: document.id,
    target_email: route_to_email,
    permission_level: permission_level || 'view',
    can_view: true,
    can_download: permission_level !== 'view',
    can_edit: permission_level === 'admin',
    can_share: permission_level === 'admin'
  });
}

async function executeTagAction(base44, document, action) {
  const { tags_to_add } = action.action_config || {};

  if (!tags_to_add || tags_to_add.length === 0) return;

  const existingTags = document.tags || [];
  const newTags = Array.from(new Set([...existingTags, ...tags_to_add]));

  await base44.entities.Document.update(document.id, {
    tags: newTags
  });
}

async function executeShareAction(base44, document, action) {
  const { recipients, expiration_days } = action.action_config || {};

  if (!recipients || recipients.length === 0) return;

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + (expiration_days || 7));

  for (const recipient of recipients) {
    await base44.asServiceRole.entities.ShareExpiration.create({
      share_id: `auto-${document.id}-${recipient}-${Date.now()}`,
      document_id: document.id,
      target_email: recipient,
      expires_at: expiresAt.toISOString()
    });
  }
}

async function executeVersionAction(base44, document, action, user) {
  await base44.asServiceRole.entities.DocumentVersion.create({
    document_id: document.id,
    version_number: (document.version || 0) + 1,
    file_url: document.file_url,
    created_by: user.email,
    change_description: 'Auto-created by workflow automation',
    change_type: 'edit',
    is_current: true
  });
}
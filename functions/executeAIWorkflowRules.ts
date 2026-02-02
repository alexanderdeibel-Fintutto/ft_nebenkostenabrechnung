import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Führt Workflow-Regeln basierend auf Trigger aus
 * Wird aufgerufen nach AI-Analysen
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { trigger_type, trigger_data } = await req.json();

    if (!trigger_type || !trigger_data) {
      return Response.json({ error: 'Missing trigger info' }, { status: 400 });
    }

    // Finde matching Regeln
    const rules = await base44.asServiceRole.entities.AIWorkflowRule.filter({
      trigger_type,
      is_active: true
    });

    const user = await base44.auth.me();
    const executedActions = [];

    for (const rule of rules) {
      // Prüfe Bedingung
      if (!checkCondition(rule.trigger_condition, trigger_data)) {
        continue;
      }

      // Führe Aktionen aus
      for (const action of rule.actions) {
        const result = await executeAction(base44, action, trigger_data);
        executedActions.push({
          rule_id: rule.id,
          action: action.action_type,
          status: result.success ? 'success' : 'failed',
          error: result.error
        });
      }

      // Update Regel
      await base44.asServiceRole.entities.AIWorkflowRule.update(rule.id, {
        last_triggered: new Date().toISOString(),
        trigger_count: (rule.trigger_count || 0) + 1
      });
    }

    return Response.json({
      success: true,
      trigger_type,
      rules_matched: rules.length,
      actions_executed: executedActions
    });

  } catch (error) {
    console.error('Workflow execution error:', error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});

function checkCondition(condition, triggerData) {
  if (!condition) return true;

  if (condition.type === 'percentage') {
    return triggerData.percentage >= condition.threshold;
  }
  if (condition.type === 'value') {
    return triggerData.value >= condition.threshold;
  }
  return true;
}

async function executeAction(base44, action, triggerData) {
  try {
    switch (action.action_type) {
      case 'send_email':
        for (const recipient of action.recipients || []) {
          const message = formatMessage(action.message_template, triggerData);
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: recipient,
            subject: `⚠️ AI-Workflow-Benachrichtigung`,
            body: message
          });
        }
        return { success: true };

      case 'send_slack':
        // Placeholder für Slack-Integration
        console.log('Slack action:', action.recipients, triggerData);
        return { success: true };

      case 'escalate':
        const adminUsers = await base44.asServiceRole.entities.User.filter({ role: 'admin' });
        for (const admin of adminUsers) {
          const message = formatMessage(action.message_template, triggerData);
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: admin.email,
            subject: `🚨 ESKALATION: AI-Workflow-Aktion`,
            body: `${message}\n\nDiese Nachricht wurde automatisch eskaliert.`
          });
        }
        return { success: true };

      case 'create_task':
        // Placeholder für Task-Erstellung
        console.log('Create task:', triggerData);
        return { success: true };

      case 'log_event':
        console.log('Event logged:', triggerData);
        return { success: true };

      default:
        return { success: false, error: 'Unknown action type' };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
}

function formatMessage(template, data) {
  if (!template) return JSON.stringify(data);
  
  let message = template;
  Object.entries(data).forEach(([key, value]) => {
    message = message.replace(`{{${key}}}`, value);
  });
  return message;
}
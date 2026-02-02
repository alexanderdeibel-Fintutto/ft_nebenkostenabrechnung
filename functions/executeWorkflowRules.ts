import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user?.role !== 'admin') {
      return Response.json({ error: 'Admin required' }, { status: 403 });
    }

    const body = await req.json();
    const { triggerType, entityName, entityId, data } = body;

    // Get active rules for this trigger
    const rules = await base44.asServiceRole.entities.WorkflowRule.filter(
      { is_active: true, trigger_type: triggerType },
      '-priority'
    );

    const results = [];

    for (const rule of rules) {
      try {
        // Evaluate conditions
        const conditionsMet = evaluateConditions(rule.conditions, data);

        if (conditionsMet) {
          // Execute actions
          for (const action of rule.actions) {
            const result = await executeAction(base44, action, {
              entityName,
              entityId,
              data,
              rule
            });
            results.push(result);
          }

          // Update rule execution
          await base44.asServiceRole.entities.WorkflowRule.update(rule.id, {
            execution_count: (rule.execution_count || 0) + 1,
            last_executed: new Date().toISOString()
          });
        }
      } catch (err) {
        console.error(`Rule ${rule.id} execution error:`, err);
      }
    }

    return Response.json({
      success: true,
      rulesExecuted: results.length,
      results
    });
  } catch (error) {
    console.error('Workflow execution error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function evaluateConditions(conditions, data) {
  if (!conditions || conditions.length === 0) return true;

  let result = evaluateSingleCondition(conditions[0], data);

  for (let i = 1; i < conditions.length; i++) {
    const logicOp = conditions[i - 1].logic_operator || 'AND';
    const nextResult = evaluateSingleCondition(conditions[i], data);

    result = logicOp === 'AND' ? result && nextResult : result || nextResult;
  }

  return result;
}

function evaluateSingleCondition(condition, data) {
  const value = data[condition.metric];

  switch (condition.operator) {
    case 'greater_than':
      return value > condition.value;
    case 'less_than':
      return value < condition.value;
    case 'equals':
      return value === condition.value;
    case 'between':
      return value >= condition.value && value <= condition.value_max;
    default:
      return false;
  }
}

async function executeAction(base44, action, context) {
  const { entityName, entityId, data } = context;

  switch (action.action_type) {
    case 'archive':
      await base44.asServiceRole.entities[entityName].update(entityId, {
        is_archived: true
      });
      return { type: 'archive', success: true };

    case 'tag':
      const tags = data.tags || [];
      tags.push(action.parameters.tag);
      await base44.asServiceRole.entities[entityName].update(entityId, {
        tags: [...new Set(tags)]
      });
      return { type: 'tag', success: true, tag: action.parameters.tag };

    case 'notify':
      // Could trigger email notification here
      return { type: 'notify', success: true };

    default:
      return { type: action.action_type, success: false, reason: 'Unknown action' };
  }
}
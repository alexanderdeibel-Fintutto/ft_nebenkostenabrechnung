import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Automatische Budget-Sperre
 * Deaktiviert AI-Features wenn Budget überschritten
 * 
 * Als Scheduled Automation täglich ausführen
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const user = await base44.auth.me();
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const settings = await base44.asServiceRole.entities.AISettings.list();
    const setting = settings?.[0];
    
    if (!setting) {
      return Response.json({ success: false, error: 'Keine Settings gefunden' });
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const logs = await base44.asServiceRole.entities.AIUsageLog.filter({
      created_date: { $gte: startOfMonth.toISOString() }
    });
    
    const totalCost = logs?.reduce((sum, log) => sum + (log.cost_eur || 0), 0) || 0;
    const budget = setting.monthly_budget_eur || 50;
    const exceeded = totalCost >= budget;

    if (exceeded && setting.is_enabled) {
      await base44.asServiceRole.entities.AISettings.update(setting.id, {
        is_enabled: false,
        api_status: 'budget_exceeded'
      });

      // Trigger Workflow-Regeln für Eskalation
      try {
        await base44.asServiceRole.functions.invoke('executeAIWorkflowRules', {
          trigger_type: 'budget_threshold',
          trigger_data: {
            percentage: 100,
            cost: totalCost,
            budget: budget,
            exceeded_by: totalCost - budget
          }
        });
      } catch (e) {
        console.error('Workflow trigger failed:', e);
      }

      return Response.json({
        success: true,
        action: 'disabled',
        reason: 'budget_exceeded',
        cost: totalCost.toFixed(2),
        budget
      });
    } else if (!exceeded && !setting.is_enabled && setting.api_status === 'budget_exceeded') {
      await base44.asServiceRole.entities.AISettings.update(setting.id, {
        is_enabled: true,
        api_status: 'active'
      });

      return Response.json({
        success: true,
        action: 'enabled',
        reason: 'budget_available',
        cost: totalCost.toFixed(2),
        budget
      });
    }

    return Response.json({
      success: true,
      action: 'none',
      is_enabled: setting.is_enabled,
      cost: totalCost.toFixed(2),
      budget
    });

  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { rule_id, test_scenario, custom_conditions, dry_run } = await req.json();

    if (!rule_id) {
      return Response.json({ error: 'Rule ID fehlt' }, { status: 400 });
    }

    // Load rule
    const rule = await base44.asServiceRole.entities.WorkflowRule.get('WorkflowRule', rule_id);

    if (!rule) {
      return Response.json({ error: 'Regel nicht gefunden' }, { status: 404 });
    }

    const executionLog = [];
    executionLog.push(`[${new Date().toISOString()}] Test-Start für Regel: ${rule.name}`);
    executionLog.push(`[INFO] Dry-Run Modus: ${dry_run ? 'Aktiviert' : 'Deaktiviert'}`);

    // Create mock scenario with custom conditions
    const mockScenario = test_scenario || {
      id: 'test-scenario-' + Date.now(),
      title: 'Test-Szenario',
      results: custom_conditions || {
        nettoRendite: 5,
        bruttoRendite_gesamt: 6,
        cashflow_jaehrlich: 1000,
        eigenkapitalrendite: 12,
        kaufpreis: 250000,
        gesamtinvestition: 280000
      },
      created_by: user.email,
      tags: [],
      folder: null
    };

    executionLog.push(`[INFO] Test-Szenario erstellt mit Metriken:`);
    executionLog.push(`  - Netto-Rendite: ${mockScenario.results.nettoRendite}%`);
    executionLog.push(`  - Brutto-Rendite: ${mockScenario.results.bruttoRendite_gesamt}%`);
    executionLog.push(`  - Cashflow/Jahr: ${mockScenario.results.cashflow_jaehrlich}€`);

    // Evaluate conditions
    executionLog.push(`[INFO] Evaluiere ${rule.conditions.length} Bedingungen...`);
    const conditionsMet = evaluateConditionsWithLog(rule.conditions, mockScenario, executionLog);
    
    executionLog.push(`[RESULT] Bedingungen erfüllt: ${conditionsMet ? 'JA ✓' : 'NEIN ✗'}`);

    const actionsExecuted = [];

    if (conditionsMet) {
      executionLog.push(`[INFO] Führe ${rule.actions.length} Aktionen aus (Simulation)...`);
      
      for (const action of rule.actions) {
        try {
          const actionResult = await simulateAction(action, mockScenario, executionLog);
          actionsExecuted.push(actionResult);
          executionLog.push(`[SUCCESS] Aktion "${action.action_type}" erfolgreich simuliert`);
        } catch (actionError) {
          executionLog.push(`[ERROR] Aktion "${action.action_type}" fehlgeschlagen: ${actionError.message}`);
          actionsExecuted.push({
            action_type: action.action_type,
            success: false,
            error: actionError.message
          });
        }
      }
    } else {
      executionLog.push(`[INFO] Keine Aktionen ausgeführt (Bedingungen nicht erfüllt)`);
    }

    executionLog.push(`[${new Date().toISOString()}] Test-Ende`);

    return Response.json({
      success: true,
      rule_name: rule.name,
      conditions_met: conditionsMet,
      actions_executed: actionsExecuted,
      test_scenario: mockScenario,
      execution_log: executionLog,
      dry_run: dry_run
    });

  } catch (error) {
    console.error('Test workflow error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});

function evaluateConditionsWithLog(conditions, scenario, log) {
  if (conditions.length === 0) {
    log.push('[INFO] Keine Bedingungen definiert - Standard: TRUE');
    return true;
  }

  let result = null;
  let currentLogic = 'AND';

  for (let i = 0; i < conditions.length; i++) {
    const condition = conditions[i];
    const metricValue = scenario.results?.[condition.metric];
    
    log.push(`[CHECK] Bedingung ${i + 1}: ${condition.metric} ${condition.operator} ${condition.value}`);
    
    if (metricValue === undefined || metricValue === null) {
      log.push(`  [ERROR] Metrik "${condition.metric}" nicht gefunden`);
      return false;
    }

    log.push(`  [VALUE] Aktueller Wert: ${metricValue}`);

    let conditionMet = false;
    switch (condition.operator) {
      case 'greater_than':
        conditionMet = metricValue > condition.value;
        break;
      case 'less_than':
        conditionMet = metricValue < condition.value;
        break;
      case 'equals':
        conditionMet = metricValue === condition.value;
        break;
      case 'between':
        conditionMet = metricValue >= condition.value && metricValue <= condition.value_max;
        log.push(`  [RANGE] ${condition.value} - ${condition.value_max}`);
        break;
    }

    log.push(`  [EVAL] ${conditionMet ? '✓ WAHR' : '✗ FALSCH'}`);

    if (result === null) {
      result = conditionMet;
    } else {
      const prevResult = result;
      if (currentLogic === 'AND') {
        result = result && conditionMet;
        log.push(`  [LOGIC] ${prevResult} AND ${conditionMet} = ${result}`);
      } else {
        result = result || conditionMet;
        log.push(`  [LOGIC] ${prevResult} OR ${conditionMet} = ${result}`);
      }
    }

    currentLogic = condition.logic_operator || 'AND';
  }

  return result;
}

async function simulateAction(action, scenario, log) {
  const { action_type, parameters } = action;
  
  log.push(`[ACTION] Simuliere: ${action_type}`);

  switch (action_type) {
    case 'archive':
      log.push(`  → Szenario würde archiviert werden`);
      return {
        action_type,
        success: true,
        details: 'Szenario archiviert'
      };

    case 'tag':
      const tags = parameters?.tags || [];
      log.push(`  → Tags würden hinzugefügt: ${tags.join(', ')}`);
      return {
        action_type,
        success: true,
        details: `Tags hinzugefügt: ${tags.join(', ')}`
      };

    case 'move_folder':
      const folder = parameters?.folder;
      log.push(`  → Szenario würde verschoben nach: "${folder}"`);
      return {
        action_type,
        success: true,
        details: `In Ordner verschoben: ${folder}`
      };

    case 'notify':
      const title = parameters?.title || 'Benachrichtigung';
      const message = parameters?.message || '';
      log.push(`  → Benachrichtigung: "${title}"`);
      log.push(`    Nachricht: "${message}"`);
      return {
        action_type,
        success: true,
        details: `Benachrichtigung: ${title}`
      };

    case 'create_task':
      const taskTitle = parameters?.title || 'Aufgabe';
      log.push(`  → Aufgabe würde erstellt: "${taskTitle}"`);
      return {
        action_type,
        success: true,
        details: `Aufgabe erstellt: ${taskTitle}`
      };

    case 'share':
      const email = parameters?.email;
      log.push(`  → Szenario würde geteilt mit: ${email}`);
      return {
        action_type,
        success: true,
        details: `Geteilt mit: ${email}`
      };

    case 'external_api':
      const apiUrl = parameters?.url;
      log.push(`  → API-Aufruf würde gesendet an: ${apiUrl}`);
      log.push(`    Methode: ${parameters?.method || 'POST'}`);
      return {
        action_type,
        success: true,
        details: `API-Aufruf: ${apiUrl}`
      };

    case 'webhook':
      const webhookUrl = parameters?.webhook_url;
      log.push(`  → Webhook würde gesendet an: ${webhookUrl}`);
      if (parameters?.secret) {
        log.push(`    Mit HMAC-Signatur`);
      }
      return {
        action_type,
        success: true,
        details: `Webhook: ${webhookUrl}`
      };

    default:
      log.push(`  [WARN] Unbekannter Aktionstyp: ${action_type}`);
      return {
        action_type,
        success: false,
        error: 'Unbekannter Aktionstyp'
      };
  }
}
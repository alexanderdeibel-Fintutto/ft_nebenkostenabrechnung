import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// Diese Funktion kann per Automation regelmäßig aufgerufen werden
// oder bei bestimmten User-Events

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { incremental_update } = body;

    // Bestehenden Context laden
    const contexts = await base44.entities.UserContext.filter({ user_id: user.id });
    let existingContext = contexts[0];

    // Basis-Daten
    const contextData = {
      user_id: user.id,
      user_email: user.email,
      user_name: user.full_name?.split(' ')[0] || 'Nutzer',
      last_synced_at: new Date().toISOString()
    };

    // Account-Alter berechnen
    if (user.created_date) {
      contextData.account_age_days = Math.floor(
        (Date.now() - new Date(user.created_date).getTime()) / (1000 * 60 * 60 * 24)
      );
    }

    // Segment basierend auf Aktivität bestimmen
    if (existingContext) {
      const daysSinceActive = existingContext.last_active_at 
        ? Math.floor((Date.now() - new Date(existingContext.last_active_at).getTime()) / (1000 * 60 * 60 * 24))
        : 999;
      
      const actionsLast30 = existingContext.actions_last_30_days || 0;

      if (daysSinceActive > 30) {
        contextData.segment = 'dormant';
      } else if (daysSinceActive > 14) {
        contextData.segment = 'churning';
      } else if (actionsLast30 > 50) {
        contextData.segment = 'power';
      } else if (actionsLast30 > 10) {
        contextData.segment = 'active';
      } else {
        contextData.segment = 'new';
      }
    } else {
      contextData.segment = 'new';
    }

    // Letzte Cross-Sell Events laden
    const recentEvents = await base44.entities.CrossSellEvent.filter(
      { user_id: user.id },
      '-created_date',
      10
    );

    contextData.cross_sell_history = recentEvents.map(e => ({
      event_id: e.id,
      type: e.recommendation_type,
      shown_at: e.shown_at,
      clicked: e.clicked,
      dismissed: e.dismissed
    }));

    // Letzte Aktivität aktualisieren
    contextData.last_active_at = new Date().toISOString();

    // Inkrementelle Updates (z.B. von Event-Triggern)
    if (incremental_update) {
      if (incremental_update.tool_used) {
        const currentTools = existingContext?.tools_used || [];
        if (!currentTools.includes(incremental_update.tool_used)) {
          contextData.tools_used = [...currentTools, incremental_update.tool_used];
        }
      }
      
      if (incremental_update.limit_reached) {
        const currentLimits = existingContext?.limits_reached || [];
        if (!currentLimits.includes(incremental_update.limit_reached)) {
          contextData.limits_reached = [...currentLimits, incremental_update.limit_reached];
        }
      }
      
      if (incremental_update.feature_blocked) {
        const currentBlocked = existingContext?.blocked_features || [];
        if (!currentBlocked.includes(incremental_update.feature_blocked)) {
          contextData.blocked_features = [...currentBlocked, incremental_update.feature_blocked];
        }
      }

      if (incremental_update.action_count) {
        contextData.actions_last_30_days = (existingContext?.actions_last_30_days || 0) + incremental_update.action_count;
      }
    }

    // Speichern oder Aktualisieren
    if (existingContext) {
      await base44.entities.UserContext.update(existingContext.id, contextData);
      return Response.json({ success: true, action: 'updated', context_id: existingContext.id });
    } else {
      const newContext = await base44.entities.UserContext.create(contextData);
      return Response.json({ success: true, action: 'created', context_id: newContext.id });
    }

  } catch (error) {
    console.error('Sync UserContext Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
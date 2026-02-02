import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Monatlicher Budget-Reset
 * Reaktiviert AI-Features am Monatsanfang
 * Als Scheduled Automation am 1. jeden Monats ausführen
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
      return Response.json({ success: false, error: 'Keine Settings' });
    }

    // AI reaktivieren wenn wegen Budget deaktiviert
    if (!setting.is_enabled && setting.api_status === 'budget_exceeded') {
      await base44.asServiceRole.entities.AISettings.update(setting.id, {
        is_enabled: true,
        api_status: 'active'
      });

      // Alle Features reaktivieren
      const features = await base44.asServiceRole.entities.AIFeatureConfig.list();
      for (const feature of features) {
        if (!feature.is_enabled) {
          await base44.asServiceRole.entities.AIFeatureConfig.update(feature.id, {
            is_enabled: true
          });
        }
      }

      return Response.json({
        success: true,
        action: 'enabled',
        features_enabled: features.length
      });
    }

    return Response.json({
      success: true,
      action: 'none',
      message: 'AI war bereits aktiviert'
    });

  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});
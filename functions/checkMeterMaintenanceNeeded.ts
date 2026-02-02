import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Tägliche Prüfung: Schickt Benachrichtigungen für Zähler die Austausch brauchen
 * Läuft als geplante Automation jeden Tag um 8 Uhr
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    // Hole alle Zähler die bald ausgetauscht werden müssen
    const metersNeedingMaintenance = await base44.asServiceRole.entities.MeterReading.filter({
      needs_replacement: true
    });

    let alertsSent = 0;

    for (const meter of metersNeedingMaintenance) {
      // Prüfe ob noch nicht benachrichtigt in letzten 7 Tagen
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      
      if (!meter.last_alert_sent || new Date(meter.last_alert_sent) < sevenDaysAgo) {
        try {
          await base44.asServiceRole.functions.invoke('triggerMeterMaintenanceAlert', {
            meter_id: meter.id,
            meter_type: meter.meter_type,
            priority: meter.replacement_priority,
            age_years: meter.meter_age_years
          });
          alertsSent++;
        } catch (e) {
          console.error('Alert failed for meter', meter.id, e);
        }
      }
    }

    return Response.json({
      success: true,
      meters_checked: metersNeedingMaintenance.length,
      alerts_sent: alertsSent
    });

  } catch (error) {
    console.error('Maintenance check error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
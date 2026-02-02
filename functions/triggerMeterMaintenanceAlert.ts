import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Sendet proaktive KI-Benachrichtigung bei Zähleraustausch
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { meter_id, meter_type, priority, age_years } = await req.json();

    if (!meter_id) {
      return Response.json({ error: 'Missing meter_id' }, { status: 400 });
    }

    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Hole Meter-Daten
    const meter = await base44.asServiceRole.entities.MeterReading.list({ id: meter_id });
    if (!meter.length) {
      return Response.json({ error: 'Meter not found' }, { status: 404 });
    }

    const meterData = meter[0];

    // Generiere intelligente Benachrichtigung
    const priorityLabels = {
      urgent: '⚠️ DRINGEND',
      high: '⚠️ BALD',
      medium: 'ℹ️ Geplant'
    };

    const meterTypeLabels = {
      electricity: 'Stromzähler',
      gas: 'Gaszähler',
      water: 'Wasserzähler',
      heating: 'Heizkostenverteiler',
      warmwater: 'Warmwasserzähler'
    };

    const message = generateMaintenanceMessage(
      meterTypeLabels[meter_type] || meter_type,
      age_years,
      priority,
      meterData.meter_number
    );

    // Erstelle Benachrichtigung
    await base44.asServiceRole.entities.Notification.create({
      user_id: user.id,
      org_id: user.email,
      title: `${priorityLabels[priority]} - ${meterTypeLabels[meter_type]} Austausch fällig`,
      message: message,
      type: 'urgent_task',
      link: `/meter-management?meter_id=${meter_id}`,
      read: false
    });

    // Sende auch Email wenn urgent
    if (priority === 'urgent') {
      await base44.integrations.Core.SendEmail({
        to: user.email,
        subject: `Zähleraustausch erforderlich: ${meterTypeLabels[meter_type]} (${meterData.meter_number})`,
        body: message
      });
    }

    return Response.json({
      success: true,
      notification_sent: true,
      priority,
      meter_type
    });

  } catch (error) {
    console.error('Maintenance alert error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function generateMaintenanceMessage(meterType, ageYears, priority, meterNumber) {
  const templates = {
    urgent: `Der ${meterType} (${meterNumber}) ist ${ageYears} Jahre alt und überschreitet die Austauschfrist. 
Ein Austausch ist gesetzlich erforderlich. Bitte wenden Sie sich an einen Fachbetrieb.`,
    high: `Der ${meterType} (${meterNumber}) nähert sich seinem Austausch-Termin (Alter: ${ageYears} Jahre). 
Planen Sie einen Austausch für die nächsten 6 Monate ein.`,
    medium: `Der ${meterType} (${meterNumber}) sollte in den nächsten 1-2 Jahren ausgetauscht werden (aktuelles Alter: ${ageYears} Jahre).`
  };

  return templates[priority] || templates.medium;
}
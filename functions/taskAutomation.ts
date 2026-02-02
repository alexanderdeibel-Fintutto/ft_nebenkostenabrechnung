import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    
    const { event, data, old_data } = body;
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Nur Task-Updates verarbeiten
    if (event.entity_name !== 'Task' || event.type !== 'update') {
      return Response.json({ success: true });
    }

    // Prüfe ob Priority auf 'urgent' geändert wurde
    const wasUrgent = old_data?.priority !== 'urgent' && data.priority === 'urgent';
    
    if (wasUrgent) {
      // Benachrichtigung an Hausmeister senden
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: data.janitor_email || 'admin@example.com',
        subject: `🚨 Dringende Aufgabe: ${data.title}`,
        body: `
Eine Aufgabe wurde als DRINGEND markiert und benötigt sofortige Aufmerksamkeit.

Aufgabe: ${data.title}
Beschreibung: ${data.description || 'Keine'}
Priorität: DRINGEND
Gebäude: ${data.building_id}
Einheit: ${data.unit_id}

Bitte kümmern Sie sich darum und aktualisieren Sie den Status.
        `
      });

      // Task automatisch auf 'in_progress' setzen
      await base44.asServiceRole.entities.Task.update(data.id, {
        status: 'in_progress',
        assigned_at: new Date().toISOString()
      });

      // Notification in der App erstellen
      await base44.asServiceRole.entities.Notification.create({
        user_id: data.janitor_id,
        org_id: user.id,
        title: 'Dringende Aufgabe',
        message: `${data.title} benötigt sofortige Aufmerksamkeit`,
        type: 'urgent_task',
        link: `/Tasks/${data.id}`,
        read: false
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Task automation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { user_email, module_id, calculation_id } = await req.json();

    if (!user_email || !module_id) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const moduleNames = {
      steuer: 'Steuerberechnung',
      prognose: '10-Jahres-Prognose',
      pdf: 'Bank-PDF Export',
      bundle: 'Komplettpaket'
    };

    // Create notification
    const notification = await base44.asServiceRole.entities.UserNotification.create({
      type: 'premium_unlock',
      title: `Premium-Feature freigeschaltet!`,
      message: `Du hast ${moduleNames[module_id] || module_id} erfolgreich freigeschaltet. Viel Erfolg mit deiner Immobilien-Analyse!`,
      link: calculation_id ? `/ToolResult?data=${encodeURIComponent(JSON.stringify({ calculationId: calculation_id }))}` : '/Dashboard',
      priority: 'high',
      data: {
        module_id,
        calculation_id
      }
    });

    // Send email notification
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user_email,
        from_name: 'FinTuttO',
        subject: `Premium-Feature freigeschaltet: ${moduleNames[module_id]}`,
        body: `Hallo!

Du hast soeben ${moduleNames[module_id]} freigeschaltet. 

Deine Premium-Analyse wartet auf dich im Dashboard.

Viel Erfolg mit deiner Immobilien-Analyse!

Dein FinTuttO Team
        `
      });
    } catch (emailError) {
      console.error('Failed to send email:', emailError);
    }

    return Response.json({ success: true, notification });
  } catch (error) {
    console.error('Error creating premium notification:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
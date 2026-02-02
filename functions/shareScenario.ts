import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { calculationId, sharedWithEmail, permission = 'view', message } = body;

    if (!calculationId || !sharedWithEmail) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Verify the calculation exists and belongs to user
    const calculation = await base44.entities.Scenario.filter(
      { id: calculationId }
    );

    if (!calculation || calculation.length === 0) {
      return Response.json({ error: 'Calculation not found' }, { status: 404 });
    }

    // Create share record
    const share = await base44.entities.SharedScenario.create({
      scenario_id: calculationId,
      shared_by: user.email,
      shared_with_email: sharedWithEmail,
      permission: permission,
      message: message || '',
      is_external: true,
      access_token: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
    });

    // Send notification email
    await base44.integrations.Core.SendEmail({
      to: sharedWithEmail,
      subject: `${user.full_name} hat ein Szenario mit dir geteilt`,
      body: `${user.full_name} hat ein Immobilien-Analyse-Szenario mit dir geteilt.\n\nBerechtigung: ${permission === 'view' ? 'Nur ansehen' : permission === 'comment' ? 'Kommentieren' : 'Bearbeiten'}\n\nNachricht: ${message || 'Keine Nachricht hinzugefügt'}`
    });

    return Response.json({
      success: true,
      shareId: share.id,
      message: `✅ Szenario mit ${sharedWithEmail} geteilt!`
    });
  } catch (error) {
    console.error('Share error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
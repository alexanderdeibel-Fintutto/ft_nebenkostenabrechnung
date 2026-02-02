import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Verarbeitet Mieter-Einsprüche gegen NK-Abrechnung
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { statement_id, tenant_id, objection_text } = await req.json();

    // Speichere Einspruch
    await base44.asServiceRole.entities.DocumentComment.create({
      document_id: statement_id,
      comment_type: 'tenant_objection',
      content: objection_text,
      tenant_id,
      status: 'new'
    });

    // Sende Benachrichtigung an Admin
    await base44.integrations.Core.SendEmail({
      to: user.email, // Admin-Email sollte aus Settings kommen
      subject: `Neuer Mieter-Einspruch zu NK-Abrechnung ${statement_id}`,
      body: `Ein Mieter hat einen Einspruch eingereicht:\n\n${objection_text}`
    });

    return Response.json({ success: true });

  } catch (error) {
    console.error('Objection error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { crypto } from 'https://deno.land/std@0.208.0/crypto/mod.ts';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, tenantEmail } = await req.json();

    if (!documentId || !tenantEmail) {
      return Response.json(
        { error: 'documentId und tenantEmail erforderlich' },
        { status: 400 }
      );
    }

    // Get document
    const document = await base44.entities.Document.get(documentId);
    if (!document) {
      return Response.json({ error: 'Dokument nicht gefunden' }, { status: 404 });
    }

    // Generate unique token
    const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
    const token = Array.from(tokenBytes)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    // Set expiration: 30 days
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    // Update document with share info
    await base44.entities.Document.update(documentId, {
      shared_email: tenantEmail,
      access_token: token,
      access_status: 'pending_activation',
      access_expires_at: expiresAt.toISOString(),
      shared_at: new Date().toISOString()
    });

    // Generate share link
    const shareLink = `${new URL(req.url).origin}/ViewStatement?token=${token}`;

    // Send activation email
    await base44.integrations.Core.SendEmail({
      to: tenantEmail,
      subject: 'NK-Abrechnung - Aktivierungslink',
      body: `Hallo,\n\nIhre NK-Abrechnung wurde mit Ihnen geteilt. Klicken Sie auf den Link unten, um auf Ihre Abrechnung zuzugreifen:\n\n${shareLink}\n\nDieser Link verfällt in 30 Tagen.\n\nMit freundlichen Grüßen`
    });

    return Response.json({
      success: true,
      shareLink,
      expiresAt: expiresAt.toISOString()
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json(
      { error: error.message || 'Fehler beim Erstellen des Share-Links' },
      { status: 500 }
    );
  }
});
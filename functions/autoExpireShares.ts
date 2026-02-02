import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Automatically expires shares that have reached their expiry date
 * Runs hourly to check and mark expired shares
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Get all active shares with expiry date
    const expirations = await base44.asServiceRole.entities.ShareExpiration.filter({
      status: 'active'
    });

    const now = new Date();
    const expiredShares = expirations.filter(exp => 
      new Date(exp.expires_at) < now
    );

    console.log(`Found ${expiredShares.length} expired shares`);

    // Mark as expired and create audit log
    for (const exp of expiredShares) {
      await base44.asServiceRole.entities.ShareExpiration.update(exp.id, {
        status: 'expired'
      });

      // Log expiration
      await base44.asServiceRole.entities.AuditLog.create({
        event_type: 'share_expired',
        actor_email: 'system@base44.app',
        actor_role: 'admin',
        resource_type: 'share',
        resource_id: exp.share_id,
        action: 'auto_expire',
        status: 'success',
        metadata: {
          expiry_date: exp.expires_at,
          target_email: exp.target_email
        }
      });

      // Send notification email
      await base44.integrations.Core.SendEmail({
        to: exp.target_email,
        subject: `Zugriff auf Dokument abgelaufen`,
        body: `Der Zugriff auf das Dokument "${exp.document_name}" ist abgelaufen und steht nicht mehr zur Verfügung.`
      });
    }

    return Response.json({
      success: true,
      expiredCount: expiredShares.length
    });
  } catch (error) {
    console.error('Auto-expire error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});
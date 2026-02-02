import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Validates public share link access
 * Checks expiry, password, download limits
 */
Deno.serve(async (req) => {
  try {
    const { shareToken, password, clientIp } = await req.json();

    const base44 = createClientFromRequest(req);

    // Find share link
    const shares = await base44.asServiceRole.entities.PublicShareLink.filter({
      share_token: shareToken
    });

    if (!shares || shares.length === 0) {
      return Response.json(
        { error: 'Share link not found' },
        { status: 404 }
      );
    }

    const share = shares[0];

    // Check if active
    if (!share.is_active) {
      return Response.json(
        { error: 'Share link deactivated' },
        { status: 403 }
      );
    }

    // Check expiry
    if (share.expires_at && new Date(share.expires_at) < new Date()) {
      return Response.json(
        { error: 'Share link expired' },
        { status: 403 }
      );
    }

    // Check password
    if (share.is_password_protected) {
      if (!password) {
        return Response.json(
          { error: 'Password required' },
          { status: 401 }
        );
      }

      const encoder = new TextEncoder();
      const data = encoder.encode(password);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const passwordHash = Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

      if (passwordHash !== share.password_hash) {
        return Response.json(
          { error: 'Invalid password' },
          { status: 401 }
        );
      }
    }

    // Check download limit
    if (share.max_downloads && share.current_downloads >= share.max_downloads) {
      return Response.json(
        { error: 'Download limit reached' },
        { status: 403 }
      );
    }

    // Update access stats
    await base44.asServiceRole.entities.PublicShareLink.update(share.id, {
      access_count: (share.access_count || 0) + 1,
      last_accessed_at: new Date().toISOString()
    });

    // Log access
    await base44.asServiceRole.entities.AccessAuditLog.create({
      share_id: share.id,
      document_id: share.document_id,
      user_email: 'anonymous',
      action: 'view',
      resource_type: 'document',
      ip_address: clientIp,
      access_timestamp: new Date().toISOString(),
      status: 'success',
      metadata: {
        publicShare: true,
        passwordProtected: share.is_password_protected
      }
    });

    return Response.json({
      success: true,
      allowed: true,
      document: {
        id: share.document_id,
        allowPreview: share.allow_preview,
        allowDownload: share.allow_download
      }
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});
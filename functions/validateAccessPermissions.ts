import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Validates if a user has permission to access a shared document
 * Checks IP whitelist, time-based access, download limits, etc.
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { shareId, action, userIP } = await req.json();

    // Get share and permission data
    const shares = await base44.asServiceRole.entities.Document.filter({
      id: shareId
    });

    if (!shares || shares.length === 0) {
      return Response.json(
        { allowed: false, reason: 'Share not found' },
        { status: 404 }
      );
    }

    const share = shares[0];

    // Get permission details
    const permissions = await base44.asServiceRole.entities.SharePermission.filter({
      share_id: shareId
    });

    if (!permissions || permissions.length === 0) {
      return Response.json(
        { allowed: false, reason: 'No permissions found' },
        { status: 404 }
      );
    }

    const perm = permissions[0];
    const restrictions = perm.restrictions || {};

    // Check if share is expired
    if (share.access_expires_at && new Date(share.access_expires_at) < new Date()) {
      return Response.json({
        allowed: false,
        reason: 'Share expired'
      });
    }

    // Check IP whitelist
    if (restrictions.ip_whitelist && restrictions.ip_whitelist.length > 0) {
      if (!restrictions.ip_whitelist.includes(userIP)) {
        return Response.json({
          allowed: false,
          reason: 'IP address not whitelisted'
        });
      }
    }

    // Check time-based access
    if (restrictions.time_based_access) {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const dayOfWeek = now.getDay();

      // Check time range
      if (currentTime < restrictions.access_from_time || currentTime > restrictions.access_until_time) {
        return Response.json({
          allowed: false,
          reason: 'Access outside allowed hours'
        });
      }

      // Check allowed days
      if (restrictions.allowed_days && !restrictions.allowed_days.includes(dayOfWeek)) {
        return Response.json({
          allowed: false,
          reason: 'Access not allowed on this day'
        });
      }
    }

    // Check permission for action
    if (action === 'view' && !perm.can_view) {
      return Response.json({ allowed: false, reason: 'View permission denied' });
    }
    if (action === 'download' && !perm.can_download) {
      return Response.json({ allowed: false, reason: 'Download permission denied' });
    }
    if (action === 'edit' && !perm.can_edit) {
      return Response.json({ allowed: false, reason: 'Edit permission denied' });
    }

    // Check download limits
    if (action === 'download' && restrictions.max_downloads) {
      const logs = await base44.asServiceRole.entities.AccessAuditLog.filter({
        share_id: shareId,
        action: 'download'
      });

      if (logs.length >= restrictions.max_downloads) {
        return Response.json({
          allowed: false,
          reason: 'Download limit reached'
        });
      }
    }

    // Check daily download limit
    if (action === 'download' && restrictions.daily_download_limit) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const logs = await base44.asServiceRole.entities.AccessAuditLog.filter({
        share_id: shareId,
        action: 'download'
      });

      const todayDownloads = logs.filter(l => 
        new Date(l.access_timestamp) >= today
      ).length;

      if (todayDownloads >= restrictions.daily_download_limit) {
        return Response.json({
          allowed: false,
          reason: 'Daily download limit reached'
        });
      }
    }

    return Response.json({
      allowed: true,
      permissions: {
        can_view: perm.can_view,
        can_download: perm.can_download,
        can_edit: perm.can_edit,
        can_share: perm.can_share
      }
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});
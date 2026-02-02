import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Creates a public share link for a document
 * Supports password protection, expiry, and download limits
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      documentId,
      password,
      expiresIn = 30, // days
      maxDownloads = null,
      allowPreview = true,
      allowDownload = true
    } = await req.json();

    // Generate unique token
    const shareToken = generateToken();
    const shareUrl = `https://your-app.com/public/share/${shareToken}`;

    // Hash password if provided
    let passwordHash = null;
    if (password) {
      const encoder = new TextEncoder();
      const data = encoder.encode(password);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      passwordHash = Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    }

    // Calculate expiry date
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresIn);

    // Create public share link
    const publicShare = await base44.asServiceRole.entities.PublicShareLink.create({
      document_id: documentId,
      share_token: shareToken,
      share_url: shareUrl,
      is_password_protected: !!password,
      password_hash: passwordHash,
      expires_at: expiresAt.toISOString(),
      max_downloads: maxDownloads,
      allow_preview: allowPreview,
      allow_download: allowDownload,
      created_by: user.email
    });

    // Log action
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'share_created',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'share',
      resource_id: publicShare.id,
      action: 'create_public_link',
      status: 'success',
      metadata: {
        passwordProtected: !!password,
        maxDownloads,
        expiresIn
      }
    });

    return Response.json({
      success: true,
      shareLink: publicShare,
      shareUrl,
      message: 'Public share link erstellt'
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function generateToken() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}
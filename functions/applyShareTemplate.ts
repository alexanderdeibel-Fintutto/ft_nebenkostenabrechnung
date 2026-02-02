import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Applies a share template to one or more documents
 * Sets permissions, restrictions, and expiry based on template
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { templateId, documentIds, targetEmails } = await req.json();

    // Get template
    const templates = await base44.entities.ShareTemplate.filter({
      id: templateId
    });

    if (!templates || templates.length === 0) {
      return Response.json({ error: 'Template not found' }, { status: 404 });
    }

    const template = templates[0];
    const createdShares = [];

    // Apply template to each document-email combination
    for (const docId of documentIds) {
      for (const email of targetEmails) {
        // Create share
        const shareData = {
          document_id: docId,
          shared_email: email,
          access_status: 'pending_activation',
          shared_at: new Date().toISOString()
        };

        // Handle expiration
        if (template.expiration_setting !== 'never') {
          let days = 30;
          if (template.expiration_setting === '7days') days = 7;
          else if (template.expiration_setting === '90days') days = 90;
          else if (template.expiration_setting === 'custom') days = template.expiration_custom_days;

          const expiryDate = new Date();
          expiryDate.setDate(expiryDate.getDate() + days);
          shareData.access_expires_at = expiryDate.toISOString();
        }

        const share = await base44.asServiceRole.entities.Document.create(shareData);

        // Create permissions
        await base44.asServiceRole.entities.SharePermission.create({
          share_id: share.id,
          document_id: docId,
          target_email: email,
          permission_level: template.access_level,
          can_view: template.permissions.can_view,
          can_download: template.permissions.can_download,
          can_edit: template.permissions.can_edit,
          can_share: template.permissions.can_share,
          can_delete: template.permissions.can_delete
        });

        // Create expiration record if needed
        if (template.expiration_setting !== 'never') {
          await base44.asServiceRole.entities.ShareExpiration.create({
            share_id: share.id,
            document_id: docId,
            target_email: email,
            expires_at: shareData.access_expires_at,
            expiration_type: template.expiration_setting,
            status: 'active'
          });
        }

        createdShares.push(share.id);

        // Send notification if template specifies
        if (template.send_notification) {
          await base44.integrations.Core.SendEmail({
            to: email,
            subject: 'Dokument freigegeben',
            body: template.notification_message || 'Ein Dokument wurde mit Ihnen geteilt.'
          });
        }
      }
    }

    // Increment usage count
    await base44.asServiceRole.entities.ShareTemplate.update(templateId, {
      usage_count: (template.usage_count || 0) + createdShares.length
    });

    // Log action
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'share_created',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'share',
      resource_id: templateId,
      action: 'apply_template',
      status: 'success',
      metadata: {
        templateName: template.name,
        shareCount: createdShares.length,
        documentCount: documentIds.length,
        recipientCount: targetEmails.length
      }
    });

    return Response.json({
      success: true,
      createdShares: createdShares.length,
      message: `${createdShares.length} Freigaben erstellt`
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});
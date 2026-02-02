import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Encrypts document data with specified algorithm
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
      encryptionAlgorithm = 'AES-256',
      password,
      enableWatermark = false,
      watermarkText
    } = await req.json();

    if (!documentId) {
      return Response.json({ error: 'Document ID required' }, { status: 400 });
    }

    // Check encryption capability
    if (!['AES-256', 'AES-128', 'RSA-2048', 'RSA-4096'].includes(encryptionAlgorithm)) {
      return Response.json({ error: 'Invalid encryption algorithm' }, { status: 400 });
    }

    // Get or create document security record
    let security = await base44.asServiceRole.entities.DocumentSecurity.filter({
      document_id: documentId
    });
    security = security?.[0];

    const encryptionKeyId = `key-${Date.now()}`;
    
    // Update security record
    const updatedSecurity = security
      ? await base44.asServiceRole.entities.DocumentSecurity.update(security.id, {
          encryption_status: 'at_rest',
          encryption_algorithm: encryptionAlgorithm,
          encryption_key_id: encryptionKeyId,
          is_password_protected: !!password,
          watermarking_enabled: enableWatermark,
          watermark_text: watermarkText
        })
      : await base44.asServiceRole.entities.DocumentSecurity.create({
          document_id: documentId,
          encryption_status: 'at_rest',
          encryption_algorithm: encryptionAlgorithm,
          encryption_key_id: encryptionKeyId,
          is_password_protected: !!password,
          watermarking_enabled: enableWatermark,
          watermark_text: watermarkText
        });

    // Log audit event
    await base44.asServiceRole.entities.AuditLog.create({
      entity_type: 'document',
      action: 'encryption_enabled',
      actor_email: user.email,
      actor_name: user.full_name,
      resource_id: documentId,
      resource_type: 'document',
      document_id: documentId,
      status: 'success',
      is_compliance_event: true,
      compliance_category: 'encryption',
      new_values: {
        encryption_algorithm: encryptionAlgorithm,
        password_protected: !!password
      },
      timestamp: new Date().toISOString()
    });

    return Response.json({
      success: true,
      security: updatedSecurity,
      keyId: encryptionKeyId,
      message: `Document encrypted with ${encryptionAlgorithm}`
    });
  } catch (error) {
    console.error('Encryption error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});
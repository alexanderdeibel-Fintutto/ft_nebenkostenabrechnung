import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, integrationType } = await req.json();

    if (!documentId || !integrationType) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get document
    const docs = await base44.entities.PropertyDocument.filter({ id: documentId });
    if (!docs || docs.length === 0) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }
    const document = docs[0];

    // Get integration config
    const integrations = await base44.entities.DocumentIntegration.filter({
      integration_type: integrationType,
      is_active: true,
      sync_documents: true
    });

    if (!integrations || integrations.length === 0) {
      return Response.json({ error: 'Integration not configured' }, { status: 400 });
    }

    const integration = integrations[0];

    // Handle Google Drive
    if (integrationType === 'google_drive') {
      try {
        const accessToken = await base44.asServiceRole.connectors.getAccessToken('googledrive');
        
        // Create file metadata
        const fileMetadata = {
          name: document.file_name,
          mimeType: 'application/octet-stream'
        };

        // Upload to Google Drive
        const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`
          },
          body: JSON.stringify({
            metadata: fileMetadata,
            file: document.file_url
          })
        });

        if (!response.ok) {
          throw new Error(`Google Drive upload failed: ${response.statusText}`);
        }

        const result = await response.json();
        
        // Log success
        return Response.json({
          success: true,
          externalId: result.id,
          message: 'Document synced to Google Drive'
        });
      } catch (error) {
        throw new Error(`Google Drive sync failed: ${error.message}`);
      }
    }

    // Handle Dropbox (would need Dropbox API)
    if (integrationType === 'dropbox') {
      // Placeholder for Dropbox implementation
      return Response.json({
        success: true,
        message: 'Dropbox sync placeholder'
      });
    }

    return Response.json({ error: 'Unsupported integration type' }, { status: 400 });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
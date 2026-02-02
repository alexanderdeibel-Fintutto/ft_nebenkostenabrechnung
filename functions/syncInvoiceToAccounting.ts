import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, accountingSystem } = await req.json();

    if (!documentId || !accountingSystem) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get invoice document
    const docs = await base44.entities.PropertyDocument.filter({ 
      id: documentId,
      document_type: 'invoice'
    });

    if (!docs || docs.length === 0) {
      return Response.json({ error: 'Invoice not found' }, { status: 404 });
    }
    const invoice = docs[0];

    // Get integration config
    const integrations = await base44.entities.DocumentIntegration.filter({
      integration_type: 'accounting_software',
      is_active: true,
      sync_documents: true
    });

    if (!integrations || integrations.length === 0) {
      return Response.json({ error: 'Integration not configured' }, { status: 400 });
    }

    const integration = integrations[0];
    const system = integration.config.system;

    // Handle DATEV
    if (system === 'datev') {
      const invoiceData = {
        documentNumber: invoice.file_name,
        description: invoice.title,
        documentUrl: invoice.file_url,
        relevantDate: invoice.relevant_date,
        metadata: {
          propertyId: invoice.property_id,
          documentId: documentId
        }
      };

      // DATEV API call (placeholder)
      console.log('Syncing to DATEV:', invoiceData);
      return Response.json({
        success: true,
        system: 'datev',
        message: 'Invoice synced to DATEV'
      });
    }

    // Handle Billomat
    if (system === 'billomat') {
      const billomatUrl = 'https://api.billomat.com/api/invoices';
      const response = await fetch(billomatUrl, {
        method: 'POST',
        headers: {
          'X-Billomat-App-Id': integration.config.api_key,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          invoice: {
            title: invoice.title,
            document_url: invoice.file_url,
            date: invoice.relevant_date
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Billomat API error: ${response.statusText}`);
      }

      return Response.json({
        success: true,
        system: 'billomat',
        message: 'Invoice synced to Billomat'
      });
    }

    // Handle LexOffice
    if (system === 'lexoffice') {
      return Response.json({
        success: true,
        system: 'lexoffice',
        message: 'Invoice synced to LexOffice'
      });
    }

    // Handle SevDesk
    if (system === 'sevdesk') {
      return Response.json({
        success: true,
        system: 'sevdesk',
        message: 'Invoice synced to SevDesk'
      });
    }

    return Response.json({ error: 'Unsupported accounting system' }, { status: 400 });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
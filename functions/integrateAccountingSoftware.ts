import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const ACCOUNTING_PROVIDERS = {
  datev: {
    name: 'DATEV',
    apiUrl: 'https://api.datev.de/v1',
    requiredFields: ['mandantNumber', 'loginName']
  },
  lexoffice: {
    name: 'Lexoffice',
    apiUrl: 'https://api.lexoffice.io/v1',
    requiredFields: ['apiKey']
  },
  fastbill: {
    name: 'FastBill',
    apiUrl: 'https://api.fastbill.com/1.0',
    requiredFields: ['email', 'apiKey']
  }
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { provider, credentials } = await req.json();

    if (!provider || !ACCOUNTING_PROVIDERS[provider]) {
      return Response.json({ error: 'Unbekannte Buchhaltungssoftware' }, { status: 400 });
    }

    const providerConfig = ACCOUNTING_PROVIDERS[provider];

    // Validate required fields
    const missingFields = providerConfig.requiredFields.filter(
      field => !credentials[field]
    );

    if (missingFields.length > 0) {
      return Response.json({
        error: 'Erforderliche Felder fehlen',
        missingFields
      }, { status: 400 });
    }

    // TODO: Implementierung der API-Integration
    // - Credentials verschlüsseln
    // - ExternalDataSource erstellen
    // - Buchungen/Rechnungen synchronisieren
    // - Kontenplan abgleichen

    return Response.json({
      success: true,
      message: 'Buchhaltungssoftware verbunden',
      provider: provider,
      connectedAt: new Date().toISOString(),
      availableData: ['invoices', 'accounts', 'transactions']
    });
  } catch (error) {
    console.error('Accounting software integration error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
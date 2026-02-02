import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { fileUrl, format = 'json' } = body;

    if (!fileUrl) {
      return Response.json({ error: 'File URL required' }, { status: 400 });
    }

    // Extract data from file
    const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
      file_url: fileUrl,
      json_schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          inputs: { type: 'object' },
          results: { type: 'object' },
          property_address: { type: 'string' }
        }
      }
    });

    if (result.status === 'error') {
      return Response.json({ error: result.details }, { status: 400 });
    }

    // Import scenarios
    const scenarios = Array.isArray(result.output) ? result.output : [result.output];
    const imported = [];

    for (const scenario of scenarios) {
      try {
        const created = await base44.entities.Scenario.create({
          title: scenario.title || 'Importiertes Szenario',
          description: `Importiert von ${user.email}`,
          inputs: scenario.inputs,
          results: scenario.results,
          premiumResults: {},
          property_address: scenario.property_address,
          tags: ['imported'],
          is_favorite: false,
          is_archived: false
        });
        imported.push(created.id);
      } catch (err) {
        console.error('Scenario import error:', err);
      }
    }

    return Response.json({
      success: true,
      imported: imported.length,
      scenarioIds: imported
    });
  } catch (error) {
    console.error('Import error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
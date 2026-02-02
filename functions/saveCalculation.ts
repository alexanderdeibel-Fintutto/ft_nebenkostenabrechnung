import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, results, inputs, bundesland } = body;

    if (!title || !results || !inputs) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Save calculation to UserDocument entity
    const calculation = await base44.entities.UserDocument.create({
      source_app: 'mietrendite_rechner',
      source_type: 'calculator',
      document_type: 'calculation',
      title: title,
      description: description || `Mietrendite-Berechnung für ${inputs.kaufpreis}€ Kaufpreis`,
      input_data: {
        kaufpreis: inputs.kaufpreis,
        monatsmiete: inputs.monatsmiete || inputs.miete_kalt,
        bundesland: bundesland,
        ...inputs
      },
      result_data: results,
      status: 'active'
    });

    return Response.json({
      success: true,
      calculationId: calculation.id,
      message: '✅ Berechnung gespeichert!'
    });
  } catch (error) {
    console.error('Save calculation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
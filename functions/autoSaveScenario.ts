import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { calculationId, title, inputs, results, version = 1 } = body;

    if (!calculationId || !inputs || !results) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create version snapshot
    const versionSnapshot = await base44.entities.ScenarioVersion.create({
      scenario_id: calculationId,
      version_number: version,
      title: title || `Version ${version}`,
      description: `Auto-saved version ${version}`,
      inputs: inputs,
      results: results,
      premiumResults: {},
      property_address: inputs.address || 'Unknown',
      is_active: true
    });

    // Update main scenario
    await base44.entities.Scenario.update(calculationId, {
      title: title || 'Unbenannte Berechnung',
      inputs: inputs,
      results: results,
      description: `Zuletzt automatisch gespeichert: ${new Date().toLocaleString('de-DE')}`
    });

    return Response.json({
      success: true,
      versionId: versionSnapshot.id,
      versionNumber: version,
      message: `✅ Version ${version} auto-gespeichert`
    });
  } catch (error) {
    console.error('Auto-save error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
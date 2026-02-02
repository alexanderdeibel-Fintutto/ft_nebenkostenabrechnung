import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { calculationId } = body;

    if (!calculationId) {
      return Response.json({ error: 'Missing calculationId' }, { status: 400 });
    }

    // Load calculation from UserDocument entity
    const calculation = await base44.entities.UserDocument.get(calculationId);

    if (!calculation) {
      return Response.json({ error: 'Calculation not found' }, { status: 404 });
    }

    return Response.json({
      success: true,
      calculation: {
        id: calculation.id,
        title: calculation.title,
        description: calculation.description,
        inputs: calculation.input_data,
        results: calculation.result_data,
        createdAt: calculation.created_date,
        updatedAt: calculation.updated_date
      }
    });
  } catch (error) {
    console.error('Load calculation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
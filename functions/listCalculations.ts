import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { limit = 20, offset = 0 } = body;

    // List user's calculations from UserDocument entity
    const calculations = await base44.entities.UserDocument.filter({
      source_app: 'mietrendite_rechner',
      status: 'active'
    }, '-updated_date', limit, offset);

    return Response.json({
      success: true,
      calculations: calculations.map(calc => ({
        id: calc.id,
        title: calc.title,
        description: calc.description,
        createdAt: calc.created_date,
        updatedAt: calc.updated_date,
        kaufpreis: calc.input_data?.kaufpreis,
        bruttoRendite: calc.result_data?.bruttoRendite
      })),
      total: calculations.length
    });
  } catch (error) {
    console.error('List calculations error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
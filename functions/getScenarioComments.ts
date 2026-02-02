import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { calculationId, limit = 100 } = body;

    if (!calculationId) {
      return Response.json({ error: 'Missing calculation ID' }, { status: 400 });
    }

    const comments = await base44.entities.ScenarioComment.filter(
      { scenario_id: calculationId },
      '-created_date',
      limit
    );

    return Response.json({
      success: true,
      comments: comments.map(c => ({
        id: c.id,
        scenarioId: c.scenario_id,
        authorEmail: c.author_email,
        authorName: c.author_name,
        content: c.content,
        parentCommentId: c.parent_comment_id,
        isResolved: c.is_resolved,
        createdDate: c.created_date,
        updatedDate: c.updated_date
      })),
      total: comments.length
    });
  } catch (error) {
    console.error('Get comments error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
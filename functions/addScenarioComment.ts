import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { calculationId, content, parentCommentId } = body;

    if (!calculationId || !content) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const comment = await base44.entities.ScenarioComment.create({
      scenario_id: calculationId,
      author_email: user.email,
      author_name: user.full_name,
      content: content,
      parent_comment_id: parentCommentId || null,
      is_resolved: false,
      mentioned_users: []
    });

    return Response.json({
      success: true,
      commentId: comment.id,
      comment: {
        id: comment.id,
        authorEmail: user.email,
        authorName: user.full_name,
        content: content,
        createdDate: comment.created_date
      }
    });
  } catch (error) {
    console.error('Add comment error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
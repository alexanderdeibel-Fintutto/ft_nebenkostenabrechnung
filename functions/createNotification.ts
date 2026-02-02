import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { type, title, message, link, priority = 'medium', data } = await req.json();

    // Create notification
    const notification = await base44.asServiceRole.entities.UserNotification.create({
      type,
      title,
      message,
      link,
      priority,
      data,
      is_read: false
    });

    // Optional: Send email notification if high priority
    if (priority === 'high') {
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: user.email,
          from_name: 'FinTuttO',
          subject: title,
          body: message
        });
      } catch (emailError) {
        console.error('Failed to send email notification:', emailError);
      }
    }

    return Response.json({ success: true, notification });
  } catch (error) {
    console.error('Error creating notification:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
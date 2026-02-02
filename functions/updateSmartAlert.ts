import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { id, isActive, notifyEmail, notifyInApp } = body;

    if (!id) {
      return Response.json({ error: 'Missing alert id' }, { status: 400 });
    }

    const updateData = {};
    if (isActive !== undefined) updateData.is_active = isActive;
    if (notifyEmail !== undefined) updateData.notify_email = notifyEmail;
    if (notifyInApp !== undefined) updateData.notify_in_app = notifyInApp;

    await base44.entities.SmartAlert.update(id, updateData);

    return Response.json({
      success: true,
      message: '✅ Alert aktualisiert'
    });
  } catch (error) {
    console.error('Update alert error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
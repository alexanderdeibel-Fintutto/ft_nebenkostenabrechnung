import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const body = await req.json();
    const { event_id, action, conversion_value } = body;

    if (!event_id || !action) {
      return Response.json({ error: 'event_id and action required' }, { status: 400 });
    }

    const updateData = {};

    switch (action) {
      case 'click':
        updateData.clicked = true;
        updateData.clicked_at = new Date().toISOString();
        break;
      
      case 'dismiss':
        updateData.dismissed = true;
        updateData.dismissed_at = new Date().toISOString();
        break;
      
      case 'convert':
        updateData.converted = true;
        updateData.converted_at = new Date().toISOString();
        if (conversion_value) {
          updateData.conversion_value = conversion_value;
        }
        break;
      
      default:
        return Response.json({ error: 'Invalid action' }, { status: 400 });
    }

    await base44.entities.CrossSellEvent.update(event_id, updateData);

    // Bei Conversion auch UserContext aktualisieren
    if (action === 'convert') {
      try {
        const user = await base44.auth.me();
        if (user) {
          const contexts = await base44.entities.UserContext.filter({ user_id: user.id });
          if (contexts[0]) {
            const currentLTV = contexts[0].lifetime_value || 0;
            await base44.entities.UserContext.update(contexts[0].id, {
              lifetime_value: currentLTV + (conversion_value || 0)
            });
          }
        }
      } catch (e) {
        // Ignorieren wenn kein User
      }
    }

    return Response.json({ success: true, action });

  } catch (error) {
    console.error('Track CrossSell Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      moduleId,
      price,
      paymentMethod,
      stripeSessionId,
      calculationId,
      tier = null,
      billingInterval = 'once',
      source = 'tool_purchase',
      crossSellEventId = null
    } = await req.json();

    if (!moduleId || !price) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Speichere Purchase in der Datenbank
    const purchase = await base44.asServiceRole.entities.ToolPurchase.create({
      user_id: user.id,
      user_email: user.email,
      module_id: moduleId,
      price: parseFloat(price),
      payment_method: paymentMethod || 'stripe',
      stripe_session_id: stripeSessionId,
      calculation_id: calculationId,
      status: 'completed',
      purchased_at: new Date().toISOString(),
      tier,
      billing_interval: billingInterval,
      source,
      cross_sell_event_id: crossSellEventId
    });

    // Sende Bestätigungs-E-Mail
    await base44.functions.invoke('sendPurchaseConfirmation', {
      userEmail: user.email,
      userName: user.full_name,
      moduleId,
      price,
      purchaseId: purchase.id
    });

    return Response.json({
      success: true,
      purchaseId: purchase.id,
      message: 'Purchase recorded successfully'
    });
  } catch (error) {
    console.error('Error recording purchase:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
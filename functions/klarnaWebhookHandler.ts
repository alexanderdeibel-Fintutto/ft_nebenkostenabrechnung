import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const event = await req.json();
    const base44 = createClientFromRequest(req);

    if (event.event_type === 'order.confirmed') {
      const order = event.data;
      
      // Record purchase
      await base44.asServiceRole.entities.ToolPurchase.create({
        user_email: order.customer?.email_address,
        module_id: 'CALC_PREMIUM',
        price: order.order_amount / 100,
        payment_method: 'klarna',
        status: 'completed',
        purchased_at: new Date().toISOString()
      });

      // Send confirmation email
      await base44.integrations.Core.SendEmail({
        to: order.customer?.email_address,
        subject: '✅ Bestellung bestätigt - Klarna',
        body: `Vielen Dank für deine Bestellung!\n\nDein Premium-Paket ist sofort verfügbar.`
      });

      return Response.json({ received: true });
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('Klarna webhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
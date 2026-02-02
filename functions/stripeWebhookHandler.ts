import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@17.0.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
const WEBHOOK_SECRET = Deno.env.get('STRIPE_WEBHOOK_SECRET');

Deno.serve(async (req) => {
  try {
    // Get the signature header
    const signature = req.headers.get('stripe-signature');
    const body = await req.text();

    if (!signature || !WEBHOOK_SECRET) {
      return Response.json({ error: 'Missing signature or secret' }, { status: 400 });
    }

    // Verify the event
    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(
        body,
        signature,
        WEBHOOK_SECRET
      );
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return Response.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    // Handle checkout.session.completed
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const userEmail = session.customer_email;
      const productKey = session.metadata?.productKey;

      if (!userEmail || !productKey) {
        console.error('Missing metadata in session:', session);
        return Response.json({ error: 'Missing metadata' }, { status: 400 });
      }

      // Record the purchase
      await base44.asServiceRole.entities.ToolPurchase.create({
        user_email: userEmail,
        module_id: productKey,
        price: (session.amount_total || 0) / 100,
        payment_method: 'stripe',
        stripe_session_id: session.id,
        status: 'completed',
        purchased_at: new Date().toISOString()
      });

      // Send confirmation email
      await base44.integrations.Core.SendEmail({
        to: userEmail,
        subject: '✅ Kauf bestätigt - ' + session.metadata?.productKey,
        body: `Vielen Dank für deinen Kauf!\n\nDein Produkt wurde freigeschaltet und ist sofort verfügbar.`
      });

      return Response.json({ received: true });
    }

    // Handle payment_intent.payment_failed
    if (event.type === 'payment_intent.payment_failed') {
      const paymentIntent = event.data.object;
      console.error('Payment failed:', paymentIntent);

      return Response.json({ received: true });
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
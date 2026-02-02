import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';
import Stripe from 'npm:stripe@14.0.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const supabase = createClient(supabaseUrl, supabaseKey);

Deno.serve(async (req) => {
  try {
    // Stripe webhook signature verification
    const signature = req.headers.get('stripe-signature');
    const body = await req.text();
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');

    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    } catch (error) {
      return Response.json({ error: 'Invalid signature' }, { status: 400 });
    }

    if (event.type === 'invoice.payment_failed') {
      const invoice = event.data.object;
      const customer = await stripe.customers.retrieve(invoice.customer);

      // Update subscription status to payment_failed
      await supabase
        .from('premium_purchases')
        .update({ status: 'failed' })
        .eq('stripe_customer_id', invoice.customer);

      // Send dunning email
      const base44 = createClientFromRequest(req);
      await base44.integrations.Core.SendEmail({
        to: customer.email,
        subject: '⚠️ Zahlungsmethode fehlgeschlagen - Premium Zugang endet',
        body: `Hallo,\n\ndeine letzte Zahlungsmethode konnte nicht verarbeitet werden.\n\nDein Premium-Zugang wird in 7 Tagen deaktiviert, wenn nicht aktualisiert.\n\n→ Zahlungsmethode aktualisieren: [LINK]\n\nIf you have questions, contact support@nk-abrechnung.de`
      });

      // Schedule retry in 3 days
      // In production: use scheduled automation to retry payment
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('Payment failed handler error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
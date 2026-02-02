import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';
import Stripe from 'npm:stripe@14.0.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const supabase = createClient(supabaseUrl, supabaseKey);

Deno.serve(async (req) => {
  try {
    const signature = req.headers.get('stripe-signature');
    const body = await req.text();
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');

    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    } catch (error) {
      return Response.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    switch (event.type) {
      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        const customer = await stripe.customers.retrieve(subscription.customer);

        // Update subscription in DB
        await supabase
          .from('premium_purchases')
          .update({
            stripe_subscription_id: subscription.id,
            status: subscription.status === 'active' ? 'active' : 'cancelled',
            expires_at: new Date(subscription.current_period_end * 1000).toISOString()
          })
          .eq('stripe_customer_id', subscription.customer);

        break;
      }

      case 'invoice.paid': {
        const invoice = event.data.object;
        const customer = await stripe.customers.retrieve(invoice.customer);

        // Update payment status
        await supabase
          .from('premium_purchases')
          .update({ status: 'active' })
          .eq('stripe_customer_id', invoice.customer);

        // Send invoice email
        await base44.integrations.Core.SendEmail({
          to: customer.email,
          subject: `✅ Zahlung eingegangen - Rechnung #${invoice.number}`,
          body: `Vielen Dank! Deine Zahlung von €${(invoice.amount_paid / 100).toFixed(2)} wurde erhalten.`
        });

        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        const customer = await stripe.customers.retrieve(invoice.customer);

        // Mark as failed
        await supabase
          .from('premium_purchases')
          .update({ status: 'failed' })
          .eq('stripe_customer_id', invoice.customer);

        // Send dunning email
        await base44.integrations.Core.SendEmail({
          to: customer.email,
          subject: '⚠️ Zahlungsmethode konnte nicht verarbeitet werden',
          body: 'Deine letzte Zahlung ist fehlgeschlagen. Bitte update deine Zahlungsmethode um Premium Zugang zu behalten.'
        });

        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;

        // Cancel subscription
        await supabase
          .from('premium_purchases')
          .update({ 
            status: 'cancelled',
            cancelled_at: new Date().toISOString()
          })
          .eq('stripe_subscription_id', subscription.id);

        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object;
        const customer = await stripe.customers.retrieve(charge.customer);

        // Log refund
        await supabase
          .from('premium_purchases')
          .update({ status: 'refunded' })
          .eq('stripe_customer_id', charge.customer);

        // Send refund email
        await base44.integrations.Core.SendEmail({
          to: customer.email,
          subject: '💰 Rückerstattung verarbeitet',
          body: `Eine Rückerstattung von €${(charge.amount_refunded / 100).toFixed(2)} wurde verarbeitet.`
        });

        break;
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
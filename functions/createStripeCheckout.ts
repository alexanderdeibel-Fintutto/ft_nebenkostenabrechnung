import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@14.0.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
const appUrl = Deno.env.get('APP_URL') || 'https://nk-abrechnung.de';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      email,
      tier = 'premium',
      billing_cycle = 'monthly',
      success_url = `${appUrl}/billing-success`,
      cancel_url = `${appUrl}/pricing`
    } = await req.json();

    // Define product prices
    const priceIds = {
      'premium-monthly': 'price_1QvHxH2OXcM1w1w1w1w1w1w1', // Replace with real Stripe price ID
      'premium-yearly': 'price_1QvHxH2OXcM1w1w1w1w1w1w2'   // Replace with real Stripe price ID
    };

    const priceId = priceIds[`${tier}-${billing_cycle}`];
    if (!priceId) {
      return Response.json({ error: 'Invalid tier or billing cycle' }, { status: 400 });
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'sepa_debit', 'ideal'],
      line_items: [
        {
          price: priceId,
          quantity: 1
        }
      ],
      mode: 'subscription',
      success_url: success_url,
      cancel_url: cancel_url,
      customer_email: email,
      metadata: {
        user_email: email,
        tier: tier,
        billing_cycle: billing_cycle
      },
      subscription_data: {
        metadata: {
          user_email: email
        }
      }
    });

    return Response.json({
      success: true,
      checkout_url: session.url,
      session_id: session.id
    });
  } catch (error) {
    console.error('Stripe checkout error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});
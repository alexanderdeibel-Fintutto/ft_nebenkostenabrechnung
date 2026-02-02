import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';
import Stripe from 'npm:stripe@14.0.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const supabase = createClient(supabaseUrl, supabaseKey);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user?.role || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const {
      charge_id,
      amount_cents,
      reason = 'requested_by_customer'
    } = await req.json();

    if (!charge_id) {
      return Response.json({ error: 'charge_id required' }, { status: 400 });
    }

    // Create refund via Stripe
    const refund = await stripe.refunds.create({
      charge: charge_id,
      amount: amount_cents,
      reason: reason,
      metadata: {
        processed_by: user.email,
        processed_at: new Date().toISOString()
      }
    });

    // Log refund
    await supabase
      .from('premium_purchases')
      .update({ status: 'refunded' })
      .eq('stripe_customer_id', refund.charge);

    // Send refund confirmation
    const customer = await stripe.customers.retrieve(refund.customer);
    await base44.integrations.Core.SendEmail({
      to: customer.email,
      subject: '✅ Rückerstattung verarbeitet',
      body: `Deine Rückerstattung von €${(amount_cents / 100).toFixed(2)} wurde genehmigt und wird in 3-5 Tagen auf dein Konto überwiesen.\n\nReferenznummer: ${refund.id}`
    });

    return Response.json({
      success: true,
      refund_id: refund.id,
      amount: amount_cents / 100,
      status: refund.status
    });
  } catch (error) {
    console.error('Refund processing error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});
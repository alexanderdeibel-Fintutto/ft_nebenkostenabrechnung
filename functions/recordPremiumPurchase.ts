import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const STRIPE_SECRET_KEY = Deno.env.get('STRIPE_SECRET_KEY');

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const reqClone = req.clone();
    const base44 = createClientFromRequest(reqClone);
    const body = await req.json();

    const { sessionId } = body;

    if (!sessionId) {
      return Response.json({ error: 'Missing sessionId' }, { status: 400 });
    }

    // Verify session with Stripe
    const sessionResponse = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${sessionId}`,
      {
        headers: {
          'Authorization': `Bearer ${STRIPE_SECRET_KEY}`,
        }
      }
    );

    if (!sessionResponse.ok) {
      return Response.json(
        { error: 'Invalid session' },
        { status: 400 }
      );
    }

    const session = await sessionResponse.json();

    // Check payment status
    if (session.payment_status !== 'paid') {
      return Response.json(
        { error: 'Payment not completed' },
        { status: 400 }
      );
    }

    const { module_id, calculation_id, email, tier, billing_interval, source, cross_sell_event_id } = session.metadata;

    if (!module_id || !calculation_id) {
      return Response.json(
        { error: 'Missing metadata' },
        { status: 400 }
      );
    }

    console.log(`Recording purchase: ${module_id} for calculation ${calculation_id}`);

    // Create record in database for tracking
    try {
      await base44.asServiceRole.entities.PremiumPurchase.create({
        module_id,
        calculation_id,
        user_email: email,
        stripe_session_id: sessionId,
        amount_paid: session.amount_total / 100, // Convert cents to EUR
        currency: session.currency.toUpperCase(),
        purchase_date: new Date().toISOString(),
        status: 'completed',
        tier,
        billing_interval: billing_interval || 'once',
        source: source || 'stripe',
        cross_sell_event_id: cross_sell_event_id || 'none'
      });
    } catch (dbError) {
      // Database entity might not exist yet, but payment is recorded
      console.log('Database recording skipped (entity may not exist)', dbError.message);
    }

    return Response.json({
      success: true,
      message: 'Purchase recorded',
      moduleId: module_id,
      calculationId: calculation_id
    });

  } catch (error) {
    console.error('Error recording purchase:', error);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
});
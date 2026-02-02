import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const STRIPE_SECRET_KEY = Deno.env.get('STRIPE_SECRET_KEY');

const PREMIUM_MODULES = {
  steuer: {
    name: 'Steuerberechnung',
    price: 4.99,
    stripe_price_id: 'price_premium_steuer_single'
  },
  prognose: {
    name: '10-Jahres-Prognose',
    price: 4.99,
    stripe_price_id: 'price_premium_prognose_single'
  },
  pdf: {
    name: 'Bank-PDF Export',
    price: 2.99,
    stripe_price_id: 'price_premium_pdf_single'
  },
  bundle: {
    name: 'Komplett-Paket',
    price: 9.99,
    stripe_price_id: 'price_premium_bundle_all'
  }
};

Deno.serve(async (req) => {
  try {
    // Only POST allowed
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const reqClone = req.clone();
    const base44 = createClientFromRequest(reqClone);
    const body = await req.json();

    const { 
      moduleId, 
      email, 
      calculationId, 
      successUrl, 
      cancelUrl, 
      metadata: clientMetadata,
      source = 'tool_checkout',
      crossSellEventId = null
    } = body;

    if (!moduleId || !email || !calculationId) {
      return Response.json(
        { error: 'Missing required fields: moduleId, email, calculationId' },
        { status: 400 }
      );
    }

    const module = PREMIUM_MODULES[moduleId];
    if (!module) {
      return Response.json({ error: `Invalid module: ${moduleId}` }, { status: 400 });
    }

    // Create Stripe checkout session
    const finalSuccessUrl = successUrl || `${req.headers.get('origin') || 'https://tools.fintutto.de'}/Tool?success=true&session_id={CHECKOUT_SESSION_ID}`;
    const finalCancelUrl = cancelUrl || `${req.headers.get('origin') || 'https://tools.fintutto.de'}/Tool?canceled=true`;

    const params = new URLSearchParams({
      'success_url': finalSuccessUrl,
      'cancel_url': finalCancelUrl,
      'line_items[0][price]': module.stripe_price_id,
      'line_items[0][quantity]': '1',
      'mode': 'payment',
      'customer_email': email,
      'metadata[module_id]': moduleId,
      'metadata[calculation_id]': calculationId,
      'metadata[email]': email,
      'metadata[source]': source,
      'metadata[cross_sell_event_id]': crossSellEventId || 'none'
    });

    // Add client metadata
    if (clientMetadata) {
      Object.entries(clientMetadata).forEach(([key, value]) => {
        params.append(`metadata[${key}]`, String(value));
      });
    }

    const checkoutSession = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params
    });

    if (!checkoutSession.ok) {
      const error = await checkoutSession.text();
      console.error('Stripe error:', error);
      return Response.json(
        { error: 'Failed to create checkout session' },
        { status: 500 }
      );
    }

    const session = await checkoutSession.json();

    // Log the checkout initiation (optional)
    console.log(`Checkout created for ${moduleId} (${calculationId})`);

    return Response.json({
      success: true,
      checkoutUrl: session.url,
      sessionId: session.id
    });

  } catch (error) {
    console.error('Error creating checkout:', error);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
});
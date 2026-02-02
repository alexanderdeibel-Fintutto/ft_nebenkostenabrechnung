import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const KLARNA_USERNAME = Deno.env.get('KLARNA_USERNAME');
const KLARNA_PASSWORD = Deno.env.get('KLARNA_PASSWORD');
const KLARNA_API_BASE = Deno.env.get('KLARNA_MODE') === 'live'
  ? 'https://api.klarna.com'
  : 'https://api.playground.klarna.com';

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const base44 = createClientFromRequest(req);
    const body = await req.json();

    const { authorizationToken } = body;

    if (!authorizationToken) {
      return Response.json({ error: 'Missing authorizationToken' }, { status: 400 });
    }

    console.log(`Authorizing Klarna order with token: ${authorizationToken}`);

    // Klarna Basic Auth
    const auth = btoa(`${KLARNA_USERNAME}:${KLARNA_PASSWORD}`);

    // Create order authorization
    const authResponse = await fetch(
      `${KLARNA_API_BASE}/payments/v1/authorizations/${authorizationToken}/order`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          auto_capture: true // Automatically capture payment
        })
      }
    );

    if (!authResponse.ok) {
      const error = await authResponse.text();
      console.error('Klarna authorization error:', error);
      return Response.json({
        error: 'Failed to authorize Klarna order',
        details: error
      }, { status: 500 });
    }

    const orderData = await authResponse.json();

    console.log(`Klarna order authorized: ${orderData.order_id}`);

    // Extract metadata
    const merchantData = orderData.merchant_data 
      ? JSON.parse(orderData.merchant_data)
      : null;

    if (merchantData) {
      const { module_id, calculation_id, email, supabase_user_id } = merchantData;

      if (module_id && calculation_id && email) {
        // Unlock premium module
        await base44.asServiceRole.functions.invoke('unlockPremiumModule', {
          moduleId: module_id,
          calculationId: calculation_id,
          userEmail: email,
          supabaseUserId: supabase_user_id,
          paymentMethod: 'klarna',
          providerId: orderData.order_id,
          paymentIntentId: authorizationToken,
          amountPaid: orderData.order_amount / 100, // Convert cents to EUR
          currency: orderData.purchase_currency
        });

        console.log(`Module unlocked for Klarna order ${orderData.order_id}`);
      }
    }

    return Response.json({
      success: true,
      orderId: orderData.order_id,
      fraud_status: orderData.fraud_status,
      redirect_url: orderData.redirect_url
    });

  } catch (error) {
    console.error('Error authorizing Klarna order:', error);
    return Response.json({
      error: error.message || 'Internal server error'
    }, { status: 500 });
  }
});
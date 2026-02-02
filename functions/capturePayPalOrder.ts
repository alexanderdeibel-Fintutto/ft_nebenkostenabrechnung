import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const PAYPAL_CLIENT_ID = Deno.env.get('PAYPAL_CLIENT_ID');
const PAYPAL_CLIENT_SECRET = Deno.env.get('PAYPAL_CLIENT_SECRET');
const PAYPAL_API_BASE = Deno.env.get('PAYPAL_MODE') === 'live'
  ? 'https://api-m.paypal.com'
  : 'https://api-m.sandbox.paypal.com';

async function getPayPalAccessToken() {
  const auth = btoa(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`);
  
  const response = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });

  if (!response.ok) {
    throw new Error('Failed to get PayPal access token');
  }

  const data = await response.json();
  return data.access_token;
}

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const base44 = createClientFromRequest(req);
    const body = await req.json();

    const { orderId } = body;

    if (!orderId) {
      return Response.json({ error: 'Missing orderId' }, { status: 400 });
    }

    console.log(`Capturing PayPal order: ${orderId}`);

    // Get PayPal access token
    const accessToken = await getPayPalAccessToken();

    // Capture the order
    const captureResponse = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${orderId}/capture`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!captureResponse.ok) {
      const error = await captureResponse.text();
      console.error('PayPal capture error:', error);
      return Response.json({
        error: 'Failed to capture PayPal order',
        details: error
      }, { status: 500 });
    }

    const captureData = await captureResponse.json();

    if (captureData.status !== 'COMPLETED') {
      console.error('Order not completed:', captureData.status);
      return Response.json({
        error: 'Payment not completed',
        status: captureData.status
      }, { status: 400 });
    }

    console.log(`PayPal order captured successfully: ${orderId}`);

    // Extract metadata and unlock module
    const customId = captureData.purchase_units?.[0]?.custom_id;
    if (customId) {
      try {
        const metadata = JSON.parse(customId);
        const { 
          module_id, 
          calculation_id, 
          email, 
          supabase_user_id,
          tier,
          billingInterval,
          source,
          crossSellEventId
        } = metadata;

        if (module_id && calculation_id && email) {
          // Unlock premium module
          await base44.asServiceRole.functions.invoke('unlockPremiumModule', {
            moduleId: module_id,
            calculationId: calculation_id,
            userEmail: email,
            supabaseUserId: supabase_user_id,
            paymentMethod: 'paypal',
            providerId: orderId,
            paymentIntentId: captureData.purchase_units[0].payments.captures[0].id,
            amountPaid: parseFloat(captureData.purchase_units[0].amount.value),
            currency: captureData.purchase_units[0].amount.currency_code,
            tier,
            billingInterval,
            source,
            crossSellEventId
          });
        }
      } catch (unlockError) {
        console.error('Failed to unlock module:', unlockError);
        // Don't fail the capture if unlock fails
      }
    }

    return Response.json({
      success: true,
      orderId: orderId,
      status: captureData.status,
      captureId: captureData.purchase_units[0].payments.captures[0].id
    });

  } catch (error) {
    console.error('Error capturing PayPal order:', error);
    return Response.json({
      error: error.message || 'Internal server error'
    }, { status: 500 });
  }
});
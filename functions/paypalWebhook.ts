import { createClient } from 'npm:@base44/sdk@0.8.6';

const PAYPAL_CLIENT_ID = Deno.env.get('PAYPAL_CLIENT_ID');
const PAYPAL_CLIENT_SECRET = Deno.env.get('PAYPAL_CLIENT_SECRET');
const PAYPAL_WEBHOOK_ID = Deno.env.get('PAYPAL_WEBHOOK_ID');
const PAYPAL_API_BASE = Deno.env.get('PAYPAL_MODE') === 'live'
  ? 'https://api-m.paypal.com'
  : 'https://api-m.sandbox.paypal.com';
const BASE44_APP_ID = Deno.env.get('BASE44_APP_ID');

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

async function verifyWebhookSignature(body, headers) {
  if (!PAYPAL_WEBHOOK_ID) {
    console.warn('PAYPAL_WEBHOOK_ID not set - skipping signature verification');
    return true; // In development
  }

  const accessToken = await getPayPalAccessToken();

  const verifyResponse = await fetch(`${PAYPAL_API_BASE}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      transmission_id: headers.get('paypal-transmission-id'),
      transmission_time: headers.get('paypal-transmission-time'),
      cert_url: headers.get('paypal-cert-url'),
      auth_algo: headers.get('paypal-auth-algo'),
      transmission_sig: headers.get('paypal-transmission-sig'),
      webhook_id: PAYPAL_WEBHOOK_ID,
      webhook_event: body
    })
  });

  if (!verifyResponse.ok) {
    console.error('Webhook verification failed');
    return false;
  }

  const result = await verifyResponse.json();
  return result.verification_status === 'SUCCESS';
}

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const bodyText = await req.text();
    const body = JSON.parse(bodyText);

    // Verify webhook signature
    const isValid = await verifyWebhookSignature(body, req.headers);
    if (!isValid) {
      console.error('Invalid webhook signature');
      return Response.json({ error: 'Invalid signature' }, { status: 401 });
    }

    console.log(`PayPal webhook event: ${body.event_type}`);

    const base44 = createClient({
      appId: BASE44_APP_ID,
      serviceRoleKey: Deno.env.get('BASE44_SERVICE_ROLE_KEY') || 'dummy'
    });

    switch (body.event_type) {
      case 'CHECKOUT.ORDER.APPROVED': {
        const order = body.resource;
        console.log(`Order approved: ${order.id}`);
        break;
      }

      case 'PAYMENT.CAPTURE.COMPLETED': {
        const capture = body.resource;
        console.log(`Payment captured: ${capture.id}`);

        // Extract metadata from custom_id
        const purchaseUnit = capture.supplementary_data?.related_ids;
        if (!purchaseUnit) {
          console.error('No purchase unit data found');
          return Response.json({ error: 'Invalid webhook data' }, { status: 400 });
        }

        // Get order details to extract custom_id
        const accessToken = await getPayPalAccessToken();
        const orderId = purchaseUnit.order_id;
        
        const orderResponse = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${orderId}`, {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        });

        if (!orderResponse.ok) {
          console.error('Failed to fetch order details');
          return Response.json({ error: 'Failed to fetch order' }, { status: 500 });
        }

        const orderDetails = await orderResponse.json();
        const customId = orderDetails.purchase_units?.[0]?.custom_id;

        if (!customId) {
          console.error('No custom_id in order');
          return Response.json({ error: 'Missing metadata' }, { status: 400 });
        }

        const metadata = JSON.parse(customId);
        const { module_id, calculation_id, email, supabase_user_id } = metadata;

        if (!module_id || !calculation_id || !email) {
          console.error('Invalid metadata:', metadata);
          return Response.json({ error: 'Invalid metadata' }, { status: 400 });
        }

        // Unlock premium module
        const unlockResponse = await base44.asServiceRole.functions.invoke('unlockPremiumModule', {
          moduleId: module_id,
          calculationId: calculation_id,
          userEmail: email,
          supabaseUserId: supabase_user_id,
          paymentMethod: 'paypal',
          providerId: orderId,
          paymentIntentId: capture.id,
          amountPaid: parseFloat(capture.amount.value),
          currency: capture.amount.currency_code
        });

        if (!unlockResponse.data?.success) {
          console.error('Failed to unlock module:', unlockResponse.data);
          return Response.json({
            error: 'Unlock failed',
            details: unlockResponse.data
          }, { status: 500 });
        }

        console.log(`Module unlocked: ${unlockResponse.data.purchaseId}`);
        break;
      }

      case 'PAYMENT.CAPTURE.DENIED':
      case 'PAYMENT.CAPTURE.REFUNDED': {
        const capture = body.resource;
        console.log(`Payment ${body.event_type}: ${capture.id}`);

        // Find and update purchase record
        const purchases = await base44.asServiceRole.entities.PremiumPurchase.filter({
          paypal_order_id: capture.supplementary_data?.related_ids?.order_id
        });

        if (purchases && purchases.length > 0) {
          const newStatus = body.event_type === 'PAYMENT.CAPTURE.REFUNDED' ? 'refunded' : 'failed';
          await base44.asServiceRole.entities.PremiumPurchase.update(purchases[0].id, {
            status: newStatus,
            ...(newStatus === 'refunded' && { refund_date: new Date().toISOString() })
          });
        }
        break;
      }

      default:
        console.log(`Unhandled PayPal event: ${body.event_type}`);
    }

    return Response.json({ received: true, eventType: body.event_type });

  } catch (error) {
    console.error('PayPal webhook error:', error);
    return Response.json({
      error: 'Webhook processing failed',
      details: error.message
    }, { status: 500 });
  }
});
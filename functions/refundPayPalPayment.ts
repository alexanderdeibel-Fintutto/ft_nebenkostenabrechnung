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
    
    // Check admin permission
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const { orderId, purchaseId } = body;

    if (!orderId || !purchaseId) {
      return Response.json({
        error: 'Missing orderId or purchaseId'
      }, { status: 400 });
    }

    console.log(`Refunding PayPal order: ${orderId}`);

    const accessToken = await getPayPalAccessToken();

    // Get order details to find capture ID
    const orderResponse = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${orderId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!orderResponse.ok) {
      throw new Error('Failed to fetch PayPal order details');
    }

    const orderData = await orderResponse.json();
    const captureId = orderData.purchase_units?.[0]?.payments?.captures?.[0]?.id;

    if (!captureId) {
      throw new Error('No capture ID found in order');
    }

    // Create refund
    const refundResponse = await fetch(
      `${PAYPAL_API_BASE}/v2/payments/captures/${captureId}/refund`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      }
    );

    if (!refundResponse.ok) {
      const error = await refundResponse.text();
      throw new Error(`PayPal refund failed: ${error}`);
    }

    const refundData = await refundResponse.json();

    if (refundData.status === 'COMPLETED') {
      // Update purchase record
      await base44.asServiceRole.entities.PremiumPurchase.update(purchaseId, {
        status: 'refunded',
        refund_date: new Date().toISOString(),
        refund_reason: 'Admin-initiated refund'
      });

      console.log(`PayPal refund successful: ${refundData.id}`);

      return Response.json({
        success: true,
        refundId: refundData.id,
        amount: parseFloat(refundData.amount.value)
      });
    } else {
      throw new Error(`Refund status: ${refundData.status}`);
    }

  } catch (error) {
    console.error('PayPal refund error:', error);
    return Response.json({
      error: error.message || 'Refund failed'
    }, { status: 500 });
  }
});
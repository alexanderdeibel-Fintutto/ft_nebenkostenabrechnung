import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const PAYPAL_API = 'https://api-m.paypal.com';
const CLIENT_ID = Deno.env.get('PAYPAL_CLIENT_ID');
const CLIENT_SECRET = Deno.env.get('PAYPAL_CLIENT_SECRET');

async function getAccessToken() {
  const auth = btoa(`${CLIENT_ID}:${CLIENT_SECRET}`);
  const response = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });

  const data = await response.json();
  return data.access_token;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      productKey, 
      price, 
      returnUrl, 
      cancelUrl,
      tier = null,
      billingInterval = 'once',
      source = 'paypal',
      crossSellEventId = null
    } = await req.json();
    const token = await getAccessToken();

    // Create PayPal order
    const response = await fetch(`${PAYPAL_API}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [
          {
            amount: {
              currency_code: 'EUR',
              value: price.toString()
            },
            description: productKey,
            custom_id: JSON.stringify({
              tier,
              billingInterval,
              source,
              crossSellEventId: crossSellEventId || 'none'
            })
          }
        ],
        payer: {
          email_address: user.email
        },
        return_url: returnUrl,
        cancel_url: cancelUrl
      })
    });

    const data = await response.json();

    if (data.id) {
      const approvalUrl = data.links.find(link => link.rel === 'approve')?.href;
      return Response.json({ 
        approvalUrl,
        orderId: data.id
      });
    }

    return Response.json({ error: data.message || 'Order creation failed' }, { status: 400 });
  } catch (error) {
    console.error('PayPal checkout error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
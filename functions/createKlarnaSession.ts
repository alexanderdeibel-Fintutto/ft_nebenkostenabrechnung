import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const KLARNA_API = 'https://api.klarna.com/checkout/v3';
const KLARNA_API_KEY = Deno.env.get('KLARNA_API_KEY');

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
      tier = null,
      billingInterval = 'once',
      source = 'klarna',
      crossSellEventId = null
    } = await req.json();

    // Create Klarna session
    const response = await fetch(`${KLARNA_API}/sessions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${KLARNA_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        purchase_currency: 'EUR',
        line_items: [
          {
            name: productKey,
            quantity: 1,
            unit_price: Math.round(price * 100),
            total_amount: Math.round(price * 100),
            tax_rate: 1900, // 19% VAT
            total_tax_amount: Math.round(price * 19 / 119 * 100)
          }
        ],
        order_amount: Math.round(price * 100),
        order_tax_amount: Math.round(price * 19 / 119 * 100),
        customer: {
          email_address: user.email
        },
        merchant_urls: {
          success: returnUrl,
          terms: returnUrl,
          cancellation: returnUrl,
          notification: `${new URL(req.url).origin}/api/klarnaWebhook`
        },
        metadata: {
          tier,
          billingInterval,
          source,
          crossSellEventId: crossSellEventId || 'none'
        }
      })
    });

    const data = await response.json();

    if (data.session_id) {
      return Response.json({ 
        redirectUrl: data.redirect_url,
        sessionId: data.session_id
      });
    }

    return Response.json({ error: data.error_message || 'Session creation failed' }, { status: 400 });
  } catch (error) {
    console.error('Klarna session error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
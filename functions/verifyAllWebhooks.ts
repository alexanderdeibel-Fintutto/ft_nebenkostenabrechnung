import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const PAYPAL_API = 'https://api-m.paypal.com';

async function verifyStripe(signature, body, secret) {
  const stripe = await import('npm:stripe@16.0.0');
  try {
    const event = stripe.webhooks.constructEventAsync(body, signature, secret);
    return { valid: true, event };
  } catch (err) {
    return { valid: false, error: err.message };
  }
}

async function verifyPayPal(signature, body, webhookId) {
  const CLIENT_ID = Deno.env.get('PAYPAL_CLIENT_ID');
  const CLIENT_SECRET = Deno.env.get('PAYPAL_CLIENT_SECRET');
  const auth = btoa(`${CLIENT_ID}:${CLIENT_SECRET}`);

  try {
    const response = await fetch(`${PAYPAL_API}/v1/notifications/verify-webhook-signature`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        transmission_id: signature.id,
        transmission_time: signature.time,
        cert_url: signature.cert_url,
        auth_algo: signature.algo,
        transmission_sig: signature.sig,
        webhook_id: webhookId,
        webhook_event: JSON.parse(body)
      })
    });

    const data = await response.json();
    return { valid: data.verification_status === 'SUCCESS' };
  } catch (err) {
    return { valid: false, error: err.message };
  }
}

async function verifyKlarna(body, signature) {
  const KLARNA_API_KEY = Deno.env.get('KLARNA_API_KEY');
  
  try {
    const crypto = await import('node:crypto');
    const hash = crypto
      .createHmac('sha256', KLARNA_API_KEY)
      .update(body)
      .digest('base64');

    return { valid: hash === signature };
  } catch (err) {
    return { valid: false, error: err.message };
  }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { webhookType, headers, body } = await req.json();

    let result = {};

    if (webhookType === 'stripe') {
      result = await verifyStripe(
        headers['stripe-signature'],
        body,
        Deno.env.get('STRIPE_WEBHOOK_SECRET')
      );
    } else if (webhookType === 'paypal') {
      result = await verifyPayPal(
        {
          id: headers['paypal-transmission-id'],
          time: headers['paypal-transmission-time'],
          cert_url: headers['paypal-cert-url'],
          algo: headers['paypal-auth-algo'],
          sig: headers['paypal-transmission-sig']
        },
        body,
        Deno.env.get('PAYPAL_WEBHOOK_ID')
      );
    } else if (webhookType === 'klarna') {
      result = await verifyKlarna(body, headers['x-klarna-signature']);
    }

    return Response.json({ 
      success: result.valid === true,
      details: result
    });
  } catch (error) {
    console.error('Webhook verification error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
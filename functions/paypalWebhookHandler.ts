import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const PAYPAL_API = 'https://api-m.paypal.com';
const CLIENT_ID = Deno.env.get('PAYPAL_CLIENT_ID');
const CLIENT_SECRET = Deno.env.get('PAYPAL_CLIENT_SECRET');

async function verifyWebhookSignature(body, headers) {
  const auth = btoa(`${CLIENT_ID}:${CLIENT_SECRET}`);
  const response = await fetch(`${PAYPAL_API}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      transmission_id: headers.get('paypal-transmission-id'),
      transmission_time: headers.get('paypal-transmission-time'),
      cert_url: headers.get('paypal-cert-url'),
      auth_algo: headers.get('paypal-auth-algo'),
      transmission_sig: headers.get('paypal-transmission-sig'),
      webhook_id: Deno.env.get('PAYPAL_WEBHOOK_ID'),
      webhook_event: JSON.parse(body)
    })
  });

  const data = await response.json();
  return data.verification_status === 'SUCCESS';
}

Deno.serve(async (req) => {
  try {
    const body = await req.text();
    const isValid = await verifyWebhookSignature(body, req.headers);

    if (!isValid) {
      return Response.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const event = JSON.parse(body);
    const base44 = createClientFromRequest(req);

    if (event.event_type === 'CHECKOUT.ORDER.COMPLETED') {
      const order = event.resource;
      const userEmail = order.payer.email_address;
      const amount = parseFloat(order.purchase_units[0].amount.value);

      // Record purchase
      await base44.asServiceRole.entities.ToolPurchase.create({
        user_email: userEmail,
        module_id: 'CALC_PREMIUM',
        price: amount,
        payment_method: 'paypal',
        status: 'completed',
        purchased_at: new Date().toISOString()
      });

      // Send confirmation
      await base44.integrations.Core.SendEmail({
        to: userEmail,
        subject: '✅ Kauf bestätigt - PayPal',
        body: `Vielen Dank für deinen Kauf über PayPal!\n\nDein Premium-Paket ist sofort verfügbar.`
      });

      return Response.json({ received: true });
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('PayPal webhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
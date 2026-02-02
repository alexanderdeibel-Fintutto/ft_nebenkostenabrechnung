import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// Payment provider test suite
const paymentTests = {
  stripe: async () => {
    try {
      const response = await fetch('https://api.stripe.com/v1/account', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('STRIPE_SECRET_KEY')}`
        }
      });
      return { provider: 'stripe', success: response.ok, status: response.status };
    } catch (e) {
      return { provider: 'stripe', success: false, error: e.message };
    }
  },

  paypal: async () => {
    try {
      const tokenResponse = await fetch('https://api.sandbox.paypal.com/v1/oauth2/token', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Accept-Language': 'en_US'
        },
        body: new URLSearchParams({
          'grant_type': 'client_credentials',
          'client_id': Deno.env.get('PAYPAL_CLIENT_ID'),
          'client_secret': Deno.env.get('PAYPAL_CLIENT_SECRET')
        })
      });
      return { provider: 'paypal', success: tokenResponse.ok, status: tokenResponse.status };
    } catch (e) {
      return { provider: 'paypal', success: false, error: e.message };
    }
  },

  klarna: async () => {
    try {
      const response = await fetch('https://api.klarna.com/payments/v1/sessions', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('KLARNA_API_KEY')}`
        }
      });
      return { provider: 'klarna', success: response.ok, status: response.status };
    } catch (e) {
      return { provider: 'klarna', success: false, error: e.message };
    }
  },

  sepa: async () => {
    try {
      // SEPA is internal, just check if configuration exists
      const hasConfig = !!Deno.env.get('SEPA_ACCOUNT_HOLDER');
      return { provider: 'sepa', success: hasConfig, status: hasConfig ? 200 : 400 };
    } catch (e) {
      return { provider: 'sepa', success: false, error: e.message };
    }
  }
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    console.log('🧪 Testing payment providers...');

    const results = await Promise.all([
      paymentTests.stripe(),
      paymentTests.paypal(),
      paymentTests.klarna(),
      paymentTests.sepa()
    ]);

    const allSuccess = results.every(r => r.success);

    return Response.json({
      success: allSuccess,
      timestamp: new Date().toISOString(),
      results,
      summary: {
        total: results.length,
        working: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length
      }
    });
  } catch (error) {
    console.error('Payment provider test error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
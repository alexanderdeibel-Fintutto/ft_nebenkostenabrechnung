import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      amount,
      country = 'DE',
      customer_type = 'business' // business | consumer
    } = await req.json();

    if (!amount) {
      return Response.json({ error: 'amount required' }, { status: 400 });
    }

    // Tax rates by country & type
    const taxRates = {
      DE: { business: 0.19, consumer: 0.19 },
      AT: { business: 0.20, consumer: 0.20 },
      CH: { business: 0.077, consumer: 0.077 },
      EU: { business: 0.17, consumer: 0.21 },
      OTHER: { business: 0, consumer: 0 }
    };

    const rate = taxRates[country]?.[customer_type] || taxRates.OTHER[customer_type];
    const taxAmount = amount * rate;
    const totalAmount = amount + taxAmount;

    return Response.json({
      net_amount: amount,
      tax_rate: (rate * 100).toFixed(1),
      tax_amount: parseFloat(taxAmount.toFixed(2)),
      gross_amount: parseFloat(totalAmount.toFixed(2)),
      country: country,
      customer_type: customer_type
    });
  } catch (error) {
    console.error('Tax calculation error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});
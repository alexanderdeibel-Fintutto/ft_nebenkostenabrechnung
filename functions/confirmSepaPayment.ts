import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { productKey, price, reference } = await req.json();

    // Create a pending purchase record
    await base44.asServiceRole.entities.ToolPurchase.create({
      user_email: user.email,
      module_id: productKey,
      price,
      payment_method: 'sepa',
      status: 'pending',
      purchased_at: new Date().toISOString()
    });

    // Send confirmation email with SEPA details
    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: `Überweisungsdetails für ${productKey}`,
      body: `Vielen Dank!\n\nBitte überweise €${price.toFixed(2)} mit Referenz: ${reference}\n\nIBAN: DE89370400440532013000\n\nNach Eingang wird dein Account automatisch aktiviert.`
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('SEPA confirmation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
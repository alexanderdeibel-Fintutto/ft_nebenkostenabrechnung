import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@17.5.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'), {
  apiVersion: '2024-12-18.acacia'
});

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
    const { paymentIntentId, purchaseId } = body;

    if (!paymentIntentId || !purchaseId) {
      return Response.json({
        error: 'Missing paymentIntentId or purchaseId'
      }, { status: 400 });
    }

    console.log(`Refunding Stripe payment: ${paymentIntentId}`);

    // Create refund
    const refund = await stripe.refunds.create({
      payment_intent: paymentIntentId
    });

    if (refund.status === 'succeeded') {
      // Update purchase record
      await base44.asServiceRole.entities.PremiumPurchase.update(purchaseId, {
        status: 'refunded',
        refund_date: new Date().toISOString(),
        refund_reason: 'Admin-initiated refund'
      });

      console.log(`Refund successful: ${refund.id}`);

      return Response.json({
        success: true,
        refundId: refund.id,
        amount: refund.amount / 100
      });
    } else {
      throw new Error(`Refund status: ${refund.status}`);
    }

  } catch (error) {
    console.error('Stripe refund error:', error);
    return Response.json({
      error: error.message || 'Refund failed'
    }, { status: 500 });
  }
});
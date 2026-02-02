import { createClient } from 'npm:@base44/sdk@0.8.6';

const KLARNA_USERNAME = Deno.env.get('KLARNA_USERNAME');
const KLARNA_PASSWORD = Deno.env.get('KLARNA_PASSWORD');
const KLARNA_API_BASE = Deno.env.get('KLARNA_MODE') === 'live'
  ? 'https://api.klarna.com'
  : 'https://api.playground.klarna.com';
const BASE44_APP_ID = Deno.env.get('BASE44_APP_ID');

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const body = await req.json();
    const { event_type, order_id } = body;

    if (!event_type || !order_id) {
      return Response.json({ error: 'Invalid webhook data' }, { status: 400 });
    }

    console.log(`Klarna webhook event: ${event_type} for order ${order_id}`);

    const base44 = createClient({
      appId: BASE44_APP_ID,
      serviceRoleKey: Deno.env.get('BASE44_SERVICE_ROLE_KEY') || 'dummy'
    });

    const auth = btoa(`${KLARNA_USERNAME}:${KLARNA_PASSWORD}`);

    switch (event_type) {
      case 'ORDER_AUTHORIZED':
      case 'ORDER_CAPTURED': {
        // Fetch order details
        const orderResponse = await fetch(
          `${KLARNA_API_BASE}/ordermanagement/v1/orders/${order_id}`,
          {
            headers: {
              'Authorization': `Basic ${auth}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (!orderResponse.ok) {
          console.error('Failed to fetch Klarna order details');
          return Response.json({ error: 'Failed to fetch order' }, { status: 500 });
        }

        const orderDetails = await orderResponse.json();
        const merchantData = orderDetails.merchant_data
          ? JSON.parse(orderDetails.merchant_data)
          : null;

        if (!merchantData) {
          console.error('No merchant data in order');
          return Response.json({ error: 'Missing metadata' }, { status: 400 });
        }

        const { module_id, calculation_id, email, supabase_user_id } = merchantData;

        if (!module_id || !calculation_id || !email) {
          console.error('Invalid merchant data:', merchantData);
          return Response.json({ error: 'Invalid metadata' }, { status: 400 });
        }

        // Check if already processed
        const existingPurchase = await base44.asServiceRole.entities.PremiumPurchase.filter({
          klarna_order_id: order_id,
          status: 'completed'
        });

        if (existingPurchase && existingPurchase.length > 0) {
          console.log('Order already processed');
          return Response.json({ received: true, alreadyProcessed: true });
        }

        // Unlock premium module
        const unlockResponse = await base44.asServiceRole.functions.invoke('unlockPremiumModule', {
          moduleId: module_id,
          calculationId: calculation_id,
          userEmail: email,
          supabaseUserId: supabase_user_id,
          paymentMethod: 'klarna',
          providerId: order_id,
          paymentIntentId: orderDetails.klarna_reference || order_id,
          amountPaid: orderDetails.order_amount / 100,
          currency: orderDetails.purchase_currency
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

      case 'ORDER_CANCELLED':
      case 'ORDER_EXPIRED': {
        // Update purchase status if exists
        const purchases = await base44.asServiceRole.entities.PremiumPurchase.filter({
          klarna_order_id: order_id
        });

        if (purchases && purchases.length > 0) {
          await base44.asServiceRole.entities.PremiumPurchase.update(purchases[0].id, {
            status: 'failed'
          });
        }

        console.log(`Order ${event_type.toLowerCase()}: ${order_id}`);
        break;
      }

      case 'ORDER_REFUNDED': {
        // Update purchase status to refunded
        const purchases = await base44.asServiceRole.entities.PremiumPurchase.filter({
          klarna_order_id: order_id
        });

        if (purchases && purchases.length > 0) {
          await base44.asServiceRole.entities.PremiumPurchase.update(purchases[0].id, {
            status: 'refunded',
            refund_date: new Date().toISOString()
          });
        }

        console.log(`Order refunded: ${order_id}`);
        break;
      }

      default:
        console.log(`Unhandled Klarna event: ${event_type}`);
    }

    return Response.json({ received: true, eventType: event_type });

  } catch (error) {
    console.error('Klarna webhook error:', error);
    return Response.json({
      error: 'Webhook processing failed',
      details: error.message
    }, { status: 500 });
  }
});
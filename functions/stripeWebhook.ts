import { createClient } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@17.5.0';

const STRIPE_SECRET_KEY = Deno.env.get('STRIPE_SECRET_KEY');
const STRIPE_WEBHOOK_SECRET = Deno.env.get('STRIPE_WEBHOOK_SECRET');
const BASE44_APP_ID = Deno.env.get('BASE44_APP_ID');

const stripe = new Stripe(STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia'
});

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    // Get raw body for signature verification
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');

    if (!signature) {
      console.error('Missing Stripe signature');
      return Response.json({ error: 'Missing signature' }, { status: 400 });
    }

    // Verify webhook signature
    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(
        body,
        signature,
        STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return Response.json({ error: 'Invalid signature' }, { status: 400 });
    }

    console.log(`Stripe event received: ${event.type}`);

    // Initialize Base44 client with service role
    const base44 = createClient({
      appId: BASE44_APP_ID,
      serviceRoleKey: Deno.env.get('BASE44_SERVICE_ROLE_KEY') || 'dummy'
    });

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        
        if (session.payment_status === 'paid') {
          const { module_id, calculation_id, email, supabase_user_id } = session.metadata;

          if (!module_id || !calculation_id || !email) {
            console.error('Missing metadata in session:', session.id);
            return Response.json({ error: 'Missing metadata' }, { status: 400 });
          }

          console.log(`Payment completed for ${module_id} (${calculation_id})`);

          // Unlock premium module
          const unlockResponse = await base44.asServiceRole.functions.invoke('unlockPremiumModule', {
            moduleId: module_id,
            calculationId: calculation_id,
            userEmail: email,
            supabaseUserId: supabase_user_id || null,
            paymentMethod: 'stripe',
            providerId: session.id,
            paymentIntentId: session.payment_intent,
            amountPaid: session.amount_total / 100, // Convert cents to EUR
            currency: session.currency.toUpperCase()
          });

          if (!unlockResponse.data?.success) {
            console.error('Failed to unlock module:', unlockResponse.data);
            return Response.json({ 
              error: 'Unlock failed',
              details: unlockResponse.data
            }, { status: 500 });
          }

          console.log(`Module unlocked: ${unlockResponse.data.purchaseId}`);

          // Create notification
          try {
            await base44.asServiceRole.functions.invoke('notifyPremiumUnlock', {
              user_email: email,
              module_id: module_id,
              calculation_id: calculation_id
            });
          } catch (notifyError) {
            console.error('Failed to create notification:', notifyError);
          }
        }
        break;
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        console.log(`PaymentIntent succeeded: ${paymentIntent.id}`);
        // Additional tracking if needed
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        console.error(`Payment failed: ${paymentIntent.id}`, paymentIntent.last_payment_error);
        
        // Track failed payment
        if (paymentIntent.metadata?.calculation_id) {
          await base44.asServiceRole.entities.PremiumPurchase.create({
            module_id: paymentIntent.metadata.module_id,
            calculation_id: paymentIntent.metadata.calculation_id,
            user_email: paymentIntent.metadata.email,
            payment_method: 'stripe',
            stripe_payment_intent_id: paymentIntent.id,
            amount_paid: paymentIntent.amount / 100,
            currency: paymentIntent.currency.toUpperCase(),
            status: 'failed',
            purchase_date: new Date().toISOString()
          });
        }
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object;
        console.log(`Charge refunded: ${charge.id}`);
        
        // Find and update purchase record
        const purchases = await base44.asServiceRole.entities.PremiumPurchase.filter({
          stripe_payment_intent_id: charge.payment_intent
        });

        if (purchases && purchases.length > 0) {
          await base44.asServiceRole.entities.PremiumPurchase.update(purchases[0].id, {
            status: 'refunded',
            refund_date: new Date().toISOString(),
            refund_reason: charge.refunds?.data?.[0]?.reason || 'requested_by_customer'
          });
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return Response.json({ received: true, eventType: event.type });

  } catch (error) {
    console.error('Webhook error:', error);
    return Response.json({
      error: 'Webhook processing failed',
      details: error.message
    }, { status: 500 });
  }
});
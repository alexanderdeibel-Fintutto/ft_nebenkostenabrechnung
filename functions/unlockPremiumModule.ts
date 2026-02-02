import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Zentrale Funktion zum Freischalten von Premium-Modulen
 * Wird von allen Payment-Webhooks aufgerufen
 */

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const base44 = createClientFromRequest(req);
    const body = await req.json();

    const {
      moduleId,
      calculationId,
      userEmail,
      supabaseUserId,
      paymentMethod,
      providerId,
      paymentIntentId,
      amountPaid,
      currency = 'EUR'
    } = body;

    // Validation
    if (!moduleId || !calculationId || !userEmail || !paymentMethod || !amountPaid) {
      return Response.json({
        error: 'Missing required fields',
        required: ['moduleId', 'calculationId', 'userEmail', 'paymentMethod', 'amountPaid']
      }, { status: 400 });
    }

    // Module validation
    const validModules = ['steuer', 'prognose', 'pdf', 'bundle'];
    if (!validModules.includes(moduleId)) {
      return Response.json({ error: `Invalid module: ${moduleId}` }, { status: 400 });
    }

    console.log(`Unlocking ${moduleId} for calculation ${calculationId} (${userEmail})`);

    // Check if already unlocked
    const existingPurchase = await base44.asServiceRole.entities.PremiumPurchase.filter({
      calculation_id: calculationId,
      module_id: moduleId,
      status: 'completed'
    });

    if (existingPurchase && existingPurchase.length > 0) {
      console.log('Module already unlocked');
      return Response.json({
        success: true,
        alreadyUnlocked: true,
        purchaseId: existingPurchase[0].id
      });
    }

    // Create purchase record
    const purchaseData = {
      module_id: moduleId,
      calculation_id: calculationId,
      user_email: userEmail,
      supabase_user_id: supabaseUserId || null,
      payment_method: paymentMethod,
      amount_paid: amountPaid,
      currency: currency,
      status: 'completed',
      purchase_date: new Date().toISOString(),
      unlocked_at: new Date().toISOString()
    };

    // Add provider-specific IDs
    if (paymentMethod === 'stripe') {
      purchaseData.stripe_session_id = providerId;
      purchaseData.stripe_payment_intent_id = paymentIntentId;
    } else if (paymentMethod === 'paypal') {
      purchaseData.paypal_order_id = providerId;
    } else if (paymentMethod === 'klarna') {
      purchaseData.klarna_order_id = providerId;
    }

    const purchase = await base44.asServiceRole.entities.PremiumPurchase.create(purchaseData);

    console.log(`Purchase created: ${purchase.id}`);

    // Send confirmation email
    try {
      await base44.asServiceRole.functions.invoke('sendPurchaseConfirmation', {
        userEmail,
        moduleId,
        calculationId,
        amountPaid,
        purchaseId: purchase.id
      });
      
      // Mark confirmation as sent
      await base44.asServiceRole.entities.PremiumPurchase.update(purchase.id, {
        confirmation_sent: true
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
      // Don't fail the unlock if email fails
    }

    return Response.json({
      success: true,
      purchaseId: purchase.id,
      moduleId,
      calculationId,
      unlockedAt: purchase.unlocked_at
    });

  } catch (error) {
    console.error('Unlock error:', error);
    return Response.json({
      error: 'Failed to unlock module',
      details: error.message
    }, { status: 500 });
  }
});
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const PREMIUM_MODULES = {
  steuer: {
    name: 'Premium Steuerberechnung',
    price: 4.99,
    description: 'Detaillierte Steuerberechnung für Immobilien-Investment'
  },
  prognose: {
    name: 'Premium 10-Jahres-Prognose',
    price: 4.99,
    description: 'Langfristige Rendite-Prognose mit Cashflow-Analyse'
  },
  pdf: {
    name: 'Premium Bank-PDF Export',
    price: 2.99,
    description: 'Professioneller PDF-Export für Bankgespräche'
  },
  bundle: {
    name: 'Premium Komplett-Paket',
    price: 9.99,
    description: 'Alle Premium-Features in einem Paket'
  }
};

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const base44 = createClientFromRequest(req);
    const body = await req.json();

    const { moduleId, email, calculationId, supabaseUserId } = body;

    if (!moduleId || !email || !calculationId) {
      return Response.json({
        error: 'Missing required fields: moduleId, email, calculationId'
      }, { status: 400 });
    }

    const module = PREMIUM_MODULES[moduleId];
    if (!module) {
      return Response.json({ error: `Invalid module: ${moduleId}` }, { status: 400 });
    }

    console.log(`Creating SEPA transfer instructions for ${moduleId} (${calculationId})`);

    // Generate unique reference code for tracking
    const referenceCode = `FINTO-${calculationId.substring(0, 8).toUpperCase()}`;

    // Create pending purchase record
    const purchase = await base44.asServiceRole.entities.PremiumPurchase.create({
      module_id: moduleId,
      calculation_id: calculationId,
      user_email: email,
      supabase_user_id: supabaseUserId || null,
      payment_method: 'sepa',
      amount_paid: module.price,
      currency: 'EUR',
      status: 'pending',
      purchase_date: new Date().toISOString(),
      stripe_payment_intent_id: referenceCode // Store reference code here
    });

    // Send email with bank details
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: email,
        subject: `Zahlungsdetails für ${module.name}`,
        body: `
Hallo,

vielen Dank für deine Bestellung von ${module.name}!

Bitte überweise den Betrag von ${module.price.toFixed(2)} EUR auf folgendes Konto:

Empfänger: FinTuttO GmbH
IBAN: DE89 3704 0044 0532 0130 00
BIC: COBADEFFXXX
Bank: Commerzbank
Betrag: ${module.price.toFixed(2)} EUR
Verwendungszweck: ${referenceCode}

WICHTIG: Bitte gib unbedingt den Verwendungszweck "${referenceCode}" an, damit wir deine Zahlung zuordnen können.

Nach Zahlungseingang (1-2 Werktage) wird dein Premium-Modul automatisch freigeschaltet und du erhältst eine Bestätigungs-E-Mail.

Bei Fragen stehen wir dir gerne zur Verfügung.

Viele Grüße
Dein FinTuttO Team
        `
      });
    } catch (emailError) {
      console.error('Failed to send SEPA email:', emailError);
    }

    return Response.json({
      success: true,
      purchaseId: purchase.id,
      referenceCode: referenceCode,
      bankDetails: {
        recipient: 'FinTuttO GmbH',
        iban: 'DE89 3704 0044 0532 0130 00',
        bic: 'COBADEFFXXX',
        bank: 'Commerzbank',
        amount: module.price,
        purpose: referenceCode
      },
      estimatedProcessingTime: '1-2 Werktage'
    });

  } catch (error) {
    console.error('Error creating SEPA transfer:', error);
    return Response.json({
      error: error.message || 'Internal server error'
    }, { status: 500 });
  }
});
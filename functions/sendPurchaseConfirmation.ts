import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const MODULE_NAMES = {
  steuer: 'Steuerberechnung',
  prognose: '10-Jahres-Prognose',
  pdf: 'Bank-PDF Export',
  bundle: 'Premium Komplett-Paket'
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const {
      userEmail,
      userName,
      moduleId,
      price,
      purchaseId
    } = await req.json();

    if (!userEmail || !moduleId) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const moduleName = MODULE_NAMES[moduleId] || moduleId;

    const emailBody = `
Hallo ${userName},

vielen Dank für deinen Kauf! 🎉

Modul: ${moduleName}
Preis: €${parseFloat(price).toFixed(2)}
Bestell-ID: ${purchaseId}
Kaufdatum: ${new Date().toLocaleDateString('de-DE')}

Du hast jetzt sofortigen Zugriff auf die Premium-Features. Kehre zu deiner Berechnung zurück und die neuen Funktionen sind aktiviert.

${moduleId === 'bundle' ? `
Dein Bundle umfasst:
✓ Steuerberechnung (AfA, Grenzsteuersatz)
✓ 10-Jahres-Prognose (Miet-, Wert-, Kostenentwicklung)
✓ Bank-PDF Export (professionelles Format)
` : ''}

Falls du Fragen hast, antworte einfach auf diese E-Mail.

Viele Grüße
Dein FinTuttO Team
    `;

    const response = await base44.integrations.Core.SendEmail({
      to: userEmail,
      subject: `✅ Kauf bestätigt: ${moduleName}`,
      body: emailBody,
      from_name: 'FinTuttO Premium'
    });

    return Response.json({
      success: true,
      message: 'Confirmation email sent'
    });
  } catch (error) {
    console.error('Error sending purchase confirmation:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const emailTemplates = {
  welcome: {
    subject: '✨ Willkommen bei NK-Abrechnung Premium!',
    body: (user) => `Hallo ${user.full_name},\n\nDein Premium-Upgrade ist jetzt aktiv! 🎉\n\nDu hast Zugriff auf:\n✅ Unbegrenzte Abrechnungen\n✅ AI-gestützte Kostenverteilung\n✅ Vermietify Sync\n✅ REST API\n\nDeine erste Abrechnung startet in: Dashboard > NK-Abrechnung\n\nViel Erfolg,\nFinTuttO Team`
  },
  renewal_reminder: {
    subject: '📅 Dein Premium-Abo endet bald',
    body: (days) => `Dein Premium-Abo endet in ${days} Tagen. Verlängern um weiterhin alle Features zu nutzen.\n\nRenewals verlaufen automatisch, sofern nicht storniert.`
  },
  payment_failed: {
    subject: '⚠️ Zahlungsmethode fehlgeschlagen',
    body: () => `Deine letzte Zahlung konnte nicht verarbeitet werden. Bitte aktualisiere deine Zahlungsmethode, um Premium-Zugang zu behalten.\n\n→ Zahlungsmethode aktualisieren`
  },
  payment_success: {
    subject: '✅ Zahlung erfolgreich - Premium aktiv',
    body: () => `Vielen Dank für deine Zahlung. Dein Premium-Abo ist jetzt aktiv und gültig bis zum nächsten Abrechnung.`
  },
  trial_ending: {
    subject: '⏰ Deine 14-Tage Trial endet bald',
    body: (daysLeft) => `Deine kostenlose 14-Tage Trial endet in ${daysLeft} Tagen. Upgrade zu Premium für €29,99/Monat um alle Features zu behalten.`
  },
  invoice: {
    subject: '📄 Deine Rechnung von NK-Abrechnung',
    body: (invoiceNum, amount) => `Anbei findest du deine Rechnung #${invoiceNum} über €${amount}.\n\nDanke für dein Vertrauen!`
  }
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // For scheduled tasks, we use service role; for user actions, we check auth
    let user = null;
    try {
      user = await base44.auth.me();
    } catch {
      // Service role execution (scheduled automation)
      user = { email: null };
    }

    const body = await req.json();
    const { template_id, template_vars = {}, email } = body;

    if (!emailTemplates[template_id]) {
      return Response.json({ error: `Unknown template: ${template_id}` }, { status: 400 });
    }

    const template = emailTemplates[template_id];
    const subject = template.subject;
    const body = typeof template.body === 'function' 
      ? template.body(template_vars.user || template_vars.days || template_vars.daysLeft || template_vars.invoiceNum || user)
      : template.body;

    // Send email via Base44 integration
    const recipientEmail = email || template_vars.email || user.email;
    
    if (!recipientEmail) {
      return Response.json({ error: 'No recipient email provided' }, { status: 400 });
    }

    await base44.integrations.Core.SendEmail({
      to: recipientEmail,
      subject: subject,
      body: body,
      from_name: 'NK-Abrechnung'
    });

    return Response.json({
      success: true,
      template_id: template_id,
      sent_to: recipientEmail
    });
  } catch (error) {
    console.error('Email template error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});
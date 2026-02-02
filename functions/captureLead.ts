import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Erfasst Email-Lead mit DSGVO-konformem Double-Opt-In
 * Sendet Bestätigungsmail über Brevo
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const {
      email,
      source_tool,
      calculation_id,
      newsletter = false,
      marketing = false,
      utm_source,
      utm_medium,
      utm_campaign
    } = await req.json();

    if (!email || !source_tool) {
      return Response.json({
        error: 'email und source_tool sind erforderlich'
      }, { status: 400 });
    }

    // Email validieren
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return Response.json({
        error: 'Ungültige Email-Adresse'
      }, { status: 400 });
      }

    // Generiere DOI-Token
    const doi_token = crypto.randomUUID();
    const doi_expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 Stunden

    // Speichere Lead in PendingEmailVerification
    const leadData = {
      email,
      token: doi_token,
      results: JSON.stringify({
        source_tool,
        calculation_id,
        newsletter,
        marketing,
        utm_source,
        utm_medium,
        utm_campaign
      }),
      consent: newsletter || marketing,
      expires_at: doi_expires_at.toISOString(),
      verified: false
    };

    await base44.asServiceRole.entities.PendingEmailVerification.create(leadData);

    // Sende DOI-Email über Brevo
    const brevoApiKey = Deno.env.get('BREVO_API_KEY');
    
    if (brevoApiKey) {
      const doiUrl = `${Deno.env.get('APP_URL') || 'https://tools.fintutto.de'}/verify?token=${doi_token}`;
      
      const emailData = {
        sender: {
          name: 'FinTuttO',
          email: 'noreply@fintutto.de'
        },
        to: [{ email }],
        subject: 'Bitte bestätige deine Email-Adresse',
        htmlContent: `
          <h2>Willkommen bei FinTuttO! 👋</h2>
          <p>Vielen Dank für dein Interesse an unseren Tools.</p>
          <p>Bitte bestätige deine Email-Adresse, indem du auf den folgenden Link klickst:</p>
          <p><a href="${doiUrl}" style="background: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">Email bestätigen</a></p>
          <p>Der Link ist 24 Stunden gültig.</p>
          <p>Falls du diese Email nicht angefordert hast, kannst du sie einfach ignorieren.</p>
          <hr>
          <p style="color: #666; font-size: 12px;">© 2026 FinTuttO GmbH</p>
        `
      };

      const brevoResponse = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'api-key': brevoApiKey,
          'content-type': 'application/json'
        },
        body: JSON.stringify(emailData)
      });

      if (!brevoResponse.ok) {
        console.error('Brevo Email Fehler:', await brevoResponse.text());
      }
    }

    return Response.json({
      success: true,
      lead_id: doi_token,
      doi_sent: !!brevoApiKey,
      message: 'Bitte bestätige deine Email-Adresse'
    });

  } catch (error) {
    console.error('Lead Capture Fehler:', error);
    return Response.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
});
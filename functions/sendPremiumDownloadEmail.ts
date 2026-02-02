import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { calculationId, moduleName, pdfUrl } = await req.json();

    if (!calculationId || !moduleName || !pdfUrl) {
      return Response.json({ error: 'Missing parameters' }, { status: 400 });
    }

    // Generate verification token (simple hash)
    const token = btoa(`${user.email}|${calculationId}|${Date.now()}`);

    // Send email via Brevo
    const brevoApiKey = Deno.env.get('BREVO_API_KEY');
    const downloadUrl = `${Deno.env.get('APP_URL')}/download-premium?token=${token}&file=${pdfUrl}`;

    const emailResponse = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': brevoApiKey
      },
      body: JSON.stringify({
        to: [{ email: user.email, name: user.full_name }],
        subject: `🎉 Dein ${moduleName} PDF ist bereit zum Download`,
        htmlContent: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Danke für deinen Kauf! 🎉</h2>
            <p>Hallo ${user.full_name},</p>
            <p>dein <strong>${moduleName}</strong> für die Berechnung "${calculationId}" ist jetzt bereit.</p>
            
            <div style="margin: 30px 0; text-align: center;">
              <a href="${downloadUrl}" style="background: #8b5cf6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                📥 PDF Jetzt Downloaden
              </a>
            </div>
            
            <p style="font-size: 12px; color: #666;">
              Link gültig für 7 Tage. Nicht weitergeben.
            </p>
            
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
            <p style="font-size: 12px; color: #999;">
              FinTuttO Team
            </p>
          </div>
        `
      })
    });

    if (!emailResponse.ok) {
      throw new Error(`Brevo error: ${await emailResponse.text()}`);
    }

    return Response.json({ 
      success: true, 
      message: 'Email sent successfully',
      token 
    });
  } catch (error) {
    console.error('Premium download email error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
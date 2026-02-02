import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const brevoApiKey = Deno.env.get('BREVO_API_KEY');

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        
        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { firstName, userType } = await req.json();

        if (!brevoApiKey) {
            console.warn('BREVO_API_KEY not set, skipping email');
            return Response.json({ success: true, skipped: true });
        }

        const userTypeLabels = {
            vermieter: 'Vermieter',
            mieter: 'Mieter',
            hausmeister: 'Hausmeister',
            steuerberater: 'Steuerberater'
        };

        const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #2563eb, #4f46e5); padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .header h1 { color: white; margin: 0; font-size: 24px; }
        .content { background: #f8fafc; padding: 30px; border-radius: 0 0 12px 12px; }
        .feature { background: white; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #2563eb; }
        .button { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #64748b; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🏠 Willkommen bei FinTuttO!</h1>
        </div>
        <div class="content">
            <p>Hallo ${firstName || 'dort'},</p>
            
            <p>Schön, dass du dabei bist! Dein Konto als <strong>${userTypeLabels[userType] || 'Nutzer'}</strong> ist jetzt aktiv.</p>
            
            <h3>Das kannst du jetzt tun:</h3>
            
            ${userType === 'vermieter' ? `
            <div class="feature">
                <strong>📊 Vermietify</strong><br>
                Verwalte deine Objekte, Mieter und Finanzen an einem Ort.
            </div>
            <div class="feature">
                <strong>🧮 Kostenlose Rechner</strong><br>
                Mietrendite, Nebenkosten und mehr - sofort berechnen.
            </div>
            <div class="feature">
                <strong>⚖️ Mietrecht-Assistent</strong><br>
                KI-Hilfe bei rechtlichen Fragen rund ums Mietrecht.
            </div>
            ` : ''}
            
            ${userType === 'mieter' ? `
            <div class="feature">
                <strong>📱 MieterApp</strong><br>
                Kommuniziere direkt mit deinem Vermieter und verwalte deine Dokumente.
            </div>
            <div class="feature">
                <strong>⚖️ Mietrecht-Assistent</strong><br>
                Kostenlose Hilfe bei Fragen zu Nebenkosten, Mieterhöhung & mehr.
            </div>
            ` : ''}
            
            ${userType === 'hausmeister' ? `
            <div class="feature">
                <strong>🔧 HausmeisterPro</strong><br>
                Aufgaben verwalten, Protokolle erstellen und Rundgänge dokumentieren.
            </div>
            ` : ''}
            
            <a href="https://fintutto.de/Dashboard" class="button">Zum Dashboard →</a>
            
            <p>Bei Fragen sind wir für dich da!</p>
            
            <p>Viele Grüße,<br>Dein FinTuttO-Team</p>
        </div>
        <div class="footer">
            <p>FinTuttO - Immobilienverwaltung einfach gemacht</p>
            <p>Diese E-Mail wurde automatisch versendet.</p>
        </div>
    </div>
</body>
</html>
        `;

        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'api-key': brevoApiKey
            },
            body: JSON.stringify({
                sender: {
                    name: 'FinTuttO',
                    email: 'noreply@fintutto.de'
                },
                to: [{ email: user.email, name: firstName }],
                subject: `Willkommen bei FinTuttO, ${firstName}! 🏠`,
                htmlContent
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to send email');
        }

        const result = await response.json();
        return Response.json({ success: true, messageId: result.messageId });
    } catch (error) {
        console.error('Welcome email error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});
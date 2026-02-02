import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        // Clone request before reading body
        const reqClone = req.clone();
        const { email, results, consent } = await req.json();
        
        // Initialize Base44 client with service role (no auth needed for public registration)
        const base44 = createClientFromRequest(reqClone);
        
        if (!email) {
            return Response.json({ error: 'Email is required' }, { status: 400 });
        }

        const brevoApiKey = Deno.env.get('BREVO_API_KEY');
        if (!brevoApiKey) {
            console.error('BREVO_API_KEY not configured');
            return Response.json({ error: 'BREVO_API_KEY not configured' }, { status: 500 });
        }

        // Generate a unique token
        const token = crypto.randomUUID();
        const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString(); // 30 minutes

        console.log('Creating PendingEmailVerification for:', email);
        
        // Store the pending request in the database using service role (no auth needed)
        const dbResult = await base44.asServiceRole.entities.PendingEmailVerification.create({
            email,
            token,
            results: JSON.stringify(results),
            consent,
            expires_at: expiresAt,
            verified: false
        });
        
        console.log('DB create result:', JSON.stringify(dbResult));

        // Build the verification URL
        const baseUrl = req.headers.get('origin') || 'https://tools.fintutto.de';
        const verifyUrl = `${baseUrl}/VerifyEmail?token=${token}`;

        console.log('Sending magic link email to:', email);
        console.log('Verify URL:', verifyUrl);
        
        // Send magic link email via Brevo API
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
                to: [{ email }],
                subject: 'Bestätige deine E-Mail für die Mietrendite-Analyse',
                textContent: `Hallo,\n\nbitte bestätige deine E-Mail-Adresse:\n\n${verifyUrl}\n\nDieser Link ist 30 Minuten gültig.\n\nViel Erfolg,\nFinTuttO Team`
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Brevo error:', response.status, errorText);
            return Response.json({ error: `Email service failed: ${errorText}` }, { status: 500 });
        }

        return Response.json({ 
            success: true, 
            message: 'Bestätigungs-E-Mail wurde gesendet!'
        });

    } catch (error) {
        console.error('Error sending magic link:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});
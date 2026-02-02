import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        // Clone request before reading body
        const reqClone = req.clone();
        const { token } = await req.json();
        
        // Initialize Base44 client to get service role access
        const base44 = createClientFromRequest(reqClone);
        
        if (!token) {
            return Response.json({ error: 'Token is required' }, { status: 400 });
        }

        const brevoApiKey = Deno.env.get('BREVO_API_KEY');
        if (!brevoApiKey) {
            return Response.json({ error: 'BREVO_API_KEY not configured' }, { status: 500 });
        }

        // Find the pending verification
        const pendingList = await base44.asServiceRole.entities.PendingEmailVerification.filter({ token });
        
        if (!pendingList || pendingList.length === 0) {
            return Response.json({ error: 'Token nicht gefunden oder bereits verwendet' }, { status: 404 });
        }

        const pending = pendingList[0];

        // Check if already verified
        if (pending.verified) {
            return Response.json({ error: 'Diese E-Mail wurde bereits bestätigt' }, { status: 400 });
        }

        // Check if expired
        if (new Date(pending.expires_at) < new Date()) {
            return Response.json({ error: 'Der Link ist abgelaufen. Bitte fordere einen neuen an.' }, { status: 400 });
        }

        // Mark as verified
        await base44.asServiceRole.entities.PendingEmailVerification.update(pending.id, {
            verified: true
        });

        // Parse the stored results
        const results = JSON.parse(pending.results);
        const email = pending.email;

        // Format currency helper
        const formatCurrency = (value) => {
            return new Intl.NumberFormat('de-DE', {
                style: 'currency',
                currency: 'EUR',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(value || 0);
        };

        // Build the results email HTML
        const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Deine Mietrendite-Analyse</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%); padding: 40px; text-align: center;">
                            <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: bold;">🎉 Deine Mietrendite-Analyse</h1>
                            <p style="color: rgba(255,255,255,0.8); margin: 10px 0 0; font-size: 16px;">Erstellt mit dem FinTuttO Mietrendite-Rechner</p>
                        </td>
                    </tr>
                    
                    <!-- Main Results -->
                    <tr>
                        <td style="padding: 40px;">
                            <!-- Rendite Boxes -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 30px;">
                                <tr>
                                    <td width="48%" style="background: linear-gradient(135deg, #10B981 0%, #059669 100%); border-radius: 12px; padding: 24px; text-align: center;">
                                        <p style="color: rgba(255,255,255,0.8); margin: 0 0 8px; font-size: 14px;">Brutto-Rendite</p>
                                        <p style="color: #ffffff; margin: 0; font-size: 32px; font-weight: bold;">${(results.bruttoRendite_gesamt || 0).toFixed(2)}%</p>
                                    </td>
                                    <td width="4%"></td>
                                    <td width="48%" style="background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%); border-radius: 12px; padding: 24px; text-align: center;">
                                        <p style="color: rgba(255,255,255,0.8); margin: 0 0 8px; font-size: 14px;">Netto-Rendite</p>
                                        <p style="color: #ffffff; margin: 0; font-size: 32px; font-weight: bold;">${(results.nettoRendite || 0).toFixed(2)}%</p>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Bewertung -->
                            <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 30px;">
                                <p style="color: #166534; margin: 0; font-size: 14px;">Gesamtbewertung</p>
                                <p style="color: #15803d; margin: 8px 0 0; font-size: 24px; font-weight: bold;">${results.bewertung || 'N/A'}</p>
                                ${results.bewertung_punkte ? `<p style="color: #166534; margin: 4px 0 0; font-size: 14px;">${results.bewertung_punkte} von 100 Punkten</p>` : ''}
                            </div>
                            
                            <!-- Details -->
                            <h2 style="color: #1f2937; font-size: 18px; margin: 0 0 16px; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px;">📊 Deine Kennzahlen</h2>
                            
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                                <tr>
                                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
                                        <span style="color: #6b7280;">Kaufpreis</span>
                                    </td>
                                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6; text-align: right;">
                                        <strong style="color: #1f2937;">${formatCurrency(results.kaufpreis)}</strong>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
                                        <span style="color: #6b7280;">Gesamtinvestition</span>
                                    </td>
                                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6; text-align: right;">
                                        <strong style="color: #1f2937;">${formatCurrency(results.gesamtinvestition)}</strong>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
                                        <span style="color: #6b7280;">Monatliche Kaltmiete</span>
                                    </td>
                                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6; text-align: right;">
                                        <strong style="color: #1f2937;">${formatCurrency(results.kaltmiete_monat)}</strong>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
                                        <span style="color: #6b7280;">Kaufpreisfaktor</span>
                                    </td>
                                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6; text-align: right;">
                                        <strong style="color: #1f2937;">${(results.kaufpreisfaktor || 0).toFixed(1)}x</strong>
                                    </td>
                                </tr>
                                ${results.finanzierung ? `
                                <tr>
                                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
                                        <span style="color: #6b7280;">EK-Rendite</span>
                                    </td>
                                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6; text-align: right;">
                                        <strong style="color: #8B5CF6;">${(results.finanzierung.eigenkapitalRendite || 0).toFixed(2)}%</strong>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 12px 0;">
                                        <span style="color: #6b7280;">Cashflow / Monat</span>
                                    </td>
                                    <td style="padding: 12px 0; text-align: right;">
                                        <strong style="color: ${results.finanzierung.cashflow_operativ_monat >= 0 ? '#10B981' : '#EF4444'};">${results.finanzierung.cashflow_operativ_monat >= 0 ? '+' : ''}${formatCurrency(results.finanzierung.cashflow_operativ_monat)}</strong>
                                    </td>
                                </tr>
                                ` : ''}
                            </table>
                            
                            <!-- CTA -->
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%); border-radius: 12px; padding: 24px; text-align: center;">
                                        <p style="color: #ffffff; margin: 0 0 12px; font-size: 16px;">Möchtest du mehr berechnen?</p>
                                        <a href="https://tools.fintutto.de/rechner/rendite" style="display: inline-block; background-color: #ffffff; color: #4F46E5; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">Neue Berechnung starten</a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Vermietify Promo -->
                    <tr>
                        <td style="background-color: #f8fafc; padding: 30px 40px; border-top: 1px solid #e5e7eb;">
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td>
                                        <h3 style="color: #1f2937; margin: 0 0 8px; font-size: 16px;">🏠 Tipp: Vermietify</h3>
                                        <p style="color: #6b7280; margin: 0 0 12px; font-size: 14px;">Verwalte alle deine Immobilien an einem Ort – inkl. aller Premium-Rechner.</p>
                                        <a href="https://vermietify.de" style="color: #4F46E5; text-decoration: none; font-weight: 600; font-size: 14px;">Kostenlos testen →</a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 24px 40px; text-align: center; border-top: 1px solid #e5e7eb;">
                            <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                                Diese E-Mail wurde von FinTuttO gesendet.<br>
                                <a href="https://fintutto.de/impressum" style="color: #9ca3af;">Impressum</a> · 
                                <a href="https://fintutto.de/datenschutz" style="color: #9ca3af;">Datenschutz</a>
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        `;

        // Send the results email via Brevo
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'api-key': brevoApiKey
            },
            body: JSON.stringify({
                sender: {
                    name: 'FinTuttO Mietrendite-Rechner',
                    email: 'info@itour.guide'
                },
                to: [{ email }],
                subject: `🎉 Deine Mietrendite-Analyse: ${(results.bruttoRendite_gesamt || 0).toFixed(2)}% Brutto`,
                htmlContent
            })
        });

        if (!response.ok) {
            const error = await response.json();
            console.error('Brevo error:', error);
            return Response.json({ error: error.message || 'Failed to send results email' }, { status: 500 });
        }

        return Response.json({ 
            success: true, 
            message: 'Deine Analyse wurde an deine E-Mail gesendet!',
            email
        });

    } catch (error) {
        console.error('Error verifying email:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});
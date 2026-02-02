import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const reqClone = req.clone();
    const base44 = createClientFromRequest(reqClone);
    const body = await req.json();

    const { results, toolName = 'Mietrendite-Rechner' } = body;

    if (!results) {
      return Response.json({ error: 'Missing results' }, { status: 400 });
    }

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('de-DE', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(value || 0);
    };

    const formatPercent = (value) => {
      return (value || 0).toFixed(2) + '%';
    };

    // Build HTML for PDF
    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>${toolName} - Analyse</title>
        <style>
            * { margin: 0; padding: 0; }
            body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }
            .page { page-break-after: always; padding: 40px; }
            .header { 
                border-bottom: 3px solid #4F46E5; 
                padding-bottom: 20px; 
                margin-bottom: 30px;
            }
            .header h1 { 
                font-size: 28px; 
                color: #1f2937; 
                margin-bottom: 5px;
            }
            .header p { 
                color: #6b7280; 
                font-size: 12px;
            }
            .section {
                margin-bottom: 30px;
            }
            .section h2 {
                font-size: 16px;
                color: #1f2937;
                border-bottom: 2px solid #e5e7eb;
                padding-bottom: 8px;
                margin-bottom: 16px;
            }
            .metrics {
                display: grid;
                grid-template-columns: 1fr 1fr 1fr;
                gap: 15px;
                margin-bottom: 20px;
            }
            .metric-box {
                border: 1px solid #e5e7eb;
                padding: 15px;
                border-radius: 8px;
                background: #f9fafb;
            }
            .metric-label {
                font-size: 11px;
                color: #6b7280;
                margin-bottom: 5px;
            }
            .metric-value {
                font-size: 18px;
                font-weight: bold;
                color: #1f2937;
            }
            .metric-subtext {
                font-size: 10px;
                color: #9ca3af;
                margin-top: 3px;
            }
            table {
                width: 100%;
                border-collapse: collapse;
                margin: 15px 0;
            }
            th {
                background: #f3f4f6;
                padding: 10px;
                text-align: left;
                font-weight: bold;
                font-size: 12px;
                border-bottom: 2px solid #d1d5db;
            }
            td {
                padding: 8px 10px;
                font-size: 12px;
                border-bottom: 1px solid #e5e7eb;
            }
            tr:nth-child(even) {
                background: #f9fafb;
            }
            .highlight {
                background: #fef3c7;
                font-weight: bold;
            }
            .footer {
                margin-top: 40px;
                padding-top: 20px;
                border-top: 1px solid #e5e7eb;
                font-size: 10px;
                color: #6b7280;
            }
            .disclaimer {
                background: #eff6ff;
                border-left: 4px solid #3b82f6;
                padding: 12px;
                margin: 20px 0;
                font-size: 11px;
                color: #1e40af;
            }
        </style>
    </head>
    <body>
        <div class="page">
            <!-- Header -->
            <div class="header">
                <h1>${toolName}</h1>
                <p>Professionelle Immobilien-Analyse</p>
                <p>Erstellt am ${new Date().toLocaleDateString('de-DE')}</p>
            </div>

            <!-- Summary -->
            <div class="section">
                <h2>📊 Zusammenfassung</h2>
                <div class="metrics">
                    <div class="metric-box">
                        <div class="metric-label">Brutto-Rendite</div>
                        <div class="metric-value">${formatPercent(results.bruttoRendite_gesamt)}</div>
                    </div>
                    <div class="metric-box">
                        <div class="metric-label">Netto-Rendite</div>
                        <div class="metric-value">${formatPercent(results.nettoRendite)}</div>
                    </div>
                    <div class="metric-box">
                        <div class="metric-label">Bewertung</div>
                        <div class="metric-value" style="font-size: 16px;">${results.bewertung}</div>
                    </div>
                </div>
            </div>

            <!-- Investment -->
            <div class="section">
                <h2>💰 Investition</h2>
                <table>
                    <tr>
                        <td>Kaufpreis</td>
                        <td style="text-align: right; font-weight: bold;">${formatCurrency(results.kaufpreis)}</td>
                    </tr>
                    <tr>
                        <td>Kaufnebenkosten (${(results.kaufnebenkostenProzent || 0).toFixed(1)}%)</td>
                        <td style="text-align: right;">${formatCurrency(results.kaufnebenkosten)}</td>
                    </tr>
                    <tr class="highlight">
                        <td>Gesamtinvestition</td>
                        <td style="text-align: right;">${formatCurrency(results.gesamtinvestition)}</td>
                    </tr>
                </table>
            </div>

            <!-- Rental Income -->
            <div class="section">
                <h2>🏠 Mieteinnahmen</h2>
                <table>
                    <tr>
                        <td>Monatliche Miete</td>
                        <td style="text-align: right;">${formatCurrency(results.kaltmiete_monat)}</td>
                    </tr>
                    <tr>
                        <td>Jahresmiete (brutto)</td>
                        <td style="text-align: right;">${formatCurrency(results.jahresmiete_brutto)}</td>
                    </tr>
                    <tr>
                        <td>Mietausfall (${(results.mietausfallrisiko || 0).toFixed(1)}%)</td>
                        <td style="text-align: right;">−${formatCurrency(results.mietausfall)}</td>
                    </tr>
                    <tr class="highlight">
                        <td>Effektive Jahresmiete</td>
                        <td style="text-align: right;">${formatCurrency(results.jahresmiete_netto)}</td>
                    </tr>
                </table>
            </div>

            <!-- Operating Costs -->
            <div class="section">
                <h2>📋 Laufende Kosten</h2>
                <table>
                    <tr>
                        <td>Laufende Kosten / Jahr</td>
                        <td style="text-align: right;">${formatCurrency(results.laufende_kosten)}</td>
                    </tr>
                    <tr class="highlight">
                        <td>Reinertrag / Jahr</td>
                        <td style="text-align: right;">${formatCurrency(results.reinertrag)}</td>
                    </tr>
                    <tr>
                        <td>Cashflow / Monat</td>
                        <td style="text-align: right;">${formatCurrency(results.cashflow_monat)}</td>
                    </tr>
                </table>
            </div>

            ${results.finanzierung ? `
            <!-- Financing -->
            <div class="section">
                <h2>🏦 Finanzierung</h2>
                <table>
                    <tr>
                        <td>Eigenkapital</td>
                        <td style="text-align: right;">${formatCurrency(results.finanzierung.eigenkapital)}</td>
                    </tr>
                    <tr>
                        <td>Darlehen</td>
                        <td style="text-align: right;">${formatCurrency(results.finanzierung.darlehen)}</td>
                    </tr>
                    <tr>
                        <td>Beleihung</td>
                        <td style="text-align: right;">${(results.finanzierung.beleihung || 0).toFixed(1)}%</td>
                    </tr>
                    <tr>
                        <td>Zinssatz</td>
                        <td style="text-align: right;">${(results.finanzierung.zinssatz || 0).toFixed(2)}%</td>
                    </tr>
                    <tr>
                        <td>Jährliche Ratenzahlung</td>
                        <td style="text-align: right;">${formatCurrency(results.finanzierung.annuitaet_jahr)}</td>
                    </tr>
                    <tr class="highlight">
                        <td>Eigenkapitalrendite</td>
                        <td style="text-align: right;">${formatPercent(results.finanzierung.eigenkapitalRendite)}</td>
                    </tr>
                </table>
            </div>
            ` : ''}

            <!-- Key Metrics -->
            <div class="section">
                <h2>📈 Kennzahlen</h2>
                <table>
                    <tr>
                        <td>Kaufpreisfaktor</td>
                        <td style="text-align: right;">${(results.kaufpreisfaktor || 0).toFixed(1)}x</td>
                    </tr>
                    <tr>
                        <td>Mietmultiplikator</td>
                        <td style="text-align: right;">${(results.mietmultiplikator || 0).toFixed(1)} Jahre</td>
                    </tr>
                    <tr>
                        <td>Miete pro m²</td>
                        <td style="text-align: right;">${formatCurrency(results.miete_pro_qm)}/m²</td>
                    </tr>
                </table>
            </div>

            <!-- Disclaimer -->
            <div class="disclaimer">
                <strong>⚠️ Hinweis:</strong> Diese Analyse ist unverbindlich und dient nur zu Informationszwecken. 
                Bitte konsultieren Sie einen Finanzberater oder Steuerberater, bevor Sie Investitionsentscheidungen treffen.
            </div>

            <!-- Footer -->
            <div class="footer">
                <p><strong>FinTuttO ${toolName}</strong></p>
                <p>tools.fintutto.de | © 2026 FinTuttO GmbH</p>
            </div>
        </div>
    </body>
    </html>
    `;

    // Use html2pdf via CDN to generate PDF
    // For now, return the HTML and let frontend handle PDF generation
    return Response.json({
      success: true,
      html: htmlContent,
      filename: `mietrendite-analyse-${new Date().toISOString().split('T')[0]}.html`
    });

  } catch (error) {
    console.error('Error generating PDF:', error);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
});
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * OCR/Vision AI Service
 * Extrahiert Daten aus Dokumenten und Belegen
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      imageUrl,           // URL des Bildes
      imageBase64,        // Oder Base64
      imageMediaType,     // "image/jpeg" oder "image/png"
      extractionSchema,   // JSON Schema für Extraktion
      documentType        // "invoice", "receipt", "contract", etc.
    } = await req.json();

    if (!imageUrl && !imageBase64) {
      return Response.json({ 
        success: false, 
        error: 'Bitte Bild bereitstellen' 
      }, { status: 400 });
    }

    // Bild laden falls URL
    let base64Data = imageBase64;
    let mediaType = imageMediaType || 'image/jpeg';

    if (imageUrl && !imageBase64) {
      const imgResponse = await fetch(imageUrl);
      const imgBuffer = await imgResponse.arrayBuffer();
      base64Data = btoa(String.fromCharCode(...new Uint8Array(imgBuffer)));
      
      const contentType = imgResponse.headers.get('content-type');
      if (contentType) {
        mediaType = contentType;
      }
    }

    // System-Prompt basierend auf Dokumenttyp
    const systemPrompts = {
      invoice: `Du bist ein Experte für Rechnungsextraktion. Extrahiere alle relevanten Daten aus der Rechnung:
- Rechnungsnummer, Datum, Fälligkeitsdatum
- Lieferant (Name, Adresse, USt-ID)
- Posten (Beschreibung, Menge, Einzelpreis, Gesamtpreis)
- Netto, MwSt, Brutto
- Zahlungsinformationen (IBAN, etc.)

Antworte als strukturiertes JSON.`,
      
      receipt: `Du bist ein Experte für Belegextraktion. Extrahiere alle Daten:
- Geschäft/Restaurant Name
- Datum und Uhrzeit
- Artikel mit Preisen
- Summe, MwSt
- Zahlungsart

Antworte als JSON.`,
      
      contract: `Du bist ein Experte für Vertragsanalyse. Extrahiere:
- Vertragsparteien
- Vertragsdatum und Laufzeit
- Kündigungsfristen
- Kosten und Zahlungsbedingungen
- Wichtige Klauseln

Antworte als JSON.`,
      
      default: `Extrahiere alle strukturierten Daten aus dem Dokument. Antworte als JSON.`
    };

    const systemPrompt = systemPrompts[documentType] || systemPrompts.default;

    // aiCoreService aufrufen
    const response = await base44.functions.invoke('aiCoreService', {
      action: 'ocr',
      prompt: extractionSchema 
        ? `Extrahiere die Daten gemäß diesem Schema: ${JSON.stringify(extractionSchema)}`
        : 'Extrahiere alle relevanten Daten aus diesem Dokument.',
      systemPrompt,
      imageBase64: base64Data,
      imageMediaType: mediaType,
      userId: user.email,
      featureKey: 'ocr',
      model: 'claude-sonnet-4-20250514', // Vision-fähiges Modell
    });

    if (response.data?.success) {
      let extractedData;
      try {
        extractedData = JSON.parse(response.data.content);
      } catch {
        extractedData = { raw: response.data.content };
      }

      return Response.json({
        success: true,
        data: extractedData,
        usage: response.data.usage,
        model: response.data.model,
        document_type: documentType
      });
    } else {
      return Response.json({
        success: false,
        error: response.data?.error || 'OCR fehlgeschlagen'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('OCR error:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});
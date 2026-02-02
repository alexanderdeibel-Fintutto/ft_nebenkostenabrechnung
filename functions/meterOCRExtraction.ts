import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Extrahiert Zählerdaten aus Rechnungen via OCR + KI
 * Erstellt automatisch neue MeterReadings
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { file_url, property_id, unit_id } = await req.json();

    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    if (!file_url || !property_id) {
      return Response.json({ error: 'Missing file_url or property_id' }, { status: 400 });
    }

    // Extrahiere Zählerdaten mit KI
    const extractionResult = await base44.integrations.Core.InvokeLLM({
      prompt: `Analysiere diese Energierechnung und extrahiere alle Zählerdaten:
      
      Bitte extrahiere folgende Informationen:
      1. Zählertyp (Strom, Gas, Wasser, Heizung, Warmwasser)
      2. Zählernummer/Zähler-ID
      3. Aktueller Zählerstand (Zahlenwert)
      4. Messdatum
      5. Zählerstatus/Alter (falls angegeben)
      6. Wartungsinformationen (falls angegeben)
      
      Gib die Antwort als JSON zurück.`,
      file_urls: [file_url],
      response_json_schema: {
        type: 'object',
        properties: {
          meter_readings: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                meter_type: { type: 'string' },
                meter_number: { type: 'string' },
                reading_value: { type: 'number' },
                reading_date: { type: 'string' },
                meter_age_years: { type: 'number' },
                notes: { type: 'string' }
              }
            }
          },
          confidence: { type: 'number' }
        }
      }
    });

    const readings = [];
    const validationResults = [];

    for (const meter of extractionResult.meter_readings || []) {
      // Validiere und korrigiere extrahierte Daten
      const { data: validationData } = await base44.functions.invoke('validateAndCorrectOCRData', {
        extracted_data: meter,
        document_type: 'energy_bill',
        source_document_id: file_url
      });

      // Kategorisiere Zählertyp mit validierten Daten
      const categorized = await categorizeAndCreateMeter(
        base44,
        property_id,
        unit_id,
        validationData.validated_data,
        validationData.quality_score,
        file_url
      );

      readings.push(categorized);
      validationResults.push(validationData);
    }

    return Response.json({
      success: true,
      meters_created: readings.length,
      readings,
      validation_results: validationResults
    });

  } catch (error) {
    console.error('Meter OCR error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function categorizeAndCreateMeter(base44, property_id, unit_id, meter, confidence, source_doc_id) {
  // Normalisiere Zählertyp
  const meterTypeMap = {
    'strom': 'electricity',
    'electricity': 'electricity',
    'gas': 'gas',
    'wasser': 'water',
    'water': 'water',
    'heizung': 'heating',
    'heating': 'heating',
    'warmwasser': 'warmwater',
    'warmwater': 'warmwater'
  };

  const normalizedType = meterTypeMap[meter.meter_type?.toLowerCase()] || 'other';

  // Berechne Austausch-Priorität basierend auf Alter
  let needs_replacement = false;
  let replacement_priority = 'low';

  if (meter.meter_age_years) {
    if (meter.meter_age_years > 8) {
      replacement_priority = 'urgent';
      needs_replacement = true;
    } else if (meter.meter_age_years > 6) {
      replacement_priority = 'high';
      needs_replacement = true;
    } else if (meter.meter_age_years > 4) {
      replacement_priority = 'medium';
    }
  }

  const meterRecord = {
    property_id,
    unit_id: unit_id || null,
    meter_type: normalizedType,
    meter_number: meter.meter_number,
    reading_value: meter.reading_value,
    reading_date: meter.reading_date,
    meter_age_years: meter.meter_age_years || null,
    installation_date: meter.reading_date && meter.meter_age_years
      ? new Date(new Date(meter.reading_date).getTime() - (meter.meter_age_years * 365.25 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0]
      : null,
    needs_replacement,
    replacement_priority,
    extraction_confidence: confidence,
    source_document_id: source_doc_id,
    notes: meter.notes
  };

  const created = await base44.asServiceRole.entities.MeterReading.create(meterRecord);

  // Triggere Benachrichtigung wenn Austausch nötig
  if (needs_replacement) {
    try {
      await base44.asServiceRole.functions.invoke('triggerMeterMaintenanceAlert', {
        meter_id: created.id,
        meter_type: normalizedType,
        priority: replacement_priority,
        age_years: meter.meter_age_years
      });
    } catch (e) {
      console.error('Alert trigger failed:', e);
    }
  }

  return created;
}
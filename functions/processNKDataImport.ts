import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Verarbeitet CSV-Daten-Import für NK-Abrechnung
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { data, fileName } = await req.json();

    let contractsImported = 0;
    let costsImported = 0;
    let readingsImported = 0;
    const warnings = [];

    // Verarbeite Mietverträge
    if (data.contracts && data.contracts.length > 0) {
      for (const contract of data.contracts) {
        try {
          // Validiere erforderliche Felder
          if (!contract.mieter && !contract.tenant_id) {
            warnings.push(`Mietvertrag ohne Mieter-ID übersprungen`);
            continue;
          }

          // Speichere Vertrag
          await base44.asServiceRole.entities.LeaseContract.create({
            unit_id: contract.einheit || contract.unit_id,
            tenant_id: contract.mieter || contract.tenant_id,
            base_rent: parseFloat(contract.miete || contract.base_rent || 0),
            start_date: contract.beginn || contract.start_date,
            status: 'active'
          });

          contractsImported++;
        } catch (err) {
          warnings.push(`Fehler beim Import von Mietvertrag: ${err.message}`);
        }
      }
    }

    // Verarbeite Kosten
    if (data.costs && data.costs.length > 0) {
      for (const cost of data.costs) {
        try {
          await base44.asServiceRole.entities.OperatingCostItem.create({
            name: cost.kostenart || cost.cost_type,
            total_amount: parseFloat(cost.betrag || cost.amount || 0),
            allocation_key: cost.schlüssel || cost.allocation_key || 'sqm',
            is_allocatable: true
          });

          costsImported++;
        } catch (err) {
          warnings.push(`Fehler beim Import von Kosten: ${err.message}`);
        }
      }
    }

    // Verarbeite Heizstände
    if (data.heating_readings && data.heating_readings.length > 0) {
      for (const reading of data.heating_readings) {
        try {
          await base44.asServiceRole.entities.MeterReading.create({
            meter_type: 'heating',
            meter_number: reading.zählernummer || reading.meter_number,
            reading_value: parseFloat(reading.stand || reading.value || 0),
            reading_date: reading.datum || reading.date || new Date().toISOString().split('T')[0],
            property_id: reading.objekt || reading.property_id
          });

          readingsImported++;
        } catch (err) {
          warnings.push(`Fehler beim Import von Heizstand: ${err.message}`);
        }
      }
    }

    return Response.json({
      success: true,
      contracts_imported: contractsImported,
      costs_imported: costsImported,
      readings_imported: readingsImported,
      warnings: warnings.length > 0 ? warnings : null
    });

  } catch (error) {
    console.error('Import error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
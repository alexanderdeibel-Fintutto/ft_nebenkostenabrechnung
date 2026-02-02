import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Validiert und korrigiert OCR-Daten automatisch basierend auf Regeln
 * Reduziert manuelle Überprüfungen durch intelligente Korrektur
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { extracted_data, document_type, source_document_id } = await req.json();

    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    if (!extracted_data || !source_document_id) {
      return Response.json({ error: 'Missing parameters' }, { status: 400 });
    }

    // Lade alle aktiven Validierungsregeln
    const rules = await base44.asServiceRole.entities.OCRValidationRule.filter({
      is_active: true
    });

    // Sortiere nach Priorität
    rules.sort((a, b) => (b.priority || 0) - (a.priority || 0));

    const validatedData = { ...extracted_data };
    const validationReport = [];
    let qualityScore = 1.0;

    // Validiere und korrigiere jedes Feld
    for (const [fieldName, originalValue] of Object.entries(extracted_data)) {
      const applicableRules = rules.filter(r => r.field_name === fieldName);

      if (applicableRules.length === 0) {
        validationReport.push({
          field: fieldName,
          status: 'valid',
          original_value: originalValue,
          corrected_value: originalValue,
          confidence: 1.0
        });
        continue;
      }

      let correctedValue = originalValue;
      let status = 'valid';
      let appliedRule = null;
      let confidence = 1.0;

      // Wende Validierungsregeln an
      for (const rule of applicableRules) {
        if (rule.min_confidence && confidence < rule.min_confidence) {
          continue;
        }

        const validation = validateField(correctedValue, rule);

        if (!validation.isValid) {
          status = 'invalid';
          confidence = Math.max(0, confidence - 0.2);
          qualityScore -= 0.1;

          // Versuche zu korrigieren
          const correction = correctField(correctedValue, rule, extracted_data);
          if (correction) {
            correctedValue = correction;
            status = 'corrected';
            appliedRule = rule.rule_name;
          } else {
            status = 'flagged';
          }
        }
      }

      validationReport.push({
        field: fieldName,
        status,
        original_value: originalValue,
        corrected_value: correctedValue,
        rule_applied: appliedRule,
        confidence
      });

      validatedData[fieldName] = correctedValue;
    }

    // Berechne Gesamtqualität
    qualityScore = Math.max(0, Math.min(1, qualityScore));

    // Prüfe ob manuelle Überprüfung nötig ist
    const requiresManualReview = 
      qualityScore < 0.7 || 
      validationReport.some(r => r.status === 'flagged');

    // Speichere Validierungsergebnis
    const result = await base44.asServiceRole.entities.OCRValidationResult.create({
      source_document_id,
      extracted_data,
      validated_data: validatedData,
      validation_report: validationReport,
      overall_quality_score: qualityScore,
      requires_manual_review: requiresManualReview
    });

    return Response.json({
      success: true,
      validation_id: result.id,
      validated_data: validatedData,
      quality_score: qualityScore,
      requires_manual_review: requiresManualReview,
      changes_made: validationReport.filter(r => r.status !== 'valid').length
    });

  } catch (error) {
    console.error('Validation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

/**
 * Validiert ein Feld basierend auf Regel
 */
function validateField(value, rule) {
  if (value === null || value === undefined) {
    return { isValid: false };
  }

  switch (rule.validation_type) {
    case 'regex': {
      const regex = new RegExp(rule.validation_pattern);
      return { isValid: regex.test(String(value)) };
    }
    case 'range': {
      const [min, max] = rule.validation_pattern.split('-').map(Number);
      const num = Number(value);
      return { isValid: num >= min && num <= max };
    }
    case 'format': {
      // z.B. "DD.MM.YYYY", "email"
      return validateFormat(value, rule.validation_pattern);
    }
    case 'lookup': {
      const validValues = rule.validation_pattern.split(',').map(v => v.trim());
      return { isValid: validValues.includes(String(value)) };
    }
    default:
      return { isValid: true };
  }
}

/**
 * Versucht ein ungültiges Feld zu korrigieren
 */
function correctField(value, rule, fullData) {
  if (!rule.correction_rules || rule.correction_rules.length === 0) {
    return null;
  }

  let correctedValue = value;

  for (const correction of rule.correction_rules) {
    const regex = new RegExp(correction.condition);
    if (regex.test(String(correctedValue))) {
      // Ersetze mit Regex
      correctedValue = String(correctedValue).replace(
        new RegExp(correction.condition, 'g'),
        correction.replacement
      );
      return correctedValue;
    }
  }

  return null;
}

/**
 * Validiert Format (z.B. Datum, Email)
 */
function validateFormat(value, format) {
  const str = String(value).trim();

  const patterns = {
    'DD.MM.YYYY': /^\d{2}\.\d{2}\.\d{4}$/,
    'YYYY-MM-DD': /^\d{4}-\d{2}-\d{2}$/,
    'email': /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    'phone': /^\+?[\d\s\-()]{7,}$/,
    'number': /^\d+([.,]\d+)?$/,
    'meter_number': /^\d{8,12}$/
  };

  const regex = patterns[format];
  if (regex) {
    return { isValid: regex.test(str) };
  }

  return { isValid: true };
}
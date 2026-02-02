import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function NKQuickValidation({ statementId, data }) {
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    runValidation();
  }, [data, statementId]);

  const runValidation = async () => {
    const validations = [];

    // 1. Check: Alle Verträge haben Mieterdaten
    if (data?.contracts) {
      const contractsWithoutTenant = data.contracts.filter(c => !c.tenant_id);
      if (contractsWithoutTenant.length > 0) {
        validations.push({
          type: 'warning',
          message: `${contractsWithoutTenant.length} Vertrag(e) ohne Mieter-Zuordnung`
        });
      } else {
        validations.push({
          type: 'success',
          message: `${data.contracts.length} Verträge vollständig`
        });
      }
    }

    // 2. Check: Kosten eingegeben
    if (data?.costs && Object.keys(data.costs).length === 0) {
      validations.push({
        type: 'error',
        message: 'Keine Kosten eingegeben'
      });
    } else if (data?.costs) {
      const totalCosts = Object.values(data.costs).reduce((s, v) => s + v, 0);
      validations.push({
        type: 'success',
        message: `Kosten: ${totalCosts.toFixed(2)} €`
      });
    }

    // 3. Check: Heizstände
    if (data?.heating_data?.readings && Object.keys(data.heating_data.readings).length > 0) {
      validations.push({
        type: 'success',
        message: `${Object.keys(data.heating_data.readings).length} Heizstände eingegeben`
      });
    } else {
      validations.push({
        type: 'info',
        message: 'Keine Heizstände eingegeben'
      });
    }

    // 4. Check: Zeitraum
    if (data?.period_start && data?.period_end) {
      const days = Math.floor((new Date(data.period_end) - new Date(data.period_start)) / (1000 * 60 * 60 * 24)) + 1;
      if (days >= 350 && days <= 370) {
        validations.push({
          type: 'success',
          message: `Zeitraum: ${days} Tage (ein Jahr)`
        });
      } else if (days < 350 || days > 370) {
        validations.push({
          type: 'warning',
          message: `Zeitraum: ${days} Tage (ungewöhnlich für Jahresabrechnung)`
        });
      }
    }

    setChecks(validations);
    setLoading(false);
  };

  if (loading) return null;

  return (
    <Card className="border-blue-100 bg-blue-50/50">
      <CardContent className="pt-6 space-y-2">
        {checks.map((check, idx) => (
          <div key={idx} className="flex items-start gap-2 text-sm">
            {check.type === 'success' && <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />}
            {check.type === 'warning' && <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />}
            {check.type === 'error' && <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />}
            {check.type === 'info' && <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />}
            <span className="text-gray-700">{check.message}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
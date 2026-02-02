import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Copy, Check } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SepaTransferInstructions({ 
  productKey = 'CALC_PREMIUM',
  price = 29.99,
  onSuccess
}) {
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const sepaData = {
    iban: 'DE89370400440532013000',
    bic: 'COBADEHHXXX',
    beneficiary: 'FinTuttO GmbH',
    reference: `CALC_${Date.now()}`,
    amount: price.toFixed(2)
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConfirm = async () => {
    try {
      const response = await fetch('/api/confirmSepaPayment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productKey,
          price,
          reference: sepaData.reference
        })
      });

      const data = await response.json();
      if (data.success) {
        setConfirmed(true);
        if (onSuccess) onSuccess();
      }
    } catch (error) {
      alert('Fehler: ' + error.message);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 bg-blue-50 border border-blue-200 rounded-xl"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-900">🏦 SEPA Überweisung</h3>
        <Badge className="bg-blue-600">Kostenlos</Badge>
      </div>

      <div className="space-y-3 mb-6 font-mono text-sm">
        {[
          { label: 'IBAN', value: sepaData.iban },
          { label: 'BIC', value: sepaData.bic },
          { label: 'Empfänger', value: sepaData.beneficiary },
          { label: 'Betrag', value: `€${sepaData.amount}` },
          { label: 'Referenz', value: sepaData.reference }
        ].map((item) => (
          <div key={item.label} className="flex justify-between items-center p-2 bg-white rounded border border-blue-100">
            <span className="text-gray-700">{item.label}:</span>
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900">{item.value}</span>
              <button
                onClick={() => handleCopy(item.value)}
                className="p-1 hover:bg-blue-100 rounded transition"
                title="Kopieren"
              >
                {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-blue-600" />}
              </button>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-700 mb-4 flex items-start gap-2">
        <span>⚠️</span>
        <span>Bitte gib die <strong>Referenznummer</strong> als Verwendungszweck an, damit wir deine Zahlung automatisch zuordnen können.</span>
      </p>

      {!confirmed && (
        <Button 
          onClick={handleConfirm}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          ✓ Überweisung bestätigen
        </Button>
      )}

      {confirmed && (
        <div className="p-3 bg-green-50 border border-green-200 rounded text-green-800 text-sm font-medium">
          ✅ Deine Anfrage wurde registriert. Nach Eingang der Zahlung (1-2 Tage) wird dein Account aktiviert.
        </div>
      )}
    </motion.div>
  );
}
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Download, Zap, FileText, Building2, Loader2 } from 'lucide-react';
import { hasFeature } from './premiumFeatures';
import PremiumUpsellModal from './PremiumUpsellModal';
import { base44 } from '@/api/base44Client';

export default function ExportPDFOptions({ data, userTier = 'free', onUpgrade }) {
  const [exporting, setExporting] = useState(null);
  const [upsellModal, setUpsellModal] = useState(null);

  const pdfOptions = [
    {
      id: 'basic',
      name: 'Basis-PDF',
      description: '1-2 Seiten mit Kernergebnissen',
      price: 'Kostenlos',
      features: ['Zusammenfassung', 'Key Metrics'],
      icon: FileText,
      requiresTier: 'free',
      estimatedSize: '200 KB'
    },
    {
      id: 'visual',
      name: 'Premium-PDF mit Charts',
      description: '3-4 Seiten mit Visualisierungen',
      price: '€0,99',
      features: ['Alle Charts', 'Professionelles Layout', 'Deckblatt'],
      icon: Zap,
      requiresTier: 'visual',
      estimatedSize: '1.5 MB',
      badge: 'Beliebt'
    },
    {
      id: 'bank',
      name: 'Bank-Paket',
      description: '8-10 Seiten für Bankgespräche',
      price: '€29,99',
      features: [
        '10-Jahres-Prognose',
        'Steuerliche Analyse',
        'Checkliste',
        'Bank-Anschreiben'
      ],
      icon: Building2,
      requiresTier: 'bank',
      estimatedSize: '3 MB',
      badge: 'Empfohlen'
    }
  ];

  const handleExport = async (pdfType) => {
    const option = pdfOptions.find(o => o.id === pdfType);
    const canAccess = hasFeature(userTier, `${pdfType}_pdf` || pdfType === 'basic');

    if (!canAccess) {
      setUpsellModal(option);
      return;
    }

    setExporting(pdfType);
    try {
      // Get user design preferences
      const userPrefs = await base44.auth.me();
      const design = userPrefs?.pdf_design;
      const isMobile = window.innerWidth < 768;

      const response = await base44.functions.invoke('generatePDF', {
        pdfType,
        data,
        title: data.address || 'Mietrendite-Analyse',
        design,
        isMobile
      });

      // Download PDF
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Mietrendite-${pdfType}-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      // Analytics
      base44.analytics.track({
        eventName: 'pdf_exported',
        properties: {
          pdfType,
          userTier
        }
      });
    } catch (error) {
      console.error('PDF export error:', error);
    } finally {
      setExporting(null);
    }
  };

  return (
    <>
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          📥 PDF exportieren
        </h3>

        <div className="grid gap-4 md:grid-cols-3">
          {pdfOptions.map((option) => {
            const Icon = option.icon;
            const isLocked = !hasFeature(userTier, `${option.id}_pdf` && option.id !== 'basic');

            return (
              <motion.div
                key={option.id}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.2 }}
              >
                <Card className={`relative ${isLocked ? 'opacity-60' : ''} border-2 ${
                  option.id === 'visual' ? 'border-purple-400 shadow-lg' : 'border-gray-200'
                }`}>
                  {/* Badge */}
                  {option.badge && (
                    <div className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-600 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                      {option.badge}
                    </div>
                  )}

                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <Icon className="w-5 h-5 text-purple-600 mt-1" />
                        <div>
                          <CardTitle className="text-base">{option.name}</CardTitle>
                          <p className="text-sm text-gray-600 mt-1">
                            {option.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Features */}
                    <ul className="space-y-2 text-sm">
                      {option.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-gray-700">
                          <span className="text-green-600">✓</span>
                          {feature}
                        </li>
                      ))}
                    </ul>

                    {/* Meta Info */}
                    <div className="flex justify-between text-xs text-gray-500 pt-2 border-t border-gray-200">
                      <span>Größe: {option.estimatedSize}</span>
                      <span className="font-semibold text-gray-900">
                        {option.price}
                      </span>
                    </div>

                    {/* Button */}
                    <Button
                      onClick={() => handleExport(option.id)}
                      disabled={exporting === option.id}
                      className={`w-full ${
                        isLocked
                          ? 'bg-gray-400 hover:bg-gray-500'
                          : option.id === 'visual'
                          ? 'bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-700 hover:to-orange-600'
                          : 'bg-blue-600 hover:bg-blue-700'
                      } text-white font-semibold`}
                    >
                      {exporting === option.id ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin inline" />
                          Export...
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4 mr-2 inline" />
                          {isLocked ? 'Freischalten' : 'PDF herunterladen'}
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Upsell Modal */}
      <PremiumUpsellModal
        isOpen={!!upsellModal}
        feature={upsellModal}
        onClose={() => setUpsellModal(null)}
        onUpgrade={(tier) => onUpgrade?.(tier)}
      />
    </>
  );
}
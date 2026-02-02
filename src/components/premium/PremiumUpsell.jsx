import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Check, Zap, Lock, TrendingUp, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { TIER_CONFIG } from '../config/appConfig';

/**
 * Premium Upsell für Zähler-App
 * Zeigt verfügbare Premium-Tiers und deren Features
 */
export default function PremiumUpsell({ 
  currentTier = 'free',
  onSelectTier,
  compact = false,
  highlightTier = 'premium'
}) {
  const tiers = [
    {
      id: 'basic',
      name: 'Basic',
      price: 2.99,
      interval: 'Monat',
      description: 'Unbegrenzte Zähler in einem Objekt',
      features: [
        'Unbegrenzt Zähler (1 Objekt)',
        'OCR-Erkennung',
        'Versorgerverwaltung',
        'Kostenberechnung',
        'Verbrauchsanalyse',
        'PDF & CSV Export'
      ],
      color: 'blue',
      popular: false
    },
    {
      id: 'premium',
      name: 'Premium',
      price: 6.99,
      interval: 'Monat',
      description: 'Für 5 Objekte mit PV & Wärmepumpe',
      features: [
        'Alle Basic Features',
        'Bis zu 5 Objekte',
        'Anbietervergleich',
        'PV-Monitoring',
        'Wärmepumpen COP/JAZ',
        'Multi-User (3 Personen)',
        'API-Zugang',
        'Benchmark-Vergleich'
      ],
      color: 'purple',
      popular: true
    },
    {
      id: 'business',
      name: 'Business',
      price: 19.90,
      interval: 'Monat',
      description: 'Unbegrenzt für Profis & Teams',
      features: [
        'Alle Premium Features',
        'Unbegrenzte Objekte',
        'Unbegrenzte Zähler',
        'Unbegrenzte User',
        'Full API-Zugang',
        'White-Label Reports',
        'Vermietify-Sync',
        'Priority Support'
      ],
      color: 'orange',
      popular: false
    }
  ];

  if (compact) {
    return (
      <div className="space-y-2">
        {tiers.map(tier => (
          <CompactTierCard
            key={tier.id}
            tier={tier}
            currentTier={currentTier}
            onSelect={onSelectTier}
            isHighlighted={tier.id === highlightTier}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full mb-4">
          <Sparkles className="w-4 h-4 text-purple-600" />
          <span className="text-sm font-medium text-purple-900">Premium Upgrade</span>
        </div>
        <h2 className="text-2xl font-bold mb-2">Holen Sie mehr aus Ihren Zählern</h2>
        <p className="text-gray-600">Wählen Sie den passenden Plan für Ihre Bedürfnisse</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {tiers.map(tier => (
          <TierCard
            key={tier.id}
            tier={tier}
            currentTier={currentTier}
            onSelect={onSelectTier}
            isHighlighted={tier.id === highlightTier}
          />
        ))}
      </div>

      <div className="text-center mt-8 text-sm text-gray-500">
        <p>✓ Jederzeit kündbar • ✓ 14 Tage Geld-zurück-Garantie • ✓ Sichere Zahlung via Stripe</p>
      </div>
    </div>
  );
}

function TierCard({ tier, currentTier, onSelect, isHighlighted }) {
  const isCurrentTier = currentTier === tier.id;
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600'
  };

  return (
    <motion.div
      whileHover={{ y: -8 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={`relative overflow-hidden h-full flex flex-col ${
        isHighlighted ? 'ring-2 ring-purple-500 shadow-xl' : 'shadow-md'
      }`}>
        {tier.popular && (
          <div className="absolute top-0 right-0">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
              Beliebt
            </div>
          </div>
        )}

        <div className="p-6 flex-1">
          <h3 className="text-xl font-bold mb-2">{tier.name}</h3>
          <div className="mb-4">
            <span className="text-3xl font-bold">€{tier.price}</span>
            <span className="text-gray-500 text-sm">/{tier.interval}</span>
          </div>
          <p className="text-sm text-gray-600 mb-6">{tier.description}</p>

          <ul className="space-y-3 mb-6">
            {tier.features.map((feature, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-6 pt-0">
          {isCurrentTier ? (
            <Button disabled className="w-full" variant="outline">
              Aktueller Plan
            </Button>
          ) : (
            <Button
              onClick={() => onSelect?.(tier.id)}
              className={`w-full bg-gradient-to-r ${colorClasses[tier.color]} text-white hover:opacity-90`}
            >
              <Zap className="w-4 h-4 mr-2" />
              Jetzt upgraden
            </Button>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

function CompactTierCard({ tier, currentTier, onSelect, isHighlighted }) {
  const isCurrentTier = currentTier === tier.id;

  return (
    <div className={`p-4 rounded-lg border ${
      isHighlighted ? 'border-purple-500 bg-purple-50' : 'border-gray-200 bg-white'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold">{tier.name}</h4>
            {tier.popular && (
              <Badge className="bg-purple-100 text-purple-700 text-xs">Beliebt</Badge>
            )}
          </div>
          <p className="text-sm text-gray-600 mb-2">{tier.description}</p>
          <div className="text-lg font-bold text-blue-600">
            €{tier.price}/{tier.interval}
          </div>
        </div>
        
        <div className="ml-4">
          {isCurrentTier ? (
            <Badge variant="outline">Aktiv</Badge>
          ) : (
            <Button
              size="sm"
              onClick={() => onSelect?.(tier.id)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Wählen
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export { TierCard, CompactTierCard };
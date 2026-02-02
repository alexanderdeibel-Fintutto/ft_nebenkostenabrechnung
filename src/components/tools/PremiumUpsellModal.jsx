import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Sparkles, Check, TrendingUp } from 'lucide-react';
import { PREMIUM_FEATURES, TIERS } from '@/components/tools/premiumFeatures';

export default function PremiumUpsellModal({ isOpen, feature, onClose, onUpgrade }) {
  if (!isOpen || !feature) return null;

  const featureConfig = PREMIUM_FEATURES[feature.id?.toUpperCase()] || PREMIUM_FEATURES[feature.toUpperCase()];
  const tierConfig = TIERS[featureConfig?.minTier];

  const upgradeCost = (tierConfig?.price || 0) - (TIERS.free?.price || 0);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="bg-white rounded-xl max-w-md w-full shadow-2xl"
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-orange-500 p-6 rounded-t-xl relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-white hover:bg-white/20 rounded-full p-1 transition"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-white" />
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {featureConfig?.name}
                </h2>
                <p className="text-white/90 text-sm">
                  Upgrade auf {tierConfig?.name}
                </p>
              </div>
            </div>
          </div>

          <CardContent className="p-6 space-y-6">
            {/* Description */}
            <div>
              <p className="text-gray-700 text-sm leading-relaxed">
                {featureConfig?.description}
              </p>
            </div>

            {/* Features List */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                Du erhältst:
              </h3>
              <ul className="space-y-2">
                {featureConfig?.includes?.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-green-600 font-bold mt-1">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* Price Section */}
            <div className="bg-gradient-to-r from-purple-50 to-orange-50 border-2 border-purple-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-700 font-semibold">Preis:</span>
                <div className="text-right">
                  <div className="text-3xl font-bold text-purple-600">
                    {upgradeCost.toFixed(2)} €
                  </div>
                  <p className="text-xs text-gray-600">Einmalzahlung</p>
                </div>
              </div>
            </div>

            {/* Social Proof */}
            <div className="text-center py-3 border-t border-gray-200">
              <p className="text-xs text-gray-600">
                ⭐ <span className="font-semibold">1,200+</span> Immobilien-Profis nutzen bereits {featureConfig?.name}
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Vielleicht später
              </Button>
              <Button
                onClick={() => {
                  onUpgrade(featureConfig?.minTier);
                  onClose();
                }}
                className="flex-1 bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-700 hover:to-orange-600 text-white font-bold"
              >
                Jetzt upgraden
              </Button>
            </div>

            {/* Guarantee */}
            <p className="text-center text-xs text-gray-600 py-2">
              🔒 30 Tage Geld-zurück-Garantie • Keine versteckten Gebühren
            </p>
          </CardContent>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
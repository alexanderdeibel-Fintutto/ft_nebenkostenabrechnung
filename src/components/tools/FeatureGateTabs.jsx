import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Sparkles, TrendingUp, BarChart3 } from 'lucide-react';
import { PREMIUM_FEATURES, TIERS, hasFeature } from './premiumFeatures';

export default function FeatureGateTabs({ userTier = 'free', tabs, activeTab, onTabChange, onUpgrade }) {
  const getTabIcon = (tabId) => {
    switch (tabId) {
      case 'visualisierungen':
        return <BarChart3 className="w-4 h-4" />;
      case 'ki_analyse':
        return <Sparkles className="w-4 h-4" />;
      case 'steuer':
        return <TrendingUp className="w-4 h-4" />;
      case 'prognose':
        return <TrendingUp className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const isFeatureAvailable = (tabId) => {
    return hasFeature(userTier, tabId);
  };

  const getUpgradeInfo = (tabId) => {
    const feature = PREMIUM_FEATURES[tabId.toUpperCase()];
    if (!feature) return null;
    
    const currentTier = TIERS[userTier];
    const requiredTier = TIERS[feature.minTier];
    
    return {
      current: currentTier?.price || 0,
      required: requiredTier?.price || 0,
      cost: (requiredTier?.price || 0) - (currentTier?.price || 0),
      tier: feature.minTier,
      feature: feature.name
    };
  };

  const handleLockedTabClick = (tabId) => {
    const upgrade = getUpgradeInfo(tabId);
    if (upgrade && onUpgrade) {
      onUpgrade({
        feature: upgrade.feature,
        tier: upgrade.tier,
        price: upgrade.cost
      });
    }
  };

  return (
    <div className="w-full">
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 mb-6 pb-4 border-b border-gray-200">
        {tabs.map((tab) => {
          const isAvailable = isFeatureAvailable(tab.id);
          const icon = getTabIcon(tab.id);
          
          return (
            <motion.button
              key={tab.id}
              onClick={() => {
                if (isAvailable) {
                  onTabChange(tab.id);
                } else {
                  handleLockedTabClick(tab.id);
                }
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                isAvailable
                  ? activeTab === tab.id
                    ? 'bg-gradient-to-r from-purple-600 to-orange-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  : 'bg-gray-50 text-gray-400 cursor-not-allowed opacity-60'
              }`}
            >
              {icon}
              <span>{tab.label}</span>
              {!isAvailable && <Lock className="w-3 h-3 ml-1" />}
            </motion.button>
          );
        })}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {tabs.map((tab) => {
          if (tab.id !== activeTab) return null;
          
          const isAvailable = isFeatureAvailable(tab.id);

          if (!isAvailable) {
            const upgrade = getUpgradeInfo(tab.id);
            return (
              <motion.div
                key={tab.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="border-2 border-dashed border-purple-200 bg-gradient-to-br from-purple-50 to-orange-50">
                  <CardContent className="p-12 text-center">
                    <Lock className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {tab.label} freischalten
                    </h3>
                    <p className="text-gray-700 mb-6 max-w-md mx-auto">
                      Upgrade auf <span className="font-semibold">{upgrade?.tier?.toUpperCase()}</span> und erhalte Zugriff auf:
                    </p>
                    
                    {/* Feature List */}
                    <ul className="space-y-2 text-left max-w-xs mx-auto mb-6">
                      {PREMIUM_FEATURES[tab.id.toUpperCase()]?.includes?.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-gray-700">
                          <span className="text-green-600">✓</span>
                          {feature}
                        </li>
                      ))}
                    </ul>

                    {/* Upgrade Button */}
                    <Button
                      onClick={() => handleLockedTabClick(tab.id)}
                      className="bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-700 hover:to-orange-600 text-white font-bold px-8 py-3 mb-3"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Jetzt upgraden
                      {upgrade?.cost > 0 && ` (+${upgrade.cost.toFixed(2)}€)`}
                    </Button>

                    <p className="text-xs text-gray-600 mt-4">
                      Einmalzahlung • Sofort Zugriff • 30 Tage Geld-zurück-Garantie
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          }

          return (
            <motion.div
              key={tab.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {tab.content}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
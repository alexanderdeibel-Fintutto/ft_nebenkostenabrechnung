import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import CrossSellModal from './CrossSellModal';
import CrossSellBanner from './CrossSellBanner';
import CrossSellToast from './CrossSellToast';
import CrossSellInline from './CrossSellInline';

const CrossSellContext = createContext(null);

export function CrossSellProvider({ children, appSource = 'tools' }) {
  const [recommendation, setRecommendation] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);

  // Max 1 Cross-Sell pro Session
  const MAX_PER_SESSION = 1;

  // Event-Handler für Cross-Sell Trigger
  const triggerCrossSell = useCallback(async (eventType, eventData = {}) => {
    // Session-Limit prüfen
    if (sessionCount >= MAX_PER_SESSION) {
      return;
    }

    try {
      const response = await base44.functions.invoke('getCrossSellRecommendation', {
        event_type: eventType,
        event_data: eventData,
        current_page: window.location.pathname,
        source_app: appSource,
        tool_id: eventData.tool_id
      });

      if (response.data?.show_recommendation) {
        setRecommendation(response.data);
        setSessionCount(prev => prev + 1);
        
        // Timing beachten
        const timing = response.data.timing;
        if (timing?.delay_seconds) {
          setTimeout(() => setIsVisible(true), timing.delay_seconds * 1000);
        } else if (timing?.show_immediately !== false) {
          setIsVisible(true);
        }
      }
    } catch (error) {
      console.error('CrossSell Error:', error);
    }
  }, [appSource, sessionCount]);

  // Klick tracken
  const handleClick = useCallback(async () => {
    if (recommendation?.event_id) {
      try {
        await base44.functions.invoke('trackCrossSellEvent', {
          event_id: recommendation.event_id,
          action: 'click'
        });
      } catch (e) {
        console.error('Track click error:', e);
      }
    }
    
    // Navigation
    const url = recommendation?.messaging?.cta_url;
    if (url) {
      if (url.startsWith('http')) {
        window.open(url, '_blank');
      } else {
        window.location.href = url;
      }
    }
    
    setIsVisible(false);
    setRecommendation(null);
  }, [recommendation]);

  // Dismiss tracken
  const handleDismiss = useCallback(async () => {
    if (recommendation?.event_id) {
      try {
        await base44.functions.invoke('trackCrossSellEvent', {
          event_id: recommendation.event_id,
          action: 'dismiss'
        });
      } catch (e) {
        console.error('Track dismiss error:', e);
      }
    }
    
    setIsVisible(false);
    setRecommendation(null);
  }, [recommendation]);

  // Globale Event-Listener für Custom Events
  useEffect(() => {
    const handleLimitReached = (e) => triggerCrossSell('limit_reached', e.detail);
    const handleFeatureBlocked = (e) => triggerCrossSell('feature_blocked', e.detail);
    const handleSuccess = (e) => triggerCrossSell('success', e.detail);
    const handleToolCompleted = (e) => triggerCrossSell('tool_completed', e.detail);
    const handlePremiumClicked = (e) => triggerCrossSell('premium_feature_clicked', e.detail);

    window.addEventListener('fintutto:limit_reached', handleLimitReached);
    window.addEventListener('fintutto:feature_blocked', handleFeatureBlocked);
    window.addEventListener('fintutto:success', handleSuccess);
    window.addEventListener('fintutto:tool_completed', handleToolCompleted);
    window.addEventListener('fintutto:premium_clicked', handlePremiumClicked);

    return () => {
      window.removeEventListener('fintutto:limit_reached', handleLimitReached);
      window.removeEventListener('fintutto:feature_blocked', handleFeatureBlocked);
      window.removeEventListener('fintutto:success', handleSuccess);
      window.removeEventListener('fintutto:tool_completed', handleToolCompleted);
      window.removeEventListener('fintutto:premium_clicked', handlePremiumClicked);
    };
  }, [triggerCrossSell]);

  // Render Empfehlung basierend auf Placement
  const renderRecommendation = () => {
    if (!isVisible || !recommendation) return null;

    const placement = recommendation.placement?.location || 'modal';

    switch (placement) {
      case 'modal':
        return (
          <CrossSellModal 
            recommendation={recommendation}
            onAccept={handleClick}
            onDismiss={handleDismiss}
          />
        );
      case 'banner':
        return (
          <CrossSellBanner 
            recommendation={recommendation}
            onAccept={handleClick}
            onDismiss={handleDismiss}
          />
        );
      case 'toast':
        return (
          <CrossSellToast 
            recommendation={recommendation}
            onAccept={handleClick}
            onDismiss={handleDismiss}
          />
        );
      case 'inline':
        return null; // Inline wird separat gerendert
      default:
        return null;
    }
  };

  // Inline-Empfehlung für direkte Einbettung
  const getInlineRecommendation = useCallback(() => {
    if (recommendation?.placement?.location === 'inline') {
      return {
        ...recommendation,
        onAccept: handleClick,
        onDismiss: handleDismiss
      };
    }
    return null;
  }, [recommendation, handleClick, handleDismiss]);

  return (
    <CrossSellContext.Provider value={{ 
      triggerCrossSell, 
      getInlineRecommendation,
      hasActiveRecommendation: !!recommendation 
    }}>
      {children}
      {renderRecommendation()}
    </CrossSellContext.Provider>
  );
}

export const useCrossSell = () => {
  const context = useContext(CrossSellContext);
  if (!context) {
    return { 
      triggerCrossSell: () => {}, 
      getInlineRecommendation: () => null,
      hasActiveRecommendation: false 
    };
  }
  return context;
};

export default CrossSellProvider;
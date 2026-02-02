// Cross-Sell Engine - Exports

export { CrossSellProvider, useCrossSell } from './CrossSellProvider';
export { default as CrossSellModal } from './CrossSellModal';
export { default as CrossSellBanner } from './CrossSellBanner';
export { default as CrossSellToast } from './CrossSellToast';
export { default as CrossSellInline } from './CrossSellInline';
export { default as crossSellConfig } from './crossSellConfig';

// Helper zum Triggern von Events
export const triggerCrossSellEvent = (eventName, detail = {}) => {
  window.dispatchEvent(new CustomEvent(`fintutto:${eventName}`, { detail }));
};

// Convenience-Funktionen
export const triggerLimitReached = (limitType, current, max) => {
  triggerCrossSellEvent('limit_reached', { limit_type: limitType, current, max });
};

export const triggerFeatureBlocked = (feature) => {
  triggerCrossSellEvent('feature_blocked', { feature });
};

export const triggerToolCompleted = (toolId, results = {}) => {
  triggerCrossSellEvent('tool_completed', { tool_id: toolId, results });
};

export const triggerPremiumClicked = (toolId, feature) => {
  triggerCrossSellEvent('premium_clicked', { tool_id: toolId, feature });
};

export const triggerSuccess = (action, details = {}) => {
  triggerCrossSellEvent('success', { action, ...details });
};
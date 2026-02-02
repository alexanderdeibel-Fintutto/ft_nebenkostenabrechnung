import { css } from '@emotion/react';

// Hover Effects Library
export const hoverEffects = {
  lift: {
    className: 'hover:-translate-y-1 hover:shadow-lg transition-all duration-200'
  },
  glow: {
    className: 'hover:shadow-glow-purple transition-all duration-300'
  },
  scale: {
    className: 'hover:scale-105 transition-transform duration-200'
  },
  colorShift: {
    className: 'hover:text-purple-600 dark:hover:text-purple-400 transition-colors duration-200'
  },
  borderGlow: {
    className: 'hover:border-purple-500 hover:shadow-lg transition-all duration-200'
  },
  backgroundGlow: {
    className: 'hover:bg-gradient-to-r hover:from-purple-100 hover:to-orange-100 dark:hover:from-purple-900/30 dark:hover:to-orange-900/30 transition-all duration-200'
  },
  slideIn: {
    className: 'hover:translate-x-1 transition-transform duration-200'
  },
  rotate: {
    className: 'hover:rotate-1 transition-transform duration-200'
  },
  fadeUp: {
    className: 'hover:opacity-80 hover:-translate-y-0.5 transition-all duration-200'
  }
};

// Factory function for combining effects
export function useHoverEffect(effect) {
  return hoverEffects[effect]?.className || '';
}

export function combineHoverEffects(...effects) {
  return effects.map(e => hoverEffects[e]?.className).join(' ');
}
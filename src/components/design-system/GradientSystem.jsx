import React from 'react';

// Gradient Presets
export const GRADIENTS = {
  primary: 'from-purple-600 to-orange-500',
  secondary: 'from-blue-600 to-teal-500',
  success: 'from-green-600 to-emerald-500',
  warning: 'from-amber-600 to-orange-500',
  error: 'from-red-600 to-pink-500',
  cool: 'from-slate-600 to-purple-500',
  warm: 'from-orange-400 to-red-500',
  neon: 'from-cyan-400 to-blue-500',
  sunset: 'from-pink-600 to-yellow-500',
  night: 'from-indigo-600 to-purple-900'
};

export function GradientText({ gradient = 'primary', children, className = '' }) {
  return (
    <span className={`bg-gradient-to-r ${GRADIENTS[gradient]} bg-clip-text text-transparent ${className}`}>
      {children}
    </span>
  );
}

export function GradientButton({ gradient = 'primary', children, ...props }) {
  return (
    <button
      className={`bg-gradient-to-r ${GRADIENTS[gradient]} text-white px-6 py-2 rounded-lg font-medium hover:shadow-lg transition-shadow`}
      {...props}
    >
      {children}
    </button>
  );
}

export function GradientBg({ gradient = 'primary', children, className = '' }) {
  return (
    <div className={`bg-gradient-to-br ${GRADIENTS[gradient]} ${className}`}>
      {children}
    </div>
  );
}

export function GradientBorder({ gradient = 'primary', children, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <div className={`absolute inset-0 bg-gradient-to-r ${GRADIENTS[gradient]} rounded-lg`} />
      <div className="relative bg-white dark:bg-gray-900 rounded-lg m-0.5">
        {children}
      </div>
    </div>
  );
}
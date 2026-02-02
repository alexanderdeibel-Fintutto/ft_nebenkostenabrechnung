import React from 'react';
import { cn } from '@/lib/utils';

export default function TouchOptimizedButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  icon = null,
  className = ''
}) {
  const variants = {
    primary: 'bg-gradient-to-r from-purple-600 to-orange-500 text-white active:from-purple-700 active:to-orange-600',
    secondary: 'bg-gray-100 text-gray-900 active:bg-gray-200',
    outline: 'border-2 border-purple-600 text-purple-600 active:bg-purple-50'
  };

  const sizes = {
    sm: 'h-10 px-3 text-sm',
    md: 'h-12 px-4 text-base',
    lg: 'h-14 px-6 text-lg'
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex items-center justify-center gap-2 rounded-xl font-semibold',
        'transition-all duration-150 active:scale-95',
        'touch-manipulation select-none',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </button>
  );
}
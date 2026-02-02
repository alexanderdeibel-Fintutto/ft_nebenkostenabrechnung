import React, { Suspense, lazy } from 'react';
import { Loader } from 'lucide-react';

const LoadingFallback = ({ text = 'Lädt...' }) => (
  <div className="flex items-center justify-center p-8">
    <div className="flex flex-col items-center gap-2">
      <Loader className="h-6 w-6 animate-spin text-purple-600" />
      <p className="text-sm text-gray-600">{text}</p>
    </div>
  </div>
);

export function lazyLoadComponent(importFn) {
  const LazyComponent = lazy(importFn);
  
  return function LazyWrapper(props) {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
}

// Preload utility
export function preloadComponent(importFn) {
  return importFn();
}

// Usage example:
// const HeavyComponent = lazyLoadComponent(() => import('./HeavyComponent'));
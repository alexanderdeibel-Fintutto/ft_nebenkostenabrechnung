import React, { useState, useRef } from 'react';
import { Loader } from 'lucide-react';

export default function PullToRefresh({ onRefresh, children }) {
  const [pulling, setPulling] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const startY = useRef(0);
  const currentY = useRef(0);

  const handleTouchStart = (e) => {
    if (window.scrollY === 0) {
      startY.current = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e) => {
    if (window.scrollY === 0 && !refreshing) {
      currentY.current = e.touches[0].clientY;
      const distance = currentY.current - startY.current;

      if (distance > 0 && distance < 150) {
        setPullDistance(distance);
        setPulling(true);
      }
    }
  };

  const handleTouchEnd = async () => {
    if (pullDistance > 80 && !refreshing) {
      setRefreshing(true);
      setPullDistance(60);
      
      try {
        await onRefresh();
      } catch (error) {
        console.error('Refresh failed:', error);
      } finally {
        setRefreshing(false);
        setPullDistance(0);
        setPulling(false);
      }
    } else {
      setPullDistance(0);
      setPulling(false);
    }
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative"
    >
      {/* Pull indicator */}
      <div
        className="absolute top-0 left-0 right-0 flex justify-center transition-all duration-200"
        style={{
          transform: `translateY(${Math.min(pullDistance - 60, 0)}px)`,
          opacity: pulling ? 1 : 0
        }}
      >
        <div className="bg-white rounded-full p-2 shadow-lg">
          <Loader
            className={`h-5 w-5 text-purple-600 ${
              refreshing ? 'animate-spin' : ''
            }`}
            style={{
              transform: `rotate(${pullDistance * 3}deg)`
            }}
          />
        </div>
      </div>

      {children}
    </div>
  );
}
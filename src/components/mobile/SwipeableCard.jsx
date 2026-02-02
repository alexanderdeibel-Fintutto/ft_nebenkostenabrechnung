import React, { useState, useRef } from 'react';
import { Trash2, Archive } from 'lucide-react';

export default function SwipeableCard({ children, onDelete, onArchive }) {
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const currentX = useRef(0);

  const handleTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
    setIsDragging(true);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    currentX.current = e.touches[0].clientX;
    const diff = currentX.current - startX.current;
    
    // Limit swipe distance
    if (diff < 0 && diff > -120) {
      setOffsetX(diff);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    
    if (offsetX < -80) {
      // Trigger action
      setOffsetX(-100);
    } else {
      setOffsetX(0);
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* Action buttons (revealed on swipe) */}
      <div className="absolute right-0 top-0 bottom-0 flex items-center gap-2 pr-2">
        <button
          onClick={() => {
            onArchive?.();
            setOffsetX(0);
          }}
          className="h-10 w-10 rounded-lg bg-orange-500 text-white flex items-center justify-center touch-manipulation"
        >
          <Archive className="h-5 w-5" />
        </button>
        <button
          onClick={() => {
            onDelete?.();
            setOffsetX(0);
          }}
          className="h-10 w-10 rounded-lg bg-red-500 text-white flex items-center justify-center touch-manipulation"
        >
          <Trash2 className="h-5 w-5" />
        </button>
      </div>

      {/* Card content */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative bg-white transition-transform duration-200 touch-pan-y"
        style={{
          transform: `translateX(${offsetX}px)`
        }}
      >
        {children}
      </div>
    </div>
  );
}
import { useState, useEffect, useCallback } from 'react';

export function useTimeout(callback, delay = 5000, autoStart = true) {
  const [isActive, setIsActive] = useState(autoStart);
  const [remainingTime, setRemainingTime] = useState(delay);

  const clear = useCallback(() => {
    setIsActive(false);
    setRemainingTime(delay);
  }, [delay]);

  const start = useCallback(() => {
    setIsActive(true);
    setRemainingTime(delay);
  }, [delay]);

  const reset = useCallback(() => {
    setRemainingTime(delay);
  }, [delay]);

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      setRemainingTime(prev => {
        if (prev <= 100) {
          setIsActive(false);
          callback();
          return 0;
        }
        return prev - 100;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isActive, callback]);

  return { isActive, remainingTime, start, clear, reset };
}
import { useState, useCallback } from 'react';

let toastId = 0;

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((options) => {
    const id = ++toastId;
    const toast = {
      id,
      type: 'info',
      duration: 5000,
      ...options
    };

    setToasts(prev => [...prev, toast]);
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = useCallback((message, type = 'info') => {
    addToast({ message, type });
  }, [addToast]);

  toast.success = (message, title) => addToast({ message, title, type: 'success' });
  toast.error = (message, title) => addToast({ message, title, type: 'error' });
  toast.warning = (message, title) => addToast({ message, title, type: 'warning' });
  toast.info = (message, title) => addToast({ message, title, type: 'info' });

  return {
    toasts,
    addToast,
    removeToast,
    toast
  };
}
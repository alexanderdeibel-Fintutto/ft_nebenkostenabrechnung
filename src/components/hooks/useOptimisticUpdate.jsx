import { useState, useCallback } from 'react';
import { toast } from 'sonner';

export function useOptimisticUpdate() {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);

  const updateOptimistically = useCallback(async (
    currentData,
    updateFn,
    rollbackFn,
    optimisticData
  ) => {
    setIsPending(true);
    setError(null);

    // Optimistically update UI immediately
    const previousData = currentData;
    let newData = optimisticData || updateFn(currentData);

    try {
      // Execute server update
      await rollbackFn(newData);
      toast.success('Erfolgreich aktualisiert');
      return newData;
    } catch (err) {
      // Rollback on error
      setError(err.message);
      toast.error('Update fehlgeschlagen, rückgängig gemacht');
      return previousData;
    } finally {
      setIsPending(false);
    }
  }, []);

  return { updateOptimistically, isPending, error };
}
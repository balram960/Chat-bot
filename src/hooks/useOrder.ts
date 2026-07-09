// useOrder — tracks the currently displayed order in the Order Profile
// Tracker. The chat agent pushes actions (show_order / initiate_return) into
// this hook, which fetches the latest order state from the backend.

import { useCallback, useEffect, useState } from 'react';
import { confirmReturn, fetchOrder } from '../api';
import type { Order } from '../types';

export interface UseOrderResult {
  order: Order | null;
  loading: boolean;
  error: string | null;
  showOrder: (orderNumber: string) => Promise<void>;
  startReturn: (orderNumber: string) => Promise<void>;
  clear: () => void;
}

export function useOrder(): UseOrderResult {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const showOrder = useCallback(async (orderNumber: string) => {
    setLoading(true);
    setError(null);
    try {
      const next = await fetchOrder(orderNumber);
      setOrder(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load order');
    } finally {
      setLoading(false);
    }
  }, []);

  const startReturn = useCallback(async (orderNumber: string) => {
    setLoading(true);
    setError(null);
    try {
      await confirmReturn(orderNumber);
      const next = await fetchOrder(orderNumber);
      setOrder(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to start return');
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setOrder(null);
    setError(null);
  }, []);

  // Reset error automatically after a few seconds.
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 4000);
    return () => clearTimeout(t);
  }, [error]);

  return { order, loading, error, showOrder, startReturn, clear };
}

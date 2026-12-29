import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../services/api";

/**
 * Polls a FoodExpress order detail endpoint periodically for live status updates.
 */
export default function useOrderPolling(orderNumber, enabled = true, intervalMs = 10000) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!orderNumber) return;
    try {
      const res = await apiRequest(`/api/orders/${encodeURIComponent(orderNumber)}/`);
      setOrder(res.order);
      setError("");
    } catch (err) {
      setOrder(null);
      setError(err.message || "Order not found");
    } finally {
      setLoading(false);
    }
  }, [orderNumber]);

  useEffect(() => {
    if (!enabled || !orderNumber) {
      setLoading(false);
      return;
    }
    setLoading(true);
    refresh();
    const timer = setInterval(refresh, intervalMs);
    return () => clearInterval(timer);
  }, [enabled, orderNumber, intervalMs, refresh]);

  return { order, loading, error, refresh };
}

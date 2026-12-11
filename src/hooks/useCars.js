import { useCallback, useEffect, useState } from "react";
import { fallbackCars } from "@/data/cars";
import { carService } from "@/services/carService";

export function useCars(params = null) {
  const [cars, setCars] = useState(fallbackCars);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [usingFallback, setUsingFallback] = useState(false);

  const paramsKey = params ? JSON.stringify(params) : "";

  const fetchCars = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const parsed = paramsKey ? JSON.parse(paramsKey) : { limit: 100 };
      const res = await carService.list(parsed);
      if (Array.isArray(res.items) && res.items.length >= 0) {
        setCars(res.items);
        setUsingFallback(false);
      }
    } catch (err) {
      setUsingFallback(true);
      setError(err instanceof Error ? err.message : "Could not load vehicles from API.");
    } finally {
      setLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => {
    fetchCars();
  }, [fetchCars]);

  return { cars, loading, error, usingFallback, refetch: fetchCars };
}

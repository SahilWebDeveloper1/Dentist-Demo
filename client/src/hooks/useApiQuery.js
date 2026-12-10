import { useCallback, useEffect, useState } from "react";

export function useApiQuery(fetcher, deps = [], { enabled = true } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState("");

  const execute = useCallback(async () => {
    if (!enabled) return null;
    setLoading(true);
    setError("");
    try {
      const result = await fetcher();
      setData(result);
      return result;
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
      return null;
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return undefined;
    }

    let ignore = false;

    (async () => {
      setLoading(true);
      setError("");
      try {
        const result = await fetcher();
        if (!ignore) setData(result);
      } catch (err) {
        if (!ignore) {
          setError(err?.message || "Something went wrong. Please try again.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  return { data, setData, loading, error, refetch: execute };
}

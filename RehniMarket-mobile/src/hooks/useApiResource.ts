/** Carga un recurso de la API al montar, con estados de carga/error y recarga manual. */
import { useCallback, useEffect, useState } from "react";

import { logApiError } from "@/api/apiError";

interface ResourceState<T> {
  data: T | null;
  loading: boolean;
  failed: boolean;
  error: unknown;
}

export interface ApiResource<T> extends ResourceState<T> {
  reload: () => void;
}

// `fetcher` debe ser estable (useCallback): cada cambio dispara una nueva petición.
export function useApiResource<T>(fetcher: () => Promise<T>, context: string): ApiResource<T> {
  const [state, setState] = useState<ResourceState<T>>({
    data: null,
    loading: true,
    failed: false,
    error: null,
  });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetcher().then(
      (data) => {
        if (!cancelled) setState({ data, loading: false, failed: false, error: null });
      },
      (error) => {
        if (cancelled) return;
        logApiError(context, error);
        setState((prev) => ({ ...prev, loading: false, failed: true, error }));
      },
    );

    return () => {
      cancelled = true;
    };
  }, [fetcher, context, version]);

  const reload = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, failed: false, error: null }));
    setVersion((value) => value + 1);
  }, []);

  return { ...state, reload };
}

/** Lista paginada con carga incremental, pull-to-refresh y reintento (catálogo, pedidos, billetera). */
import { useCallback, useEffect, useState } from "react";

import { logApiError } from "@/api/apiError";

export interface Page<T> {
  items: T[];
  page: number;
  total_pages: number;
  total: number;
}

export type FetchPage<T> = (page: number) => Promise<Page<T>>;

interface Loaded<T> {
  source: FetchPage<T> | null;
  version: number;
  items: T[];
  page: number;
  totalPages: number;
  total: number;
  failed: boolean;
}

export interface PaginatedList<T> {
  items: T[];
  total: number;
  loading: boolean;
  loadingMore: boolean;
  refreshing: boolean;
  failed: boolean;
  hasMore: boolean;
  loadMore: () => void;
  refresh: () => void;
  retry: () => void;
}

// `fetchPage` debe ser estable (useCallback): al cambiar (nueva búsqueda o filtro) se recarga desde la página 1.
export function usePaginatedList<T>(fetchPage: FetchPage<T>, context: string): PaginatedList<T> {
  const [version, setVersion] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loaded, setLoaded] = useState<Loaded<T>>({
    source: null,
    version: -1,
    items: [],
    page: 1,
    totalPages: 1,
    total: 0,
    failed: false,
  });

  useEffect(() => {
    let cancelled = false;

    fetchPage(1).then(
      (response) => {
        if (cancelled) return;
        setLoaded({
          source: fetchPage,
          version,
          items: response.items,
          page: response.page,
          totalPages: response.total_pages,
          total: response.total,
          failed: false,
        });
        setRefreshing(false);
      },
      (error) => {
        if (cancelled) return;
        logApiError(context, error);
        setLoaded((prev) => ({ ...prev, source: fetchPage, version, failed: true }));
        setRefreshing(false);
      },
    );

    return () => {
      cancelled = true;
    };
  }, [fetchPage, version, context]);

  // Los datos guardados pertenecen a otra búsqueda o a una recarga anterior: hay una petición en curso.
  const stale = loaded.source !== fetchPage || loaded.version !== version;

  const loadMore = useCallback(async () => {
    if (stale || refreshing || loadingMore || loaded.failed || loaded.page >= loaded.totalPages) {
      return;
    }

    setLoadingMore(true);
    try {
      const response = await fetchPage(loaded.page + 1);
      setLoaded((prev) =>
        prev.source === fetchPage && prev.version === version
          ? {
              ...prev,
              items: [...prev.items, ...response.items],
              page: response.page,
              totalPages: response.total_pages,
              total: response.total,
            }
          : prev,
      );
    } catch (error) {
      logApiError(`${context} (más resultados)`, error);
    } finally {
      setLoadingMore(false);
    }
  }, [stale, refreshing, loadingMore, loaded, fetchPage, version, context]);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setVersion((value) => value + 1);
  }, []);

  const retry = useCallback(() => setVersion((value) => value + 1), []);

  return {
    items: stale && !refreshing ? [] : loaded.items,
    total: loaded.total,
    loading: stale && !refreshing,
    loadingMore,
    refreshing,
    failed: !stale && loaded.failed,
    hasMore: !stale && loaded.page < loaded.totalPages,
    loadMore,
    refresh,
    retry,
  };
}

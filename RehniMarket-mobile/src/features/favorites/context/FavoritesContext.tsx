/** Contrato del contexto de favoritos: ids marcados, lista completa y alternar con actualización optimista. */
import { createContext } from "react";

import type { Favorite } from "@/types/favorite";

export interface FavoritesContextValue {
  favorites: Favorite[];
  favoriteIds: Set<string>;
  loading: boolean;
  // La última carga falló: no equivale a "sin favoritos".
  failed: boolean;
  count: number;

  isFavorite(productId: string): boolean;
  refresh(): Promise<void>;
  toggleFavorite(productId: string): Promise<void>;
}

export const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined);

/** Acceso al aviso flotante global; exige estar dentro de ToastProvider. */
import { useContext } from "react";

import { ToastContext } from "@/components/feedback/ToastContext";

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast debe usarse dentro de ToastProvider");
  return context;
}

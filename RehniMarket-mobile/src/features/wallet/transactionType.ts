/** Etiquetas en español de los tipos de movimiento de la billetera RehniCoin. */
import type { WalletTransactionType } from "@/types/wallet";

const LABELS: Record<WalletTransactionType, string> = {
  recharge: "Recarga",
  purchase: "Compra",
  refund: "Reembolso",
  adjustment: "Ajuste",
};

export function walletTransactionLabel(type: string): string {
  return LABELS[type as WalletTransactionType] ?? "Movimiento";
}

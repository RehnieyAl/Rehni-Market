/** Denuncias de comprador sobre un producto o una tienda (POST /reports, multipart). */
import { api } from "./client";
import { appendImage } from "@/utils/imageUpload";
import type { PickedImage } from "@/utils/imageUpload";

export type ReportTargetType = "product" | "company";

export async function createReport(
  targetType: ReportTargetType,
  targetId: string,
  reason: string,
  description?: string,
  evidences: PickedImage[] = [],
): Promise<void> {
  const form = new FormData();
  form.append("targetType", targetType);
  form.append("targetId", targetId);
  form.append("reason", reason);
  if (description) form.append("description", description);
  for (const evidence of evidences) appendImage(form, "evidences", evidence);

  await api.post("/reports", form, { headers: { "Content-Type": "multipart/form-data" } });
}

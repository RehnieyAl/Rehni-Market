/** Ruta del perfil público de una tienda. */
import { useLocalSearchParams } from "expo-router";

import { StoreScreen } from "@/screens/store/StoreScreen";

export default function StoreRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <StoreScreen companyId={id} />;
}

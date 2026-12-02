/** Logo oficial de RehniMarket (mismo archivo que la web): sombrero y nombre en blanco y rojo. */
import { Image } from "expo-image";

const LOGO_ASPECT_RATIO = 1084 / 363;

interface Props {
  height?: number;
}

export function BrandLogo({ height = 32 }: Props) {
  return (
    <Image
      source={require("../../assets/images/logo.png")}
      style={{ height, width: height * LOGO_ASPECT_RATIO }}
      contentFit="contain"
      accessibilityLabel="RehniMarket"
    />
  );
}


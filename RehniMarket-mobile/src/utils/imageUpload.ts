/** Selección de imágenes de la galería y su validación/empaquetado multipart; lo usan la foto de perfil y las evidencias de denuncia. */
import * as ImagePicker from "expo-image-picker";

export interface PickedImage {
  uri: string;
  name: string;
  type: string;
  size: number | null;
}

// Mismos límites que FileValidator del backend (JPEG/PNG/WEBP, 5 MB por archivo, no vacía).
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const EXTENSION_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export function toPickedImage(asset: {
  uri: string;
  fileName?: string | null;
  mimeType?: string;
  fileSize?: number;
}): PickedImage {
  const source = asset.fileName ?? asset.uri.split("/").pop() ?? "imagen.jpg";
  const extension = source.split(".").pop()?.toLowerCase() ?? "";
  const type = asset.mimeType ?? EXTENSION_TYPES[extension] ?? "image/jpeg";
  const knownExtension = Object.keys(EXTENSION_TYPES).find((key) => EXTENSION_TYPES[key] === type);
  // El backend valida también la extensión: el nombre debe coincidir con el tipo real.
  const name = extension in EXTENSION_TYPES && EXTENSION_TYPES[extension] === type
    ? source
    : `imagen.${knownExtension ?? "jpg"}`;

  return { uri: asset.uri, name, type, size: asset.fileSize ?? null };
}

export function validateImage(image: PickedImage): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(image.type)) {
    return "Solo se permiten imágenes JPEG, PNG o WEBP.";
  }
  if (image.size === 0) {
    return "La imagen está vacía.";
  }
  if (image.size !== null && image.size > MAX_IMAGE_BYTES) {
    return "Cada imagen debe pesar como máximo 5 MB.";
  }
  return null;
}

// React Native envía archivos en FormData con { uri, name, type }; el tipo Blob de TS no lo modela.
export function appendImage(form: FormData, field: string, image: PickedImage): void {
  form.append(field, { uri: image.uri, name: image.name, type: image.type } as unknown as Blob);
}

export type PickResult =
  | { status: "picked"; images: PickedImage[] }
  | { status: "cancelled" }
  | { status: "denied" };

export async function pickImages(options: { limit: number; square?: boolean }): Promise<PickResult> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return { status: "denied" };

  const multiple = options.limit > 1;
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: multiple,
    selectionLimit: multiple ? options.limit : 1,
    allowsEditing: !multiple && options.square,
    aspect: options.square ? [1, 1] : undefined,
    // Con compresión, iOS entrega JPEG en lugar de HEIC (que el backend rechaza).
    quality: 0.8,
  });

  if (result.canceled) return { status: "cancelled" };
  return { status: "picked", images: result.assets.map(toPickedImage) };
}

// Igual que ReportModal de la web: se aceptan las válidas hasta el tope y se informa el primer rechazo.
export function acceptImages(
  current: PickedImage[],
  incoming: PickedImage[],
  max: number,
): { images: PickedImage[]; error: string | null } {
  const images = [...current];
  let error: string | null = null;

  for (const image of incoming) {
    if (images.length >= max) {
      error = `Puedes adjuntar como máximo ${max} imágenes.`;
      break;
    }
    const invalid = validateImage(image);
    if (invalid) {
      error ??= invalid;
      continue;
    }
    images.push(image);
  }

  return { images, error };
}

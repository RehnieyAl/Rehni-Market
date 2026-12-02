/** Pruebas de normalización y validación de imágenes para foto de perfil y evidencias de denuncia. */
import { MAX_IMAGE_BYTES, acceptImages, appendImage, toPickedImage, validateImage } from "../imageUpload";

jest.mock("expo-image-picker", () => ({}));

const image = (overrides: Partial<ReturnType<typeof toPickedImage>> = {}) => ({
  uri: "file:///tmp/a.jpg",
  name: "a.jpg",
  type: "image/jpeg",
  size: 1000,
  ...overrides,
});

describe("toPickedImage", () => {
  it("usa el tipo y nombre que entrega el selector", () => {
    expect(
      toPickedImage({ uri: "file:///x/foto.png", fileName: "foto.png", mimeType: "image/png", fileSize: 10 }),
    ).toEqual({ uri: "file:///x/foto.png", name: "foto.png", type: "image/png", size: 10 });
  });

  it("deduce el tipo por la extensión cuando falta mimeType", () => {
    expect(toPickedImage({ uri: "file:///x/IMG_1.webp" })).toMatchObject({
      name: "IMG_1.webp",
      type: "image/webp",
      size: null,
    });
  });

  it("corrige el nombre si la extensión no coincide con el tipo real", () => {
    expect(
      toPickedImage({ uri: "file:///x/IMG_2.HEIC", fileName: "IMG_2.HEIC", mimeType: "image/jpeg" }),
    ).toMatchObject({ name: "imagen.jpg", type: "image/jpeg" });
  });
});

describe("validateImage", () => {
  it("acepta JPEG, PNG y WEBP dentro del límite", () => {
    expect(validateImage(image())).toBeNull();
    expect(validateImage(image({ type: "image/png" }))).toBeNull();
    expect(validateImage(image({ type: "image/webp", size: null }))).toBeNull();
  });

  it("rechaza otros formatos y archivos de más de 5 MB", () => {
    expect(validateImage(image({ type: "image/heic" }))).toMatch(/JPEG, PNG o WEBP/);
    expect(validateImage(image({ size: MAX_IMAGE_BYTES + 1 }))).toMatch(/5 MB/);
  });

  it("rechaza una imagen vacía", () => {
    expect(validateImage(image({ size: 0 }))).toBe("La imagen está vacía.");
  });
});

describe("acceptImages", () => {
  it("agrega las válidas y reporta la primera inválida", () => {
    const result = acceptImages([], [image(), image({ type: "image/gif" }), image({ uri: "b" })], 5);
    expect(result.images).toHaveLength(2);
    expect(result.error).toMatch(/JPEG, PNG o WEBP/);
  });

  it("no supera el máximo", () => {
    const current = [image(), image(), image(), image()];
    const result = acceptImages(current, [image(), image()], 5);
    expect(result.images).toHaveLength(5);
    expect(result.error).toBe("Puedes adjuntar como máximo 5 imágenes.");
  });
});

it("agrega el archivo al FormData con uri, nombre y tipo", () => {
  const form = { append: jest.fn() } as unknown as FormData;
  appendImage(form, "photo", image());
  expect(form.append).toHaveBeenCalledWith("photo", {
    uri: "file:///tmp/a.jpg",
    name: "a.jpg",
    type: "image/jpeg",
  });
});

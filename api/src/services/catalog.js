import { catalogRepository } from "../repositories/catalog.js";
import { AppError } from "../utils/errors.js";

const maxImageBytes = 4 * 1024 * 1024;
const imagePattern = /^data:(image\/(?:jpeg|png|webp));base64,([a-z0-9+/=]+)$/i;

function parseImage(imageData) {
  if (!imageData) return null;
  const match = imageData.match(imagePattern);
  if (!match)
    throw new AppError("Envie uma imagem PNG, JPEG ou WebP válida.", 400);
  const data = Buffer.from(match[2], "base64");
  if (!data.length || data.length > maxImageBytes) {
    throw new AppError("A imagem deve ter no máximo 4 MB.", 400);
  }
  return { mimeType: match[1].toLowerCase(), data };
}

function requiredText(value, label) {
  if (!value?.trim()) throw new AppError(`${label} obrigatório.`, 400);
  return value.trim();
}

export const catalogService = {
  async createProduct(data = {}) {
    const price = Number(data.price);
    const stock = Number(data.stock);
    if (
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      throw new AppError("Preço ou estoque inválido.", 400);
    }
    const image = parseImage(data.imageData);
    if (!image) throw new AppError("A foto do produto é obrigatória.", 400);
    return catalogRepository.createProduct({
      name: requiredText(data.name, "Nome"),
      category: requiredText(data.category, "Categoria"),
      description: data.description?.trim() || null,
      price,
      stock,
      icon: data.icon?.trim() || "Package",
      image,
    });
  },

  async createAttraction(data = {}) {
    const image = parseImage(data.imageData);
    if (!image) throw new AppError("A foto da atração é obrigatória.", 400);
    return catalogRepository.createAttraction({
      name: requiredText(data.name, "Nome"),
      type: requiredText(data.type, "Tipo"),
      description: data.description?.trim() || null,
      status: data.status?.trim() || "Operando",
      time: requiredText(data.time, "Horário"),
      image,
    });
  },
};

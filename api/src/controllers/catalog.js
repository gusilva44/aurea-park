import { catalogRepository } from "../repositories/catalog.js";
import { catalogService } from "../services/catalog.js";
import { AppError, asyncHandler } from "../utils/errors.js";

export const plans = asyncHandler(async (_req, res) => {
  res.json(await catalogRepository.plans());
});

export const products = asyncHandler(async (_req, res) => {
  res.json(await catalogRepository.products());
});

export const attractions = asyncHandler(async (_req, res) => {
  res.json(await catalogRepository.attractions());
});

export const createProduct = asyncHandler(async (req, res) => {
  res.status(201).json(await catalogService.createProduct(req.body));
});

export const createAttraction = asyncHandler(async (req, res) => {
  res.status(201).json(await catalogService.createAttraction(req.body));
});

const imageResponse = (findImage) =>
  asyncHandler(async (req, res) => {
    const image = await findImage(req.params.id);
    if (!image?.data || !image.mimeType)
      throw new AppError("Imagem não encontrada.", 404);
    res
      .type(image.mimeType)
      .set("Cache-Control", "public, max-age=86400")
      .send(image.data);
  });

export const productImage = imageResponse(
  catalogRepository.productImage.bind(catalogRepository),
);
export const attractionImage = imageResponse(
  catalogRepository.attractionImage.bind(catalogRepository),
);

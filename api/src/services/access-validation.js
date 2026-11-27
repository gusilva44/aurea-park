import { accessValidationRepository } from "../repositories/access-validation.js";
import { AppError } from "../utils/errors.js";

export const accessValidationService = {
  async validate(userId, code) {
    if (!code?.trim()) throw new AppError("Código obrigatório.", 400);
    const validation = await accessValidationRepository.validate(
      code.trim(),
      userId,
    );
    if (!validation)
      throw new AppError("Código inválido ou indisponível para acesso.", 404);
    return validation;
  },
};

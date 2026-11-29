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
    if (!validation.valid && validation.type === "ticket") {
      const message =
        validation.status === "used"
          ? "Este ingresso já foi utilizado e não pode ser validado novamente."
          : "Este ingresso está cancelado e não pode ser utilizado.";
      throw new AppError(message, 409);
    }
    return validation;
  },
};

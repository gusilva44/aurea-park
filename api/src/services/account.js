import { userRepository } from "../repositories/user.js";
import { AppError } from "../utils/errors.js";

export const accountService = {
  async profile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError("Conta não encontrada.", 404);
    return user;
  },

  async updateProfile(userId, data = {}) {
    const { name, phone } = data;
    if (!name?.trim()) throw new AppError("Nome obrigatório.", 400);
    return userRepository.update(userId, {
      name: name.trim(),
      phone: phone?.trim() || null,
    });
  },

  async card(userId) {
    const card = await userRepository.findCardByUserId(userId);
    if (!card) throw new AppError("Carteirinha não encontrada.", 404);
    return card;
  },

  async changePlan(userId, planId) {
    if (!Number.isInteger(Number(planId)))
      throw new AppError("Plano inválido.", 400);
    const membership = await userRepository.changePlan(userId, Number(planId));
    if (!membership) throw new AppError("Plano não encontrado.", 404);
    return { membership };
  },
};

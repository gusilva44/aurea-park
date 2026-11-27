import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { userRepository } from "../repositories/user.js";
import { AppError } from "../utils/errors.js";

const tokenFor = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.SESSION_TTL || "7d",
  });

export const authService = {
  async register(data = {}) {
    const { name, email, phone, password } = data;
    if (!name?.trim() || !email?.trim() || !password) {
      throw new AppError("Nome, e-mail e senha são obrigatórios.", 400);
    }
    if (password.length < 8)
      throw new AppError("A senha deve ter ao menos 8 caracteres.", 400);
    const passwordHash = await bcrypt.hash(password, 12);
    const id = await userRepository.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone?.trim(),
      passwordHash,
      membershipCode: randomUUID(),
    });
    const user = await userRepository.findById(id);
    return { user, membership: user.membership, token: tokenFor(user) };
  },

  async login({ email, password } = {}) {
    if (!email || !password)
      throw new AppError("E-mail e senha são obrigatórios.", 400);
    const user = await userRepository.findByEmail(email.toLowerCase().trim());
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new AppError("Credenciais inválidas.", 401);
    }
    const profile = await userRepository.findById(user.id);
    return { user: profile, token: tokenFor(profile) };
  },

  async me(id) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError("Conta não encontrada.", 404);
    return user;
  },
};

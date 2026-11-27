import jwt from "jsonwebtoken";
import { AppError } from "../utils/errors.js";
import { userRepository } from "../repositories/user.js";

export async function requireAuth(req, _res, next) {
  try {
    const token =
      req.cookies?.session ||
      req.headers.authorization?.replace(/^Bearer\s+/i, "");
    if (!token) throw new Error();
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userRepository.findById(payload.sub);
    if (!user) throw new Error();

    // Roles are loaded for every request so a role change takes effect
    // immediately instead of waiting for an already-issued JWT to expire.
    req.user = { sub: user.id, role: user.role };
    next();
  } catch {
    next(new AppError("Autenticação necessária.", 401));
  }
}

export const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user?.role))
      return next(new AppError("Permissão insuficiente.", 403));
    return next();
  };

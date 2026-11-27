import { authService } from "../services/auth.js";
import { asyncHandler } from "../utils/errors.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const clearCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
};

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  res.cookie("session", result.token, cookieOptions).status(201).json({
    user: result.user,
    membership: result.membership,
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  res
    .cookie("session", result.token, cookieOptions)
    .json({ user: result.user });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie("session", clearCookieOptions).status(204).end();
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: await authService.me(req.user.sub) });
});

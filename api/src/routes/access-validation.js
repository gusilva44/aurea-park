import { Router } from "express";
import { validateAccess } from "../controllers/access-validation.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router = Router();

router.post(
  "/",
  requireAuth,
  requireRole("operacao", "atendimento", "gestao"),
  validateAccess,
);

export default router;

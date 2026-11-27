import { Router } from "express";
import { createAttraction, createProduct } from "../controllers/catalog.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router = Router();

router.use(requireAuth, requireRole("gestao"));
router.post("/products", createProduct);
router.post("/attractions", createAttraction);

export default router;

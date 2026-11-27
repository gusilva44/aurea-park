import { Router } from "express";
import * as accountController from "../controllers/account.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.get("/me", requireAuth, accountController.profile);
router.patch("/me", requireAuth, accountController.updateProfile);
router.get("/me/card", requireAuth, accountController.card);
router.get("/me/card.pdf", requireAuth, accountController.cardPdf);
router.put("/me/plan", requireAuth, accountController.changePlan);

export default router;

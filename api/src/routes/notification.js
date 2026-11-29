import { Router } from "express";
import * as notificationController from "../controllers/notification.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.get("/", requireAuth, notificationController.listNotifications);
router.patch("/:id/read", requireAuth, notificationController.markRead);

export default router;

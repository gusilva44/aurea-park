import { Router } from "express";
import { createAttraction, createProduct } from "../controllers/catalog.js";
import * as adminController from "../controllers/admin.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router = Router();

router.use(requireAuth, requireRole("gestao"));
router.get("/dashboard", adminController.dashboard);
router.get("/users", adminController.users);
router.patch("/users/:id", adminController.updateUser);
router.get("/orders", adminController.orders);
router.patch("/orders/:id/status", adminController.updateOrderStatus);
router.get("/reservations", adminController.reservations);
router.patch("/reservations/:id/status", adminController.updateReservationStatus);
router.get("/tickets", adminController.tickets);
router.get("/plans", adminController.plans);
router.post("/plans", adminController.createPlan);
router.patch("/plans/:id", adminController.updatePlan);
router.delete("/plans/:id", adminController.deletePlan);
router.patch("/users/:id/role", adminController.updateRole);
router.post("/notifications/broadcast", adminController.broadcastNotification);
router.post("/products", createProduct);
router.post("/attractions", createAttraction);

export default router;

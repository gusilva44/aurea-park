import { Router } from "express";
import * as reservationController from "./controllers/reservation.js";
import adminRoutes from "./routes/admin.js";
import accountRoutes from "./routes/account.js";
import accessValidationRoutes from "./routes/access-validation.js";
import authRoutes from "./routes/auth.js";
import catalogRoutes from "./routes/catalog.js";
import orderRoutes from "./routes/order.js";
import notificationRoutes from "./routes/notification.js";
import reservationRoutes from "./routes/reservation.js";
import ticketRoutes from "./routes/ticket.js";
import { requireAuth } from "./middlewares/auth.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/", accountRoutes);
router.use("/", catalogRoutes);
router.use("/orders", orderRoutes);
router.use("/notifications", notificationRoutes);
router.use("/tickets", ticketRoutes);
router.use("/reservations", reservationRoutes);
router.use("/access-validations", accessValidationRoutes);
router.get("/availability", requireAuth, reservationController.availability);

export default router;

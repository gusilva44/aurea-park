import { Router } from "express";
import * as orderController from "../controllers/order.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.get("/", requireAuth, orderController.listOrders);
router.post("/", requireAuth, orderController.createOrder);
router.post("/:id/cancel", requireAuth, orderController.cancelOrder);

export default router;

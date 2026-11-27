import { Router } from "express";
import * as reservationController from "../controllers/reservation.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.get("/", requireAuth, reservationController.listReservations);
router.post("/", requireAuth, reservationController.createReservation);

export default router;

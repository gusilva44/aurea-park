import { Router } from "express";
import * as ticketController from "../controllers/ticket.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.get("/", requireAuth, ticketController.listTickets);
router.post("/", requireAuth, ticketController.createTicket);
router.get("/:id/pdf", requireAuth, ticketController.ticketPdf);
router.delete("/:id", requireAuth, ticketController.cancelTicket);

export default router;

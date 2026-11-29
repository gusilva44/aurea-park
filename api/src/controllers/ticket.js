import { ticketService } from "../services/ticket.js";
import { asyncHandler } from "../utils/errors.js";
import { createBrandedPdf } from "../utils/pdf.js";

export const listTickets = asyncHandler(async (req, res) => {
  res.json(await ticketService.list(req.user.sub));
});

export const createTicket = asyncHandler(async (req, res) => {
  const ticket = await ticketService.create(req.user.sub, req.body);
  res.status(201).json(ticket);
});

export const cancelTicket = asyncHandler(async (req, res) => {
  res.json(await ticketService.cancel(req.user.sub, req.params.id));
});

export const ticketPdf = asyncHandler(async (req, res) => {
  const ticket = await ticketService.printable(req.user.sub, req.params.id);
  const pdf = createBrandedPdf({
    title: "Ingresso Aurea Park",
    subtitle: "Documento digital para acesso ao parque",
    status: { valid: "VALIDO", used: "UTILIZADO", cancelled: "CANCELADO" }[ticket.status],
    fields: [
      { label: "Modalidade", value: ticket.type },
      { label: "Data da visita", value: ticket.date },
      { label: "Participantes", value: `${ticket.qty} pessoa(s)` },
      { label: "Numero do ingresso", value: `#${ticket.id}` },
    ],
    accessCode: ticket.qrCode,
  });
  res.type("application/pdf");
  if (req.query.download === "1")
    res.attachment(`ingresso-aurea-park-${ticket.id}.pdf`);
  res.send(pdf);
});

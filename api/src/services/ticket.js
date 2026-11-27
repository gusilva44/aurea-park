import { randomUUID } from "node:crypto";
import { ticketRepository } from "../repositories/ticket.js";
import { AppError } from "../utils/errors.js";

export const ticketService = {
  list: (userId) => ticketRepository.listByUserId(userId),

  async create(userId, data = {}) {
    const type = data.type?.trim();
    const date = data.date;
    const qty = Number(data.qty ?? 1);
    if (!type || !date || !Number.isInteger(qty) || qty < 1) {
      throw new AppError(
        "Tipo, data e quantidade válida são obrigatórios.",
        400,
      );
    }
    if (
      new Date(`${date}T00:00:00Z`).getTime() <
      Date.now() - 24 * 60 * 60 * 1000
    ) {
      throw new AppError("A data do ingresso não pode estar no passado.", 400);
    }
    return ticketRepository.create(userId, {
      type,
      date,
      qty,
      qrCode: randomUUID(),
      barcode: randomUUID(),
    });
  },

  async cancel(userId, ticketId) {
    const ticket = await ticketRepository.cancel(userId, Number(ticketId));
    if (!ticket)
      throw new AppError(
        "Ingresso não encontrado ou não elegível para cancelamento.",
        404,
      );
    return ticket;
  },

  async printable(userId, ticketId) {
    if (!Number.isInteger(Number(ticketId)))
      throw new AppError("Ingresso inválido.", 400);
    const ticket = await ticketRepository.findByIdAndUserId(
      userId,
      Number(ticketId),
    );
    if (!ticket) throw new AppError("Ingresso não encontrado.", 404);
    return ticket;
  },
};

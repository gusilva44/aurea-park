import { reservationRepository } from "../repositories/reservation.js";
import { AppError } from "../utils/errors.js";

export const reservationService = {
  list: (userId) => reservationRepository.listByUserId(userId),

  async create(userId, data = {}) {
    const resourceType = data.resourceType?.trim();
    const resourceId = Number(data.resourceId);
    const reservedFor = data.reservedFor;
    if (!resourceType || !Number.isInteger(resourceId) || !reservedFor) {
      throw new AppError("Recurso e data da reserva são obrigatórios.", 400);
    }
    return reservationRepository.create(userId, {
      resourceType,
      resourceId,
      reservedFor,
    });
  },

  async availability({ resourceType, resourceId, date }) {
    if (!resourceType || !Number.isInteger(Number(resourceId)) || !date) {
      throw new AppError("Recurso e data são obrigatórios.", 400);
    }
    return reservationRepository.availability(
      resourceType,
      Number(resourceId),
      date,
    );
  },
};

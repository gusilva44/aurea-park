import { notificationRepository } from "../repositories/notification.js";
import { AppError } from "../utils/errors.js";

export const notificationService = {
  list: (userId) => notificationRepository.listByUserId(userId),

  async markRead(userId, notificationId) {
    if (!Number.isInteger(Number(notificationId))) throw new AppError("Notificação inválida.", 400);
    const notification = await notificationRepository.markRead(userId, Number(notificationId));
    if (!notification) throw new AppError("Notificação não encontrada.", 404);
    return notification;
  },
};

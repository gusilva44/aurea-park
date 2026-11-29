import { adminRepository } from "../repositories/admin.js";
import { AppError } from "../utils/errors.js";

const membershipStatuses = new Set(["active", "suspended", "cancelled"]);
const roles = new Set(["cliente", "operacao", "atendimento", "gestao"]);
const orderStatuses = new Set(["pending", "paid", "fulfilled", "cancelled"]);
const reservationStatuses = new Set(["pending", "confirmed", "cancelled", "checked_in"]);

export const adminService = {
  dashboard: () => adminRepository.dashboard(),
  users: () => adminRepository.users(),
  orders: () => adminRepository.orders(),
  reservations: () => adminRepository.reservations(),
  tickets: () => adminRepository.tickets(),
  plans: () => adminRepository.plans(),

  async updateOrderStatus(id, status) {
    if (!Number.isInteger(Number(id)) || !orderStatuses.has(status))
      throw new AppError("Status do pedido inválido.", 400);
    const order = await adminRepository.updateOrderStatus(Number(id), status);
    if (!order) throw new AppError("Pedido não encontrado.", 404);
    return order;
  },

  async updateReservationStatus(id, status) {
    if (!Number.isInteger(Number(id)) || !reservationStatuses.has(status))
      throw new AppError("Status da reserva inválido.", 400);
    const reservation = await adminRepository.updateReservationStatus(Number(id), status);
    if (!reservation) throw new AppError("Reserva não encontrada.", 404);
    return reservation;
  },

  async updateUser(id, data = {}) {
    const userId = Number(id);
    const name = data.name?.trim();
    const email = data.email?.toLowerCase().trim();
    const phone = data.phone?.trim() || null;
    const planId = data.planId === "" || data.planId == null ? null : Number(data.planId);
    const membershipStatus = data.membershipStatus || null;
    if (!Number.isInteger(userId) || !name || !email)
      throw new AppError("Nome e e-mail válidos são obrigatórios.", 400);
    if (planId !== null && !Number.isInteger(planId))
      throw new AppError("Plano inválido.", 400);
    if (membershipStatus && !membershipStatuses.has(membershipStatus))
      throw new AppError("Status da associação inválido.", 400);
    const user = await adminRepository.updateUser(userId, {
      name,
      email,
      phone,
      planId,
      membershipStatus,
    });
    if (!user) throw new AppError("Cliente não encontrado.", 404);
    return user;
  },

  async savePlan(id, data = {}) {
    const code = data.code?.toLowerCase().trim();
    const name = data.name?.trim();
    const price = Number(data.price);
    if (!code || !/^[a-z0-9-]+$/.test(code) || !name || !Number.isFinite(price) || price < 0)
      throw new AppError("Código, nome e preço válido são obrigatórios.", 400);
    const plan = {
      code,
      name,
      description: data.description?.trim() || null,
      price,
      active: data.active !== false && data.active !== "false",
    };
    if (!id) return adminRepository.createPlan(plan);
    if (!Number.isInteger(Number(id))) throw new AppError("Plano inválido.", 400);
    const updated = await adminRepository.updatePlan(Number(id), plan);
    if (!updated) throw new AppError("Plano não encontrado.", 404);
    return updated;
  },

  async deletePlan(id) {
    if (!Number.isInteger(Number(id))) throw new AppError("Plano inválido.", 400);
    const deleted = await adminRepository.deletePlan(Number(id));
    if (!deleted)
      throw new AppError("Este plano não pode ser apagado porque possui associados.", 409);
  },

  async updateRole(id, role) {
    if (!Number.isInteger(Number(id)) || !roles.has(role))
      throw new AppError("Permissão inválida.", 400);
    const user = await adminRepository.updateRole(Number(id), role);
    if (!user) throw new AppError("Usuário não encontrado.", 404);
    return user;
  },

  async broadcastNotification(data = {}) {
    const title = data.title?.trim();
    const message = data.message?.trim();
    if (!title || !message) throw new AppError("Título e mensagem são obrigatórios.", 400);
    return { sent: await adminRepository.broadcastNotification({ title, message }) };
  },
};

import { orderRepository } from "../repositories/order.js";
import { AppError } from "../utils/errors.js";

export const orderService = {
  list: (userId) => orderRepository.listByUserId(userId),

  async create(userId, data = {}, idempotencyKey) {
    if (!Array.isArray(data.items) || data.items.length === 0) {
      throw new AppError("Informe ao menos um item.", 400);
    }

    const items = data.items.map(({ productId, quantity }) => ({
      productId: Number(productId),
      quantity: Number(quantity),
    }));
    if (
      items.some(
        ({ productId, quantity }) =>
          !Number.isInteger(productId) ||
          !Number.isInteger(quantity) ||
          quantity < 1,
      )
    ) {
      throw new AppError("Itens do pedido inválidos.", 400);
    }
    return orderRepository.create(userId, items, idempotencyKey);
  },

  async cancel(userId, orderId) {
    const order = await orderRepository.cancel(userId, Number(orderId));
    if (!order)
      throw new AppError(
        "Pedido não encontrado ou não elegível para cancelamento.",
        404,
      );
    return order;
  },
};

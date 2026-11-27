import { orderService } from "../services/order.js";
import { asyncHandler } from "../utils/errors.js";

export const listOrders = asyncHandler(async (req, res) => {
  res.json(await orderService.list(req.user.sub));
});

export const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.create(
    req.user.sub,
    req.body,
    req.get("Idempotency-Key"),
  );
  res.status(201).json(order);
});

export const cancelOrder = asyncHandler(async (req, res) => {
  res.json(await orderService.cancel(req.user.sub, req.params.id));
});

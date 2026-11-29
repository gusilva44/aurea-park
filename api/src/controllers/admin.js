import { adminService } from "../services/admin.js";
import { asyncHandler } from "../utils/errors.js";

export const dashboard = asyncHandler(async (_req, res) => res.json(await adminService.dashboard()));
export const users = asyncHandler(async (_req, res) => res.json(await adminService.users()));
export const updateUser = asyncHandler(async (req, res) =>
  res.json(await adminService.updateUser(req.params.id, req.body)),
);
export const orders = asyncHandler(async (_req, res) => res.json(await adminService.orders()));
export const updateOrderStatus = asyncHandler(async (req, res) =>
  res.json(await adminService.updateOrderStatus(req.params.id, req.body.status)),
);
export const reservations = asyncHandler(async (_req, res) =>
  res.json(await adminService.reservations()),
);
export const updateReservationStatus = asyncHandler(async (req, res) =>
  res.json(await adminService.updateReservationStatus(req.params.id, req.body.status)),
);
export const tickets = asyncHandler(async (_req, res) => res.json(await adminService.tickets()));
export const plans = asyncHandler(async (_req, res) => res.json(await adminService.plans()));
export const createPlan = asyncHandler(async (req, res) =>
  res.status(201).json(await adminService.savePlan(null, req.body)),
);
export const updatePlan = asyncHandler(async (req, res) =>
  res.json(await adminService.savePlan(req.params.id, req.body)),
);
export const deletePlan = asyncHandler(async (req, res) => {
  await adminService.deletePlan(req.params.id);
  res.status(204).end();
});
export const updateRole = asyncHandler(async (req, res) =>
  res.json(await adminService.updateRole(req.params.id, req.body.role)),
);
export const broadcastNotification = asyncHandler(async (req, res) =>
  res.status(201).json(await adminService.broadcastNotification(req.body)),
);

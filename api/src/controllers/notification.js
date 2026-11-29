import { notificationService } from "../services/notification.js";
import { asyncHandler } from "../utils/errors.js";

export const listNotifications = asyncHandler(async (req, res) => {
  res.json(await notificationService.list(req.user.sub));
});

export const markRead = asyncHandler(async (req, res) => {
  res.json(await notificationService.markRead(req.user.sub, req.params.id));
});

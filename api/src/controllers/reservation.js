import { reservationService } from "../services/reservation.js";
import { asyncHandler } from "../utils/errors.js";

export const listReservations = asyncHandler(async (req, res) => {
  res.json(await reservationService.list(req.user.sub));
});

export const createReservation = asyncHandler(async (req, res) => {
  const reservation = await reservationService.create(req.user.sub, req.body);
  res.status(201).json(reservation);
});

export const availability = asyncHandler(async (req, res) => {
  res.json(await reservationService.availability(req.query));
});

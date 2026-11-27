import { pool } from "../db/connection.js";

const reservationFields = `
  id, resource_type AS resourceType, resource_id AS resourceId,
  reserved_for AS reservedFor, status, created_at AS createdAt
`;

export const reservationRepository = {
  async listByUserId(userId) {
    const [rows] = await pool.execute(
      `SELECT ${reservationFields} FROM reservations WHERE user_id = ? ORDER BY reserved_for DESC`,
      [userId],
    );
    return rows;
  },

  async create(userId, reservation) {
    const [result] = await pool.execute(
      "INSERT INTO reservations(user_id, resource_type, resource_id, reserved_for) VALUES (?, ?, ?, ?)",
      [
        userId,
        reservation.resourceType,
        reservation.resourceId,
        reservation.reservedFor,
      ],
    );
    const [rows] = await pool.execute(
      `SELECT ${reservationFields} FROM reservations WHERE id = ?`,
      [result.insertId],
    );
    return rows[0];
  },

  async availability(resourceType, resourceId, date) {
    const [rows] = await pool.execute(
      `SELECT COUNT(*) AS reserved
       FROM reservations
       WHERE resource_type = ? AND resource_id = ? AND DATE(reserved_for) = ? AND status IN ('pending', 'confirmed')`,
      [resourceType, resourceId, date],
    );
    return { resourceType, resourceId, date, reserved: rows[0].reserved };
  },
};

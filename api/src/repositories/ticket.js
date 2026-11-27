import { pool } from "../db/connection.js";

const ticketFields = `
  id, ticket_type AS type, visit_date AS date, quantity AS qty, status,
  qr_code AS qrCode, barcode, created_at AS createdAt
`;

export const ticketRepository = {
  async listByUserId(userId) {
    const [rows] = await pool.execute(
      `SELECT ${ticketFields} FROM tickets WHERE user_id = ? ORDER BY visit_date DESC`,
      [userId],
    );
    return rows;
  },

  async create(userId, ticket) {
    const [result] = await pool.execute(
      "INSERT INTO tickets(user_id, ticket_type, visit_date, quantity, qr_code, barcode) VALUES (?, ?, ?, ?, ?, ?)",
      [
        userId,
        ticket.type,
        ticket.date,
        ticket.qty,
        ticket.qrCode,
        ticket.barcode,
      ],
    );
    const [rows] = await pool.execute(
      `SELECT ${ticketFields} FROM tickets WHERE id = ?`,
      [result.insertId],
    );
    return rows[0];
  },

  async findByIdAndUserId(userId, ticketId) {
    const [rows] = await pool.execute(
      `SELECT ${ticketFields} FROM tickets WHERE id = ? AND user_id = ?`,
      [ticketId, userId],
    );
    return rows[0] || null;
  },

  async cancel(userId, ticketId) {
    const [result] = await pool.execute(
      "UPDATE tickets SET status = 'cancelled' WHERE id = ? AND user_id = ? AND status = 'valid'",
      [ticketId, userId],
    );
    if (!result.affectedRows) return null;
    const [rows] = await pool.execute(
      `SELECT ${ticketFields} FROM tickets WHERE id = ?`,
      [ticketId],
    );
    return rows[0];
  },
};

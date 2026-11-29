import { pool } from "../db/connection.js";

const notificationFields = `
  id, title, message, read_at AS readAt, created_at AS createdAt
`;

export const notificationRepository = {
  async listByUserId(userId) {
    const [rows] = await pool.execute(
      `SELECT ${notificationFields}
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId],
    );
    return rows;
  },

  async markRead(userId, notificationId) {
    await pool.execute(
      "UPDATE notifications SET read_at = COALESCE(read_at, NOW()) WHERE id = ? AND user_id = ?",
      [notificationId, userId],
    );
    const [rows] = await pool.execute(
      `SELECT ${notificationFields} FROM notifications WHERE id = ? AND user_id = ?`,
      [notificationId, userId],
    );
    return rows[0] || null;
  },
};

import { pool } from "../db/connection.js";

const userFields = `
  u.id, u.name, u.email, u.phone, u.role, u.created_at AS createdAt,
  p.id AS planId, p.name AS planName,
  m.id AS membershipId, m.status AS membershipStatus
`;

const mapUser = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  phone: row.phone,
  role: row.role,
  createdAt: row.createdAt,
  plan: row.planId ? { id: row.planId, name: row.planName } : null,
  membership: row.membershipId ? { id: row.membershipId, status: row.membershipStatus } : null,
});

export const adminRepository = {
  async dashboard() {
    const [rows] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users) AS users,
        (SELECT COUNT(*) FROM memberships WHERE status = 'active') AS activeMemberships,
        (SELECT COUNT(*) FROM orders WHERE status = 'pending') AS pendingOrders,
        (SELECT COUNT(*) FROM reservations WHERE status IN ('pending', 'confirmed')) AS activeReservations,
        (SELECT COUNT(*) FROM tickets WHERE status = 'valid') AS validTickets,
        (SELECT COALESCE(SUM(total), 0) FROM orders WHERE status IN ('paid', 'fulfilled')) AS salesTotal
    `);
    return { ...rows[0], salesTotal: Number(rows[0].salesTotal) };
  },

  async users() {
    const [rows] = await pool.query(`
      SELECT ${userFields}
      FROM users u
      LEFT JOIN memberships m ON m.user_id = u.id
      LEFT JOIN plans p ON p.id = m.plan_id
      ORDER BY u.created_at DESC
    `);
    return rows.map(mapUser);
  },

  async updateUser(id, { name, email, phone, planId, membershipStatus }) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      await connection.execute(
        "UPDATE users SET name = ?, email = ?, phone = ? WHERE id = ?",
        [name, email, phone, id],
      );
      if (planId || membershipStatus) {
        await connection.execute(
          "UPDATE memberships SET plan_id = COALESCE(?, plan_id), status = COALESCE(?, status) WHERE user_id = ?",
          [planId || null, membershipStatus || null, id],
        );
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    const [rows] = await pool.execute(
      `SELECT ${userFields}
       FROM users u
       LEFT JOIN memberships m ON m.user_id = u.id
       LEFT JOIN plans p ON p.id = m.plan_id
       WHERE u.id = ?`,
      [id],
    );
    return rows[0] ? mapUser(rows[0]) : null;
  },

  async orders() {
    const [rows] = await pool.query(`
      SELECT o.id, o.status, o.total, o.created_at AS createdAt, u.name AS customerName
      FROM orders o JOIN users u ON u.id = o.user_id
      ORDER BY o.created_at DESC
    `);
    return rows;
  },

  async updateOrderStatus(id, status) {
    const [result] = await pool.execute("UPDATE orders SET status = ? WHERE id = ?", [status, id]);
    if (!result.affectedRows) return null;
    const [rows] = await pool.execute(
      `SELECT o.id, o.status, o.total, o.created_at AS createdAt, u.name AS customerName
       FROM orders o JOIN users u ON u.id = o.user_id WHERE o.id = ?`,
      [id],
    );
    return rows[0] || null;
  },

  async reservations() {
    const [rows] = await pool.query(`
      SELECT r.id, r.resource_type AS resourceType, r.reserved_for AS reservedFor,
             r.status, u.name AS customerName
      FROM reservations r JOIN users u ON u.id = r.user_id
      ORDER BY r.reserved_for DESC
    `);
    return rows;
  },

  async updateReservationStatus(id, status) {
    const [result] = await pool.execute("UPDATE reservations SET status = ? WHERE id = ?", [status, id]);
    if (!result.affectedRows) return null;
    const [rows] = await pool.execute(
      `SELECT r.id, r.resource_type AS resourceType, r.reserved_for AS reservedFor,
              r.status, u.name AS customerName
       FROM reservations r JOIN users u ON u.id = r.user_id WHERE r.id = ?`,
      [id],
    );
    return rows[0] || null;
  },

  async tickets() {
    const [rows] = await pool.query(`
      SELECT t.id, t.ticket_type AS type, t.visit_date AS visitDate, t.quantity AS qty,
             t.status, t.created_at AS createdAt, u.name AS customerName
      FROM tickets t JOIN users u ON u.id = t.user_id
      ORDER BY t.visit_date DESC, t.created_at DESC
    `);
    return rows;
  },

  async plans() {
    const [rows] = await pool.query(
      "SELECT id, code, name, description, price, active, created_at AS createdAt FROM plans ORDER BY price",
    );
    return rows.map((plan) => ({ ...plan, active: Boolean(plan.active) }));
  },

  async createPlan(plan) {
    const [result] = await pool.execute(
      "INSERT INTO plans(code, name, description, price, active) VALUES (?, ?, ?, ?, ?)",
      [plan.code, plan.name, plan.description, plan.price, plan.active],
    );
    const [rows] = await pool.execute(
      "SELECT id, code, name, description, price, active, created_at AS createdAt FROM plans WHERE id = ?",
      [result.insertId],
    );
    return { ...rows[0], active: Boolean(rows[0].active) };
  },

  async updatePlan(id, plan) {
    await pool.execute(
      "UPDATE plans SET code = ?, name = ?, description = ?, price = ?, active = ? WHERE id = ?",
      [plan.code, plan.name, plan.description, plan.price, plan.active, id],
    );
    const [rows] = await pool.execute(
      "SELECT id, code, name, description, price, active, created_at AS createdAt FROM plans WHERE id = ?",
      [id],
    );
    return rows[0] ? { ...rows[0], active: Boolean(rows[0].active) } : null;
  },

  async deletePlan(id) {
    const [memberships] = await pool.execute("SELECT COUNT(*) AS total FROM memberships WHERE plan_id = ?", [id]);
    if (memberships[0].total) return false;
    const [result] = await pool.execute("DELETE FROM plans WHERE id = ?", [id]);
    return Boolean(result.affectedRows);
  },

  async updateRole(id, role) {
    const [result] = await pool.execute("UPDATE users SET role = ? WHERE id = ?", [role, id]);
    if (!result.affectedRows) return null;
    const [rows] = await pool.execute(`SELECT ${userFields} FROM users u LEFT JOIN memberships m ON m.user_id = u.id LEFT JOIN plans p ON p.id = m.plan_id WHERE u.id = ?`, [id]);
    return mapUser(rows[0]);
  },

  async broadcastNotification({ title, message }) {
    const [result] = await pool.execute(
      "INSERT INTO notifications(user_id, title, message) SELECT id, ?, ? FROM users",
      [title, message],
    );
    return result.affectedRows;
  },
};

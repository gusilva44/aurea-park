import { pool } from "../db/connection.js";
import { AppError } from "../utils/errors.js";

const userColumns = `
  u.id, u.name, u.email, u.phone, u.role,
  p.id AS plan_id, p.code AS plan_code, p.name AS plan_name,
  m.id AS membership_id, m.qr_code AS membership_qr_code, m.status AS membership_status
`;

const mapUser = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    plan: row.plan_id ? { id: row.plan_id, code: row.plan_code, name: row.plan_name } : null,
    membership: row.membership_id
      ? {
          id: row.membership_id,
          qrCode: row.membership_qr_code,
          status: row.membership_status,
        }
      : null,
  };
};

export const userRepository = {
  async findByEmail(email) {
    const [rows] = await pool.execute(
      "SELECT id, name, email, phone, password_hash AS passwordHash, role FROM users WHERE email = ?",
      [email],
    );
    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await pool.execute(
      `SELECT ${userColumns}
       FROM users u
       LEFT JOIN memberships m ON m.user_id = u.id
       LEFT JOIN plans p ON p.id = m.plan_id
       WHERE u.id = ?`,
      [id],
    );
    return mapUser(rows[0]);
  },

  async create({ name, email, phone, passwordHash, membershipCode }) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [user] = await connection.execute(
        "INSERT INTO users(name, email, phone, password_hash) VALUES (?, ?, ?, ?)",
        [name, email, phone || null, passwordHash],
      );
      const [plans] = await connection.execute(
        "SELECT id FROM plans WHERE code IN ('jovem', 'free') AND active = 1 ORDER BY code = 'jovem' DESC LIMIT 1",
      );
      if (!plans[0]) throw new Error("Plano gratuito não configurado.");
      await connection.execute(
        "INSERT INTO memberships(user_id, plan_id, qr_code) VALUES (?, ?, ?)",
        [user.insertId, plans[0].id, membershipCode],
      );
      await connection.commit();
      return user.insertId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async update(id, { name, phone }) {
    await pool.execute("UPDATE users SET name = ?, phone = ? WHERE id = ?", [
      name,
      phone,
      id,
    ]);
    return this.findById(id);
  },

  async findCardByUserId(userId) {
    const user = await this.findById(userId);
    if (!user?.membership) return null;
    return {
      user: { id: user.id, name: user.name, plan: user.plan },
      membership: user.membership,
      qrCode: user.membership.qrCode,
    };
  },

  async changePlan(userId, planId) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [plans] = await connection.execute(
        "SELECT id FROM plans WHERE id = ? AND active = 1",
        [planId],
      );
      if (!plans[0]) throw new AppError("Plano não encontrado.", 404);
      const [memberships] = await connection.execute(
        "SELECT id FROM memberships WHERE user_id = ? FOR UPDATE",
        [userId],
      );
      if (!memberships[0])
        throw new AppError("Carteirinha não encontrada.", 404);
      await connection.execute(
        "UPDATE memberships SET plan_id = ?, status = ? WHERE id = ?",
        [planId, "active", memberships[0].id],
      );
      await connection.execute(
        "INSERT INTO subscriptions(membership_id, plan_id, status) VALUES (?, ?, ?)",
        [memberships[0].id, planId, "active"],
      );
      await connection.commit();
      return (await this.findById(userId)).membership;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },
};

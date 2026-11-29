import { pool } from "../db/connection.js";

export const accessValidationRepository = {
  async validate(code, validatedBy) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [tickets] = await connection.execute(
        "SELECT id, user_id, ticket_type AS type, visit_date AS date, status FROM tickets WHERE qr_code = ? OR barcode = ? FOR UPDATE",
        [code, code],
      );
      if (tickets[0]) {
        const ticket = tickets[0];
        if (ticket.status !== "valid") {
          await connection.commit();
          return { valid: false, type: "ticket", status: ticket.status, ticket: { id: ticket.id } };
        }
        await connection.execute(
          "UPDATE tickets SET status = 'used' WHERE id = ?",
          [ticket.id],
        );
        await connection.execute(
          "INSERT INTO audit_logs(user_id, action, entity_type, entity_id) VALUES (?, ?, ?, ?)",
          [validatedBy, "access_validated", "ticket", ticket.id],
        );
        await connection.commit();
        return {
          valid: true,
          type: "ticket",
          ticket: { id: ticket.id, type: ticket.type, date: ticket.date },
        };
      }
      const [memberships] = await connection.execute(
        "SELECT m.id, m.user_id FROM memberships m WHERE m.qr_code = ? AND m.status = 'active' FOR UPDATE",
        [code],
      );
      if (!memberships[0]) {
        await connection.rollback();
        return null;
      }
      const membership = memberships[0];
      await connection.execute(
        "INSERT INTO audit_logs(user_id, action, entity_type, entity_id) VALUES (?, ?, ?, ?)",
        [validatedBy, "access_validated", "membership", membership.id],
      );
      await connection.commit();
      return {
        valid: true,
        type: "membership",
        membership: { id: membership.id },
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },
};

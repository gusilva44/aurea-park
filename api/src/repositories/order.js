import { pool } from "../db/connection.js";
import { AppError } from "../utils/errors.js";

const orderQuery = `
  SELECT o.id, o.total, o.status, o.created_at AS createdAt,
    o.status IN ('pending', 'paid') AS cancellationAllowed,
    COALESCE(JSON_ARRAYAGG(JSON_OBJECT('productId', oi.product_id, 'quantity', oi.quantity, 'unitPrice', oi.unit_price)), JSON_ARRAY()) AS items
  FROM orders o
  LEFT JOIN order_items oi ON oi.order_id = o.id
`;

export const orderRepository = {
  async listByUserId(userId) {
    const [rows] = await pool.execute(
      `${orderQuery} WHERE o.user_id = ? GROUP BY o.id ORDER BY o.created_at DESC`,
      [userId],
    );
    return rows;
  },

  async create(userId, items, idempotencyKey) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      if (idempotencyKey) {
        const [existing] = await connection.execute(
          `${orderQuery} WHERE o.user_id = ? AND o.idempotency_key = ? GROUP BY o.id`,
          [userId, idempotencyKey],
        );
        if (existing[0]) {
          await connection.commit();
          return existing[0];
        }
      }
      const products = [];
      for (const item of items) {
        const [rows] = await connection.execute(
          "SELECT id, price, stock FROM products WHERE id = ? AND active = 1 FOR UPDATE",
          [item.productId],
        );
        if (!rows[0] || rows[0].stock < item.quantity)
          throw new AppError("Produto indisponível em estoque.", 409);
        products.push({ ...item, price: rows[0].price });
      }
      const total = products.reduce(
        (sum, item) => sum + Number(item.price) * item.quantity,
        0,
      );
      const [order] = await connection.execute(
        "INSERT INTO orders(user_id, total, idempotency_key) VALUES (?, ?, ?)",
        [userId, total, idempotencyKey || null],
      );
      for (const item of products) {
        await connection.execute(
          "INSERT INTO order_items(order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)",
          [order.insertId, item.productId, item.quantity, item.price],
        );
        await connection.execute(
          "UPDATE products SET stock = stock - ? WHERE id = ?",
          [item.quantity, item.productId],
        );
      }
      await connection.commit();
      const [rows] = await pool.execute(
        `${orderQuery} WHERE o.id = ? GROUP BY o.id`,
        [order.insertId],
      );
      return rows[0];
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async cancel(userId, orderId) {
    const [result] = await pool.execute(
      "UPDATE orders SET status = 'cancelled' WHERE id = ? AND user_id = ? AND status IN ('pending', 'paid')",
      [orderId, userId],
    );
    if (!result.affectedRows) return null;
    const [rows] = await pool.execute(
      `${orderQuery} WHERE o.id = ? GROUP BY o.id`,
      [orderId],
    );
    return rows[0];
  },
};

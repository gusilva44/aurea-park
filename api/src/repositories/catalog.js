import { pool } from "../db/connection.js";

const withImagePath = (resource, row) => ({
  ...row,
  hasImage: Boolean(row.hasImage),
  imagePath: row.hasImage ? `/${resource}/${row.id}/image` : null,
  imageUrl: row.imageUrl || null,
});

export const catalogRepository = {
  async plans() {
    const [rows] = await pool.execute(
      "SELECT id, code, name, description, price FROM plans WHERE active = 1 ORDER BY price",
    );
    return rows;
  },

  async products() {
    const [rows] = await pool.execute(
      "SELECT id, name, category, description, price, stock, icon, image_url AS imageUrl, image_data IS NOT NULL AS hasImage FROM products WHERE active = 1 ORDER BY name",
    );
    return rows.map((row) => withImagePath("products", row));
  },

  async attractions() {
    const [rows] = await pool.execute(
      "SELECT id, name, type, description, status, opening_hours AS time, image_data IS NOT NULL AS hasImage FROM attractions WHERE active = 1 ORDER BY name",
    );
    return rows.map((row) => withImagePath("attractions", row));
  },

  async createProduct(product) {
    const [result] = await pool.execute(
      `INSERT INTO products (name, category, description, price, stock, icon, image_data, image_mime_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        product.name,
        product.category,
        product.description,
        product.price,
        product.stock,
        product.icon,
        product.image?.data || null,
        product.image?.mimeType || null,
      ],
    );
    const [rows] = await pool.execute(
      "SELECT id, name, category, description, price, stock, icon, image_url AS imageUrl, image_data IS NOT NULL AS hasImage FROM products WHERE id = ?",
      [result.insertId],
    );
    return withImagePath("products", rows[0]);
  },

  async createAttraction(attraction) {
    const [result] = await pool.execute(
      `INSERT INTO attractions (name, type, description, status, opening_hours, image_data, image_mime_type)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        attraction.name,
        attraction.type,
        attraction.description,
        attraction.status,
        attraction.time,
        attraction.image?.data || null,
        attraction.image?.mimeType || null,
      ],
    );
    const [rows] = await pool.execute(
      "SELECT id, name, type, description, status, opening_hours AS time, image_data IS NOT NULL AS hasImage FROM attractions WHERE id = ?",
      [result.insertId],
    );
    return withImagePath("attractions", rows[0]);
  },

  async productImage(id) {
    const [rows] = await pool.execute(
      "SELECT image_data AS data, image_mime_type AS mimeType FROM products WHERE id = ? AND active = 1",
      [id],
    );
    return rows[0] || null;
  },

  async attractionImage(id) {
    const [rows] = await pool.execute(
      "SELECT image_data AS data, image_mime_type AS mimeType FROM attractions WHERE id = ? AND active = 1",
      [id],
    );
    return rows[0] || null;
  },
};

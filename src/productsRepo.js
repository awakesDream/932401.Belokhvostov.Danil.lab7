const db = require('./db');

function getAllProducts({ minPrice, maxPrice } = {}) {
  const conditions = [];
  const params = [];

  if (minPrice !== undefined) {
    conditions.push('price >= ?');
    params.push(minPrice);
  }
  if (maxPrice !== undefined) {
    conditions.push('price <= ?');
    params.push(maxPrice);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const stmt = db.prepare(`
    SELECT id, name, price, stock
    FROM products
    ${where}
    ORDER BY id ASC
  `);
  return stmt.all(...params);
}

function getProductById(id) {
  const stmt = db.prepare(`
    SELECT id, name, price, stock
    FROM products
    WHERE id = ?
  `);
  return stmt.get(id);
}

function createProduct({ name, price, stock }) {
  const stmt = db.prepare(`
    INSERT INTO products (name, price, stock)
    VALUES (?, ?, ?)
  `);
  const info = stmt.run(name, price, stock);
  return getProductById(info.lastInsertRowid);
}

function updateStock(id, stock) {
  const existing = getProductById(id);
  if (!existing) return null;

  const stmt = db.prepare(`
    UPDATE products
    SET stock = ?
    WHERE id = ?
  `);
  stmt.run(stock, id);
  return getProductById(id);
}

function deleteProduct(id) {
  const stmt = db.prepare(`
    DELETE FROM products
    WHERE id = ?
  `);
  const info = stmt.run(id);
  return info.changes > 0;
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateStock,
  deleteProduct,
};
const express = require('express');
const {
  getAllProducts,
  createProduct,
  updateStock,
  deleteProduct,
} = require('./productsRepo');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  next();
});

function parseProductId(rawId) {
  if (!/^\d+$/.test(rawId)) return null;
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

app.get('/api/products', (req, res) => {
  const { minPrice, maxPrice } = req.query;

  let min = undefined;
  let max = undefined;

  if (minPrice !== undefined) {
    const n = Number(minPrice);
    if (Number.isNaN(n) || n < 0) {
      return res.status(400).json({ error: 'minPrice должен быть числом >= 0' });
    }
    min = n;
  }
  if (maxPrice !== undefined) {
    const n = Number(maxPrice);
    if (Number.isNaN(n) || n < 0) {
      return res.status(400).json({ error: 'maxPrice должен быть числом >= 0' });
    }
    max = n;
  }

  const products = getAllProducts({ minPrice: min, maxPrice: max });
  res.status(200).json(products);
});

app.post('/api/products', (req, res) => {
  const { name, price, stock } = req.body || {};

  if (typeof name !== 'string' || name.trim() == '') {
    return res.status(400).json({ error: 'Поле name обязательно и не должно быть пустым' });
  }

  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    return res.status(400).json({ error: 'Поле price должно быть числом >= 0' });
  }

  if (!Number.isInteger(stock) || stock < 0) {
    return res.status(400).json({ error: 'Поле stock должно быть целым числом >= 0' });
  }

  const created = createProduct({ name: name.trim(), price, stock });
  res.status(201).json(created);
});

app.patch('/api/products/:id', (req, res) => {
  const id = parseProductId(req.params.id);
  if (!id) {
    return res.status(404).json({ error: 'Товар не найден' });
  }

  const body = req.body || {};

  const allowed = Object.keys(body);
  if (allowed.length == 0) {
    return res.status(400).json({ error: 'Нужно передать поле stock' });
  }
  const forbidden = allowed.filter((k) => k != 'stock');
  if (forbidden.length > 0) {
    return res.status(400).json({
      error: `Можно менять только stock. Запрещённые поля: ${forbidden.join(', ')}`,
    });
  }

  if (!Number.isInteger(body.stock) || body.stock < 0) {
    return res.status(400).json({ error: 'Поле stock должно быть целым числом >= 0' });
  }

  const updated = updateStock(id, body.stock);
  if (!updated) {
    return res.status(404).json({ error: 'Товар не найден' });
  }
  res.status(200).json(updated);
});

app.delete('/api/products/:id', (req, res) => {
  const id = parseProductId(req.params.id);
  if (!id) {
    return res.status(404).json({ error: 'Товар не найден' });
  }

  const deleted = deleteProduct(id);
  if (!deleted) {
    return res.status(404).json({ error: 'Товар не найден' });
  }
  res.status(200).json({ message: 'Товар удалён', id });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});
import { Op } from 'sequelize';
import { Product, Category } from '../models/index.js';

const fields = ['name', 'description', 'price', 'image', 'stock', 'categoryId'];
const pick = (body) =>
  Object.fromEntries(fields.filter((f) => body[f] !== undefined && body[f] !== '').map((f) => [f, body[f]]));

// GET /api/products?search=casque&category=1
export async function getProducts(req, res) {
  const { search, category } = req.query;
  const where = {};
  if (search) where.name = { [Op.like]: `%${search}%` };
  if (category) where.categoryId = category;
  res.json(await Product.findAll({ where, include: Category, order: [['createdAt', 'DESC']] }));
}

// GET /api/products/categories
export async function getCategories(_req, res) {
  res.json(await Category.findAll({ order: [['name', 'ASC']] }));
}

// GET /api/products/:id
export async function getProduct(req, res) {
  const product = await Product.findByPk(req.params.id, { include: Category });
  if (!product) return res.status(404).json({ message: 'Produit introuvable' });
  res.json(product);
}

// POST /api/products (admin)
export async function createProduct(req, res) {
  if (!req.body.name || !req.body.price) return res.status(400).json({ message: 'Nom et prix requis' });
  res.status(201).json(await Product.create(pick(req.body)));
}

// PUT /api/products/:id (admin)
export async function updateProduct(req, res) {
  const product = await Product.findByPk(req.params.id);
  if (!product) return res.status(404).json({ message: 'Produit introuvable' });
  res.json(await product.update(pick(req.body)));
}

// DELETE /api/products/:id (admin)
export async function deleteProduct(req, res) {
  const product = await Product.findByPk(req.params.id);
  if (!product) return res.status(404).json({ message: 'Produit introuvable' });
  await product.destroy();
  res.json({ message: 'Produit supprimé' });
}

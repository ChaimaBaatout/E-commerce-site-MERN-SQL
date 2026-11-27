import { Router } from 'express';
import { Op } from 'sequelize';
import { Product, Category } from '../models/index.js';
import { protect, admin } from '../middleware/auth.js';

const router = Router();

// GET /api/products?search=casque&category=1
router.get('/', async (req, res) => {
  const { search, category } = req.query;
  const where = {};
  if (search) where.name = { [Op.like]: `%${search}%` };
  if (category) where.categoryId = category;
  const products = await Product.findAll({ where, include: Category, order: [['createdAt', 'DESC']] });
  res.json(products);
});

router.get('/categories', async (_req, res) => {
  res.json(await Category.findAll({ order: [['name', 'ASC']] }));
});

router.get('/:id', async (req, res) => {
  const product = await Product.findByPk(req.params.id, { include: Category });
  if (!product) return res.status(404).json({ message: 'Produit introuvable' });
  res.json(product);
});

const fields = ['name', 'description', 'price', 'image', 'stock', 'categoryId'];
const pick = (body) =>
  Object.fromEntries(fields.filter((f) => body[f] !== undefined && body[f] !== '').map((f) => [f, body[f]]));

router.post('/', protect, admin, async (req, res) => {
  if (!req.body.name || !req.body.price)
    return res.status(400).json({ message: 'Nom et prix requis' });
  res.status(201).json(await Product.create(pick(req.body)));
});

router.put('/:id', protect, admin, async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) return res.status(404).json({ message: 'Produit introuvable' });
  res.json(await product.update(pick(req.body)));
});

router.delete('/:id', protect, admin, async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) return res.status(404).json({ message: 'Produit introuvable' });
  await product.destroy();
  res.json({ message: 'Produit supprimé' });
});

export default router;

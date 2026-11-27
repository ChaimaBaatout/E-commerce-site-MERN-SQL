import { sequelize, Order, OrderItem, Product, User } from '../models/index.js';

const withItems = {
  model: OrderItem,
  as: 'items',
  include: [{ model: Product, attributes: ['id', 'name', 'image'] }],
};

// POST /api/orders  { items: [{ productId, quantity }], address, city, phone }
// Le prix est relu depuis la base (jamais depuis le client) et le stock est décrémenté
// dans une transaction SQL : si un produit pose problème, rien n'est enregistré.
export async function createOrder(req, res) {
  const { items, address, city, phone } = req.body;
  if (!Array.isArray(items) || items.length === 0)
    return res.status(400).json({ message: 'Le panier est vide' });
  if (!address || !city || !phone)
    return res.status(400).json({ message: 'Adresse, ville et téléphone requis' });

  try {
    const order = await sequelize.transaction(async (t) => {
      let total = 0;
      const lines = [];
      for (const { productId, quantity } of items) {
        const qty = parseInt(quantity, 10);
        const product = await Product.findByPk(productId, { transaction: t, lock: true });
        if (!product || !(qty >= 1)) throw new Error('Produit ou quantité invalide');
        if (product.stock < qty) throw new Error(`Stock insuffisant pour « ${product.name} »`);
        product.stock -= qty;
        await product.save({ transaction: t });
        total += Number(product.price) * qty;
        lines.push({ productId: product.id, quantity: qty, price: product.price });
      }
      const created = await Order.create(
        { userId: req.user.id, total: total.toFixed(2), address, city, phone },
        { transaction: t }
      );
      await OrderItem.bulkCreate(
        lines.map((l) => ({ ...l, orderId: created.id })),
        { transaction: t }
      );
      return created;
    });
    res.status(201).json(await Order.findByPk(order.id, { include: withItems }));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

// GET /api/orders/mine
export async function getMyOrders(req, res) {
  res.json(
    await Order.findAll({ where: { userId: req.user.id }, include: withItems, order: [['createdAt', 'DESC']] })
  );
}

// GET /api/orders (admin)
export async function getAllOrders(_req, res) {
  res.json(
    await Order.findAll({
      include: [withItems, { model: User, attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']],
    })
  );
}

// PUT /api/orders/:id/status (admin)
export async function updateOrderStatus(req, res) {
  const order = await Order.findByPk(req.params.id);
  if (!order) return res.status(404).json({ message: 'Commande introuvable' });
  try {
    res.json(await order.update({ status: req.body.status }));
  } catch {
    res.status(400).json({ message: 'Statut invalide' });
  }
}

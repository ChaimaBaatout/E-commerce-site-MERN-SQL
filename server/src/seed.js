import bcrypt from 'bcryptjs';
import { sequelize, User, Category, Product } from './models/index.js';

// ⚠️ Supprime et recrée toutes les tables
await sequelize.sync({ force: true });

await User.create({
  name: 'Admin',
  email: 'admin@shop.com',
  password: await bcrypt.hash('admin123', 10),
  isAdmin: true,
});

const [tech, mode, maison] = await Category.bulkCreate([
  { name: 'Électronique' },
  { name: 'Mode' },
  { name: 'Maison' },
]);

const img = (seed) => `https://picsum.photos/seed/${seed}/600/400`;

await Product.bulkCreate([
  { name: 'Casque Bluetooth', description: "Casque sans fil, réduction de bruit, 30 h d'autonomie.", price: 149.9, stock: 25, image: img('casque'), categoryId: tech.id },
  { name: 'Smartphone 128 Go', description: 'Écran 6,5", triple caméra, batterie 5000 mAh.', price: 899, stock: 10, image: img('phone'), categoryId: tech.id },
  { name: 'Montre connectée', description: "Suivi d'activité, cardio, notifications.", price: 229, stock: 15, image: img('watch'), categoryId: tech.id },
  { name: 'T-shirt coton bio', description: '100 % coton biologique, coupe droite.', price: 35, stock: 50, image: img('tshirt'), categoryId: mode.id },
  { name: 'Baskets running', description: 'Légères et respirantes.', price: 189, stock: 20, image: img('shoes'), categoryId: mode.id },
  { name: 'Lampe de bureau LED', description: 'Intensité réglable, port USB.', price: 69, stock: 30, image: img('lamp'), categoryId: maison.id },
  { name: 'Set de tasses céramique', description: 'Lot de 4 tasses faites main.', price: 55, stock: 40, image: img('mugs'), categoryId: maison.id },
]);

console.log('Base initialisée. Admin : admin@shop.com / admin123');
await sequelize.close();

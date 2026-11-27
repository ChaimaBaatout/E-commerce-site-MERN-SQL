import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { sequelize } from './models/index.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Express 5 transmet automatiquement les erreurs async à ce gestionnaire
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Erreur serveur' });
});

const PORT = process.env.PORT || 5000;

sequelize
  .sync() // crée les tables SQL si elles n'existent pas
  .then(() => app.listen(PORT, () => console.log(`API démarrée sur http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Connexion à la base impossible :', err.message);
    process.exit(1);
  });

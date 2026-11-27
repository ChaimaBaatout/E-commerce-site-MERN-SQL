import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';
import { sequelize } from './models/index.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
app.use(express.json());

// Vues : pages HTML, CSS et JavaScript du dossier public/
app.use(express.static(path.join(__dirname, '../../public')));

// API (routes -> contrôleurs -> modèles)
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Route API inconnue
app.use('/api', (_req, res) => res.status(404).json({ message: 'Route introuvable' }));

// Express 5 transmet automatiquement les erreurs async à ce gestionnaire
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Erreur serveur' });
});

const PORT = process.env.PORT || 5000;

sequelize
  .sync() // crée les tables SQL si elles n'existent pas
  .then(() => app.listen(PORT, () => console.log(`Site démarré sur http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Connexion à la base impossible :', err.message);
    process.exit(1);
  });

import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { protect } from '../middleware/auth.js';

const router = Router();

const sign = (user) => jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, isAdmin: u.isAdmin });

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6)
    return res.status(400).json({ message: 'Nom, email et mot de passe (6 caractères min.) requis' });
  if (await User.findOne({ where: { email } }))
    return res.status(400).json({ message: 'Cet email est déjà utilisé' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ user: publicUser(user), token: sign(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email: email || '' } });
  if (!user || !(await bcrypt.compare(password || '', user.password)))
    return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
  res.json({ user: publicUser(user), token: sign(user) });
});

router.get('/me', protect, (req, res) => res.json(publicUser(req.user)));

export default router;

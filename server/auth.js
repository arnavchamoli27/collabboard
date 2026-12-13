import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { User } from './models.js';

export const verify = (token) => jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }).id;

export function protect(req, res, next) {
  try { req.userId = verify(req.headers.authorization?.split(' ')[1]); next(); }
  catch { res.status(401).json({ error: 'Please log in again.' }); }
}

const session = (u) => ({
  token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  user: { id: u.id, name: u.name, email: u.email }
});

export const auth = Router();
auth.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 50 }));

auth.post('/register', async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || String(password ?? '').length < 8)
    return res.status(400).json({ error: 'Enter a name, a valid email and a password of 8+ characters.' });
  const user = await User.create({ name: String(name), email: String(email), password: await bcrypt.hash(String(password), 12) });
  res.status(201).json(session(user));
});

auth.post('/login', async (req, res) => {
  const user = await User.findOne({ email: String(req.body?.email ?? '').toLowerCase().trim() }).select('+password');
  if (!user || !(await bcrypt.compare(String(req.body?.password ?? ''), user.password)))
    return res.status(401).json({ error: 'Wrong email or password.' });
  res.json(session(user));
});

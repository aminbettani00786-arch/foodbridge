import bcrypt from 'bcryptjs';
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import db from '../db.js';
import { JWT_SECRET, authenticate } from '../middleware/auth.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES = ['donor', 'receiver'];

function signUserToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

router.post('/signup', (req, res) => {
  const { name, email, password, role, phone, area } = req.body ?? {};

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Name is required.' });
  }

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }

  if (typeof password !== 'string' || password.length < 6) {
    return res
      .status(400)
      .json({ error: 'Password must be at least 6 characters long.' });
  }

  if (!VALID_ROLES.includes(role)) {
    return res
      .status(400)
      .json({ error: 'Role must be either "donor" or "receiver".' });
  }

  if (phone !== undefined && phone !== null && typeof phone !== 'string') {
    return res.status(400).json({ error: 'Phone must be a string.' });
  }

  if (area !== undefined && area !== null && typeof area !== 'string') {
    return res.status(400).json({ error: 'Area must be a string.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get(normalizedEmail);

  if (existing) {
    return res
      .status(400)
      .json({ error: 'An account with this email already exists.' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const result = db
    .prepare(
      `INSERT INTO users (name, email, password, role, phone, area)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      name.trim(),
      normalizedEmail,
      hashedPassword,
      role,
      phone?.trim() || null,
      area?.trim() || null
    );

  const user = db
    .prepare('SELECT id, name, email, role, phone, area FROM users WHERE id = ?')
    .get(result.lastInsertRowid);

  const token = signUserToken(user);
  return res.status(201).json({ token, user });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ error: 'Email is required.' });
  }

  if (typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Password is required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const userRecord = db
    .prepare(
      'SELECT id, name, email, password, role, phone, area FROM users WHERE email = ?'
    )
    .get(normalizedEmail);

  if (!userRecord || !bcrypt.compareSync(password, userRecord.password)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const { password: _password, ...user } = userRecord;
  const token = signUserToken(user);
  return res.status(200).json({ token, user });
});

router.get('/me', authenticate, (req, res) => {
  return res.status(200).json({ user: req.user });
});

export default router;

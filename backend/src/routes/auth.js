import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getDb, COLLECTIONS } from '../firebase.js';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const db = getDb();
    const doc = await db
      .collection(COLLECTIONS.USERS)
      .doc(email.trim().toLowerCase())
      .get();

    if (!doc.exists) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const user = doc.data();
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = signToken(user);
    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Authentication failed' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

export default router;

// backend/src/routes/customerAuth.js
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getDb, COLLECTIONS } from '../firebase.js';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = Router();

// POST /api/customer/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const db = getDb();
    const ref = db.collection(COLLECTIONS.CUSTOMERS).doc(cleanEmail);
    if ((await ref.get()).exists) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const customer = {
      id: `cust-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      phone: (phone || '').trim(),
      role: 'customer',
      addresses: [],
      createdAt: new Date().toISOString(),
    };

    await ref.set({ ...customer, passwordHash });
    const token = signToken(customer);
    return res.status(201).json({ token, customer });
  } catch (err) {
    console.error('Customer register error:', err);
    return res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/customer/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const db = getDb();
    const doc = await db
      .collection(COLLECTIONS.CUSTOMERS)
      .doc((email || '').trim().toLowerCase())
      .get();

    if (!doc.exists) return res.status(401).json({ error: 'Invalid email or password' });
    const data = doc.data();
    const valid = await bcrypt.compare(password || '', data.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password' });

    const { passwordHash, ...customer } = data;
    const token = signToken(customer);
    return res.json({ token, customer });
  } catch (err) {
    console.error('Customer login error:', err);
    return res.status(500).json({ error: 'Login failed' });
  }
});

// GET /api/customer/profile (returns saved addresses + past orders)
router.get('/profile', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const custDoc = await db.collection(COLLECTIONS.CUSTOMERS).doc(req.user.email).get();
    if (!custDoc.exists) return res.status(404).json({ error: 'Account not found' });

    const { passwordHash, ...customer } = custDoc.data();
    const ordersSnap = await db
      .collection(COLLECTIONS.ORDERS)
      .where('customer.email', '==', req.user.email)
      .get();

    const orders = ordersSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.json({ customer, orders });
  } catch (err) {
    console.error('Profile fetch error:', err);
    return res.status(500).json({ error: 'Could not load profile' });
  }
});

// POST /api/customer/addresses (save a new shipping address)
router.post('/addresses', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const ref = db.collection(COLLECTIONS.CUSTOMERS).doc(req.user.email);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Account not found' });

    const existing = snap.data().addresses || [];
    const newAddress = {
      id: `addr-${Date.now()}`,
      label: req.body.label || 'Home',
      name: req.body.name || snap.data().name,
      phone: req.body.phone || snap.data().phone,
      address: req.body.address,
      city: req.body.city,
      state: req.body.state,
      pincode: req.body.pincode,
      gstin: req.body.gstin || '',
    };

    const addresses = [newAddress, ...existing];
    await ref.update({ addresses });
    return res.status(201).json({ addresses });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to save address' });
  }
});

// DELETE /api/customer/addresses/:addressId
router.delete('/addresses/:addressId', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const ref = db.collection(COLLECTIONS.CUSTOMERS).doc(req.user.email);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Account not found' });

    const addresses = (snap.data().addresses || []).filter(
      (a) => a.id !== req.params.addressId
    );
    await ref.update({ addresses });
    return res.json({ addresses });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete address' });
  }
});

export default router;
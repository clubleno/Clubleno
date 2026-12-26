import { Router } from 'express';
import multer from 'multer';
import { getDb, COLLECTIONS } from '../firebase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadBufferToDrive } from '../services/googleDrive.js';

const router = Router();

// Keep uploads in memory so we stream directly to Google Drive (no ephemeral local disk dependency)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
});

// Public Storefront Bootstrap from Firestore
router.get('/bootstrap', async (_req, res) => {
  try {
    const db = getDb();
    const [cmsSnap, prodSnap, couponSnap, orderSnap] = await Promise.all([
      db.collection(COLLECTIONS.CMS_CONFIG).get(),
      db.collection(COLLECTIONS.PRODUCTS).get(),
      db.collection(COLLECTIONS.COUPONS).get(),
      db.collection(COLLECTIONS.ORDERS).orderBy('createdAt', 'desc').get(),
    ]);

    const cms = {};
    cmsSnap.forEach((doc) => {
      cms[doc.id] = doc.data().value;
    });

    const products = prodSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const coupons = couponSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const orders = orderSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    return res.json({ ...cms, products, coupons, orders });
  } catch (err) {
    console.error('Firestore bootstrap error:', err);
    return res.status(500).json({ error: 'Failed to load store data from Firestore' });
  }
});

// Update single CMS block in Firestore
router.put(
  '/cms/:key',
  requireAuth,
  requireRole('super_admin', 'content_editor'),
  async (req, res) => {
    try {
      const db = getDb();
      const { key } = req.params;
      await db
        .collection(COLLECTIONS.CMS_CONFIG)
        .doc(key)
        .set({ value: req.body, updatedAt: new Date().toISOString() });
      return res.json({ key, value: req.body });
    } catch (err) {
      console.error('CMS update error:', err);
      return res.status(500).json({ error: 'Failed to update CMS block' });
    }
  }
);

// Full state sync from Admin CMS to Firestore
router.post(
  '/sync',
  requireAuth,
  requireRole('super_admin', 'content_editor', 'ops_staff'),
  async (req, res) => {
    try {
      const db = getDb();
      const state = req.body || {};
      const batch = db.batch();

      const cmsKeys = [
        'settings',
        'announcement',
        'flashSale',
        'sections',
        'heroBanners',
        'collections',
        'brandStory',
        'faqs',
      ];

      if (['super_admin', 'content_editor'].includes(req.user.role)) {
        for (const key of cmsKeys) {
          if (state[key] !== undefined) {
            batch.set(db.collection(COLLECTIONS.CMS_CONFIG).doc(key), {
              value: state[key],
              updatedAt: new Date().toISOString(),
            });
          }
        }
      }

      if (['super_admin', 'ops_staff'].includes(req.user.role) && Array.isArray(state.products)) {
        const existingSnap = await db.collection(COLLECTIONS.PRODUCTS).get();
        const keepIds = new Set(state.products.map((p) => p.id));
        existingSnap.forEach((doc) => {
          if (!keepIds.has(doc.id)) batch.delete(doc.ref);
        });
        for (const p of state.products) {
          batch.set(db.collection(COLLECTIONS.PRODUCTS).doc(p.id), {
            ...p,
            updatedAt: new Date().toISOString(),
          });
        }
      }

      if (req.user.role === 'super_admin' && Array.isArray(state.coupons)) {
        const existingSnap = await db.collection(COLLECTIONS.COUPONS).get();
        const keepIds = new Set(state.coupons.map((c) => c.id));
        existingSnap.forEach((doc) => {
          if (!keepIds.has(doc.id)) batch.delete(doc.ref);
        });
        for (const c of state.coupons) {
          batch.set(db.collection(COLLECTIONS.COUPONS).doc(c.id), c);
        }
      }

      if (['super_admin', 'ops_staff'].includes(req.user.role) && Array.isArray(state.orders)) {
        for (const o of state.orders) {
          batch.set(db.collection(COLLECTIONS.ORDERS).doc(o.id), o, { merge: true });
        }
      }

      await batch.commit();
      return res.json({ ok: true, syncedAt: new Date().toISOString() });
    } catch (err) {
      console.error('Firestore sync error:', err);
      return res.status(500).json({ error: 'Firestore sync failed' });
    }
  }
);

/**
 * Google Drive Image Upload Endpoint
 * Expects multipart/form-data with:
 * - image: file
 * - folderType: 'product' | 'order' | 'banner'
 * - entityId: Product SKU/ID (e.g. CL-OVS-BLK-240) or Order Number (e.g. CL-2026-4812)
 */
router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }
    const folderType = req.body.folderType || 'product';
    const entityId = req.body.entityId || 'general';
    const reqBaseUrl = `${req.protocol}://${req.get('host')}`;

    const result = await uploadBufferToDrive({
      buffer: req.file.buffer,
      filename: req.file.originalname,
      mimeType: req.file.mimetype,
      folderType,
      entityId,
      reqBaseUrl,
    });

    return res.json(result);
  } catch (err) {
    console.error('Google Drive upload error:', err);
    return res.status(500).json({ error: 'Image upload to Google Drive failed' });
  }
});

export default router;

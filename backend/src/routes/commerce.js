import { Router } from 'express';
import { getDb, COLLECTIONS } from '../firebase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadDataUrlToDrive } from '../services/googleDrive.js';

const router = Router();

// --- Products ---
router.get('/products', async (_req, res) => {
  const db = getDb();
  const snap = await db.collection(COLLECTIONS.PRODUCTS).get();
  return res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
});

router.post(
  '/products',
  requireAuth,
  requireRole('super_admin', 'ops_staff'),
  async (req, res) => {
    try {
      const db = getDb();
      const p = req.body;
      const id = p.id || `prod-${Date.now()}`;
      const record = { ...p, id, updatedAt: new Date().toISOString() };
      await db.collection(COLLECTIONS.PRODUCTS).doc(id).set(record);
      return res.status(201).json(record);
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }
);

router.delete(
  '/products/:id',
  requireAuth,
  requireRole('super_admin', 'ops_staff'),
  async (req, res) => {
    const db = getDb();
    await db.collection(COLLECTIONS.PRODUCTS).doc(req.params.id).delete();
    return res.json({ deleted: true });
  }
);

// --- Orders (Uploads customer custom artwork to Google Drive /Orders/<ORDER_NUMBER>/ + atomic Firestore stock deduction) ---
router.post('/orders', async (req, res) => {
  try {
    const db = getDb();
    const o = req.body || {};
    const orderId = o.id || `CL-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const reqBaseUrl = `${req.protocol}://${req.get('host')}`;

    // 1. Upload any customer-uploaded custom artwork directly into Google Drive under Orders/<orderId>/
    const processedItems = [];
    for (let idx = 0; idx < (o.items || []).length; idx++) {
      const item = { ...o.items[idx] };
      if (item.customization?.artworkDataUrl) {
        const uploaded = await uploadDataUrlToDrive({
          dataUrl: item.customization.artworkDataUrl,
          filename: item.customization.artworkFileName || `item-${idx + 1}-artwork.png`,
          folderType: 'order',
          entityId: orderId,
          reqBaseUrl,
        });
        if (uploaded) {
          item.customization = {
            text: item.customization.text || 'Custom Artwork',
            placement: item.customization.placement || 'Front Chest',
            hasArtwork: true,
            artworkUrl: uploaded.url,
            artworkDriveLink: uploaded.webViewLink,
            artworkFolderUrl: uploaded.folderUrl || uploaded.webViewLink,
            artworkFolderPath: uploaded.folderPath,
          };
        }
      }
      processedItems.push(item);
    }

    const orderRecord = {
      id: orderId,
      createdAt: o.createdAt || new Date().toISOString(),
      customer: o.customer,
      items: processedItems,
      subtotal: Number(o.subtotal),
      discount: Number(o.discount || 0),
      couponCode: o.couponCode || '',
      shipping: Number(o.shipping || 0),
      codFee: Number(o.codFee || 0),
      total: Number(o.total),
      paymentMethod: o.paymentMethod,
      paymentRef: o.paymentRef || '',
      status: o.status || (o.paymentMethod === 'COD' ? 'COD Pending' : 'Paid'),
      courier: 'Unassigned',
      awb: '',
    };

    // 2. Save order & decrement product stock atomically inside a Firestore transaction
    await db.runTransaction(async (tx) => {
      const productRefs = processedItems
        .filter((i) => i.productId)
        .map((i) => ({
          ref: db.collection(COLLECTIONS.PRODUCTS).doc(i.productId),
          qty: Number(i.quantity || 1),
        }));

      const snaps = await Promise.all(productRefs.map((p) => tx.get(p.ref)));

      tx.set(db.collection(COLLECTIONS.ORDERS).doc(orderId), orderRecord);

      snaps.forEach((snap, idx) => {
        if (snap.exists) {
          const currentStock = Number(snap.data().stock || 0);
          tx.update(productRefs[idx].ref, {
            stock: Math.max(0, currentStock - productRefs[idx].qty),
            updatedAt: new Date().toISOString(),
          });
        }
      });
    });

    return res.status(201).json(orderRecord);
  } catch (err) {
    console.error('Order creation error:', err);
    return res.status(400).json({ error: 'Could not place order' });
  }
});

router.patch(
  '/orders/:id',
  requireAuth,
  requireRole('super_admin', 'ops_staff'),
  async (req, res) => {
    try {
      const db = getDb();
      const { status, courier, awb } = req.body;
      const patch = {
        ...(status !== undefined && { status }),
        ...(courier !== undefined && { courier }),
        ...(awb !== undefined && { awb }),
        updatedAt: new Date().toISOString(),
      };
      const ref = db.collection(COLLECTIONS.ORDERS).doc(req.params.id);
      await ref.update(patch);
      const updated = await ref.get();
      return res.json({ id: updated.id, ...updated.data() });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }
);

export default router;

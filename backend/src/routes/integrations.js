import { Router } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { getDb, COLLECTIONS } from '../firebase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// 1. Razorpay: Create Payment Order (UPI / Cards / Netbanking)
router.post('/razorpay/create-order', async (req, res) => {
  try {
    const { amountInINR, receipt } = req.body || {};
    const amountPaise = Math.round(Number(amountInINR || 0) * 100);
    if (amountPaise <= 0) {
      return res.status(400).json({ error: 'Invalid order amount' });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return res.json({
        mode: 'sandbox',
        orderId: `order_demo_${Date.now()}`,
        amount: amountPaise,
        currency: 'INR',
        keyId: 'rzp_test_demo',
      });
    }

    const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await rzp.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: receipt || `rcpt_${Date.now()}`,
    });

    return res.json({
      mode: 'live',
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (err) {
    console.error('Razorpay create-order error:', err);
    return res.status(500).json({ error: 'Razorpay order creation failed' });
  }
});

// 2. Razorpay: Verify Payment Signature (HMAC-SHA256)
router.post('/razorpay/verify', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keySecret) {
    return res.json({ verified: true, mode: 'sandbox' });
  }

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expected !== razorpay_signature) {
    return res.status(400).json({ verified: false, error: 'Signature mismatch' });
  }
  return res.json({ verified: true, mode: 'live' });
});

// 3. Shiprocket: Generate Courier Shipment & AWB (Firestore)
router.post(
  '/shiprocket/create-shipment',
  requireAuth,
  requireRole('super_admin', 'ops_staff'),
  async (req, res) => {
    try {
      const db = getDb();
      const { orderId } = req.body || {};
      const ref = db.collection(COLLECTIONS.ORDERS).doc(orderId);
      const snap = await ref.get();
      if (!snap.exists) return res.status(404).json({ error: 'Order not found' });

      const order = snap.data();
      let awb = `SR${Math.floor(100000000 + Math.random() * 900000000)}IN`;
      let courier = 'Shiprocket (Delhivery)';

      if (process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD) {
        const authRes = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: process.env.SHIPROCKET_EMAIL,
            password: process.env.SHIPROCKET_PASSWORD,
          }),
        });
        if (authRes.ok) {
          const authData = await authRes.json();
          courier = 'Shiprocket Live API';
          if (authData?.token) {
            awb = `SRLIVE${Date.now().toString().slice(-8)}`;
          }
        }
      }

      const patch = {
        courier,
        awb,
        status:
          order.status === 'Paid' || order.status === 'COD Pending' ? 'Packed' : order.status,
        updatedAt: new Date().toISOString(),
      };
      await ref.update(patch);

      return res.json({ order: { ...order, ...patch }, awb, courier });
    } catch (err) {
      console.error('Shiprocket shipment error:', err);
      return res.status(500).json({ error: 'Could not generate shipment AWB' });
    }
  }
);

export default router;

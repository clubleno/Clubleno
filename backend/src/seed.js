import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { getDb, COLLECTIONS } from './firebase.js';
import { INITIAL_STORE_DATA } from '../../frontend/src/data/initialData.js';

async function seed() {
  const db = getDb();
  console.log('Seeding Club Leno Firebase Firestore database...');

  // 1. Seed RBAC Admin Users
  const passwordHash = await bcrypt.hash('ClubLeno@123', 10);
  const users = [
    { id: 'user-admin', name: 'Club Leno Owner', email: 'admin@clubleno.in', role: 'super_admin' },
    { id: 'user-editor', name: 'Content Editor', email: 'editor@clubleno.in', role: 'content_editor' },
    { id: 'user-ops', name: 'Fulfillment Ops', email: 'ops@clubleno.in', role: 'ops_staff' },
  ];

  for (const u of users) {
    await db
      .collection(COLLECTIONS.USERS)
      .doc(u.email)
      .set({ ...u, passwordHash, createdAt: new Date().toISOString() }, { merge: true });
  }

  // 2. Seed Products
  for (const p of INITIAL_STORE_DATA.products) {
    await db
      .collection(COLLECTIONS.PRODUCTS)
      .doc(p.id)
      .set({ ...p, updatedAt: new Date().toISOString() }, { merge: true });
  }

  // 3. Seed Coupons
  for (const c of INITIAL_STORE_DATA.coupons) {
    await db.collection(COLLECTIONS.COUPONS).doc(c.id).set(c, { merge: true });
  }

  // 4. Seed Demo Orders
  for (const o of INITIAL_STORE_DATA.orders) {
    await db.collection(COLLECTIONS.ORDERS).doc(o.id).set(o, { merge: true });
  }

  // 5. Seed CMS Config Blocks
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

  for (const key of cmsKeys) {
    await db
      .collection(COLLECTIONS.CMS_CONFIG)
      .doc(key)
      .set({ value: INITIAL_STORE_DATA[key], updatedAt: new Date().toISOString() }, { merge: true });
  }

  console.log('Firestore seeded successfully!');
  console.log('Default RBAC accounts (password: ClubLeno@123):');
  console.log('  - Super Admin:    admin@clubleno.in');
  console.log('  - Content Editor: editor@clubleno.in');
  console.log('  - Ops Staff:      ops@clubleno.in');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

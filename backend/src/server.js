import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import storeRoutes from './routes/store.js';
import commerceRoutes from './routes/commerce.js';
import integrationRoutes from './routes/integrations.js';
import customerAuthRoutes from './routes/customerAuth.js';

const app = express();
const PORT = process.env.PORT || 4000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const allowedOrigins = new Set([
  'https://clubleno.com',
  'https://www.clubleno.com',
  'https://clubleno.onrender.com',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean),
]);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '15mb' }));
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Club Leno Commerce & CMS API', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/store', storeRoutes);
app.use('/api', commerceRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/customer', customerAuthRoutes);

app.listen(PORT, () => {
  console.log(`Club Leno API running on http://localhost:${PORT}`);
});

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { checkDatabaseHealth } from '../db.js';
import authRoutes from '../routes/auth.js';
import listingsRoutes from '../routes/listings.js';
import myRoutes from '../routes/my.js';
import statsRoutes from '../routes/stats.js';
import { seedIfEmpty } from '../seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '..', '..', 'client', 'dist');
const clientIndexPath = path.join(clientDistPath, 'index.html');

const app = express();
const isProduction =
  process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);
const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || (isProduction ? '0.0.0.0' : '127.0.0.1');

seedIfEmpty();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  try {
    const isHealthy = checkDatabaseHealth();

    if (!isHealthy) {
      return res.status(503).json({
        status: 'error',
        database: 'disconnected',
        timestamp: new Date().toISOString(),
      });
    }

    return res.status(200).json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return res.status(503).json({
      status: 'error',
      database: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/listings', listingsRoutes);
app.use('/api/my', myRoutes);
app.use('/api/stats', statsRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

if (fs.existsSync(clientIndexPath)) {
  app.use(express.static(clientDistPath));

  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(clientIndexPath);
    }
    return next();
  });
}

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  console.error('Unhandled server error:', err);
  return res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, HOST, (err) => {
  if (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
  console.log(`Server listening on http://${HOST}:${PORT}`);
});

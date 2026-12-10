import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { seedDatabase } from './server/seed.ts';
import { apiRouter } from './server/routes.ts';

seedDatabase();

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// Mount API routes
app.use('/api', apiRouter);

app.get('/mindteens-edutech.zip', (_req, res) => {
  const zipPath = path.resolve(process.cwd(), 'public', 'mindteens-edutech.zip');
  if (!fs.existsSync(zipPath)) {
    res.status(404).send('Source archive not found.');
    return;
  }
  res.download(zipPath, 'mindteens-edutech.zip');
});

const isProd = process.env.NODE_ENV === 'production';

if (isProd && fs.existsSync(path.resolve(process.cwd(), 'dist'))) {
  const distDir = path.resolve(process.cwd(), 'dist');
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[mindteens-edutech] Server listening on http://0.0.0.0:${PORT}`);
});

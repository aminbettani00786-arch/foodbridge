import { createApp } from '../app.js';

const app = createApp({ serveClient: !process.env.VERCEL });
const isProduction =
  process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);
const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || (isProduction ? '0.0.0.0' : '127.0.0.1');

if (!process.env.VERCEL) {
  app.listen(PORT, HOST, (err) => {
    if (err) {
      console.error('Failed to start server:', err);
      process.exit(1);
    }
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

export default app;

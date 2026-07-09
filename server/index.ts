// Vite plugin that runs the Express API in dev and previews the built server in
// production. In dev, requests to /api/* are proxied to the Express app so the
// frontend and backend share a single origin.

import type { Plugin } from 'vite';
import express from 'express';
import { json } from 'express';
import { apiRouter } from './routes.js';

export function apiServerPlugin(): Plugin {
  const app = express();
  app.use(json());
  app.use('/api', apiRouter);

  return {
    name: 'api-server-plugin',
    configureServer(viteServer) {
      viteServer.middlewares.use(app);
      viteServer.httpServer?.on('listening', () => {
        const addr = viteServer.httpServer?.address();
        const port = typeof addr === 'object' && addr ? addr.port : 5173;
        // eslint-disable-next-line no-console
        console.log(`[api] Express API available at http://localhost:${port}/api`);
      });
    },
    configurePreviewServer(previewServer) {
      previewServer.middlewares.use(app);
    },
  };
}

import express from 'express';
import type { AuthProviderStatus } from './pilotAuth.ts';
import { createPilotRouter } from './pilotRoutes.ts';
import { PilotStore } from './pilotStore.ts';

export interface PilotAppOptions {
  dbPath?: string | null;
  getAuthStatus?: () => AuthProviderStatus;
}

export function createPilotApp(options: PilotAppOptions = {}) {
  const app = express();
  const store = new PilotStore({ dbPath: options.dbPath });

  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  app.use(
    '/api/pilot',
    createPilotRouter({
      store,
      getAuthStatus: options.getAuthStatus,
    })
  );

  // Explicit 404 JSON fallback for unknown /api/* paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  return { app, store };
}

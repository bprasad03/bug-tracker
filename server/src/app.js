import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { apiRoutes } from './routes/index.js';

export const clientDist = fileURLToPath(new URL('../../client/dist', import.meta.url));

export const app = express();

app.use(cors({ origin: env.clientOrigin }));
app.use(express.json());
app.use(cookieParser());
app.use('/api', apiRoutes);
// Unknown API routes get the JSON 404, never the client's index.html.
app.use('/api', notFound);

// In development, Vite serves the client and proxies /api here.
if (env.isProduction) {
  app.use(express.static(clientDist));
  // The client routes in the browser, so any other page gets index.html.
  app.get('/{*splat}', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { apiRoutes } from './routes/index.js';

export const app = express();

app.use(cors({ origin: env.clientOrigin }));
app.use(express.json());
app.use(cookieParser());
app.use('/api', apiRoutes);
app.use(notFound);
app.use(errorHandler);

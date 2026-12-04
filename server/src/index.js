import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import express from 'express';
import compression from 'compression';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import {
  ALLOWED_DEV_ORIGINS,
  DEFAULT_PORT,
  GLOBAL_RATE_LIMIT_MAX,
  GLOBAL_RATE_LIMIT_WINDOW_MS,
  JSON_BODY_LIMIT,
} from './config/constants.js';
import { AppError, errorHandler } from './middleware/errorHandler.js';
import apiRoutes from './routes/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root or server folder
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || DEFAULT_PORT;

function buildAllowedOrigins() {
  const configured = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  const runtimeOrigins = [];
  if (process.env.APP_ORIGIN) runtimeOrigins.push(process.env.APP_ORIGIN.trim());
  if (process.env.VERCEL_URL) runtimeOrigins.push(`https://${process.env.VERCEL_URL}`);
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    runtimeOrigins.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  return new Set([...ALLOWED_DEV_ORIGINS, ...configured, ...runtimeOrigins]);
}

function resolveTrustProxy() {
  const raw = process.env.TRUST_PROXY;
  if (raw === undefined || raw === '') return 1;
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  const parsed = Number(raw);
  return Number.isNaN(parsed) ? raw : parsed;
}

app.set('trust proxy', resolveTrustProxy());
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(
  cors({
    allowedHeaders: ['Content-Type', 'X-Profile-Token'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const allowed = buildAllowedOrigins();
      if (allowed.has(origin)) return callback(null, true);
      return callback(new AppError('Origin not allowed by CORS policy.', 403, 'CORS_FORBIDDEN'));
    },
  })
);
app.use(express.json({ limit: JSON_BODY_LIMIT }));
app.use(
  compression({
    filter(req, res) {
      if (req.path === '/api/agents/chat/stream') return false;
      const contentType = String(res.getHeader('Content-Type') || '');
      if (contentType.includes('text/event-stream')) return false;
      return compression.filter(req, res);
    },
  })
);

app.use(
  '/api',
  rateLimit({
    windowMs: GLOBAL_RATE_LIMIT_WINDOW_MS,
    max: GLOBAL_RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many requests. Please wait a moment and try again.',
      code: 'RATE_LIMIT_EXCEEDED',
    },
  })
);

app.use('/api', apiRoutes);
app.use('/api', errorHandler);

// Serve Vite production build with long-lived immutable caching on hashed assets
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(
    express.static(clientDist, {
      setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://localhost:${PORT}`);
  });
}

export default app;

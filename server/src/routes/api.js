import express from 'express';
import { getGeminiModel, hasGeminiKey } from '../config/gemini.js';
import agentRoutes from './agentRoutes.js';
import notifyRoutes from './notifyRoutes.js';
import profileRoutes from './profileRoutes.js';

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'CareerOS API',
    model: getGeminiModel(),
    geminiConfigured: hasGeminiKey(),
    timestamp: new Date().toISOString(),
  });
});

router.use('/agents', agentRoutes);
router.use('/profile', profileRoutes);
router.use('/notify', notifyRoutes);

export default router;

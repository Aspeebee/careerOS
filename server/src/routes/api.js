import express from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { runDiscoverPaths, runDiscoverQuestion } from '../agents/discoverAgent.js';
import { runRoadmapAgent } from '../agents/roadmapAgent.js';
import { runWeeklyPlanAgent, streamOrchestratorChat } from '../agents/orchestratorAgent.js';
import { runLearnPlan, runLearnProjects, runLearnQuiz } from '../agents/learnAgent.js';
import { runOpportunityAgent } from '../agents/opportunityAgent.js';
import {
  runMockInterviewEvaluate,
  runMockInterviewStart,
  runResumeAnalysis,
} from '../agents/identityAgent.js';
import { getStoredProfile, saveStoredProfile } from '../storage/profileStore.js';
import { GEMINI_MODEL, hasGeminiKey } from '../config/gemini.js';
import {
  ALLOWED_RESUME_MIMES,
  validateAgentBody,
  validateChatRequest,
  validateInterviewEvalRequest,
  validateNotifyPayload,
  validateProfileId,
} from '../utils/careerLogic.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const mime = String(file?.mimetype || '').toLowerCase();
    if (!ALLOWED_RESUME_MIMES.has(mime)) {
      const err = new Error('Unsupported file type. Upload a PDF, PNG, JPG, WEBP, or TXT resume.');
      err.statusCode = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

const uploadResume = (req, res, next) => {
  upload.single('resume')(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: 'Resume file exceeds the 5 MB size limit.',
      });
    }
    return res.status(err.statusCode || 400).json({
      error: err.message || 'Invalid resume upload.',
    });
  });
};

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 35,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many AI requests right now. Please wait a few seconds and try again.',
  },
});

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'CareerOS API',
    model: GEMINI_MODEL,
    geminiConfigured: hasGeminiKey(),
    timestamp: new Date().toISOString(),
  });
});

router.post('/agents/discover/question', aiLimiter, async (req, res) => {
  const check = validateAgentBody(req.body);
  if (!check.valid) return res.status(400).json({ error: check.error });
  try {
    const { profile, qaHistory = [] } = req.body;
    const result = await runDiscoverQuestion(profile, qaHistory);
    res.json(result);
  } catch (err) {
    console.error('Discover question error:', err);
    res.status(500).json({ error: 'Could not generate the next question. Please try again.' });
  }
});

router.post('/agents/discover/paths', aiLimiter, async (req, res) => {
  const check = validateAgentBody(req.body, { requireQaHistory: true });
  if (!check.valid) return res.status(400).json({ error: check.error });
  try {
    const { profile, qaHistory } = req.body;
    const result = await runDiscoverPaths(profile, qaHistory);
    res.json(result);
  } catch (err) {
    console.error('Discover paths error:', err);
    res.status(500).json({ error: 'Could not generate career paths. Please try again.' });
  }
});

router.post('/agents/roadmap', aiLimiter, async (req, res) => {
  const check = validateAgentBody(req.body);
  if (!check.valid) return res.status(400).json({ error: check.error });
  try {
    const { profile } = req.body;
    const result = await runRoadmapAgent(profile);
    res.json(result);
  } catch (err) {
    console.error('Roadmap error:', err);
    res.status(500).json({ error: 'Could not generate roadmap. Please try again.' });
  }
});

// Profile persistence
router.get('/profile/:id', (req, res) => {
  const idCheck = validateProfileId(req.params.id);
  if (!idCheck.valid) {
    return res.status(400).json({ error: idCheck.error });
  }
  const profile = getStoredProfile(idCheck.value);
  res.json({ profile });
});

router.put('/profile/:id', (req, res) => {
  const idCheck = validateProfileId(req.params.id);
  if (!idCheck.valid) {
    return res.status(400).json({ error: idCheck.error });
  }
  try {
    const saved = saveStoredProfile(idCheck.value, req.body?.profile || {});
    res.json({ ok: true, profile: saved });
  } catch (err) {
    console.error('Save profile error:', err);
    res.status(500).json({ error: 'Could not save student profile.' });
  }
});

// Weekly action plan & check-in adaptation
router.post('/agents/weekly-plan', aiLimiter, async (req, res) => {
  try {
    const { profile = {}, checkInNote = '' } = req.body || {};
    const result = await runWeeklyPlanAgent(profile, checkInNote);
    res.json(result);
  } catch (err) {
    console.error('Weekly plan error:', err);
    res.status(500).json({ error: 'Could not generate weekly plan.' });
  }
});

// Streaming Orchestrator Chat (SSE)
router.post('/agents/chat/stream', aiLimiter, async (req, res) => {
  const chatCheck = validateChatRequest(req.body);
  if (!chatCheck.valid) {
    return res.status(400).json({ error: chatCheck.error });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    const { history = [], profile = {} } = req.body || {};
    await streamOrchestratorChat({
      message: chatCheck.message,
      history,
      profile,
      onEvent: sendEvent,
    });
    res.end();
  } catch (err) {
    console.error('Chat stream error:', err);
    sendEvent('error', { error: 'Chat stream interrupted. Please try again.' });
    res.end();
  }
});

// Stage 4: Learn + Build Agent routes
router.post('/agents/learn/plan', aiLimiter, async (req, res) => {
  try {
    const { profile = {}, skillName = '' } = req.body || {};
    const result = await runLearnPlan(profile, skillName);
    res.json(result);
  } catch (err) {
    console.error('Learn plan error:', err);
    res.status(500).json({ error: 'Could not generate 7-day learning plan.' });
  }
});

router.post('/agents/learn/quiz', aiLimiter, async (req, res) => {
  const check = validateAgentBody(req.body, { requireSkillName: true });
  if (!check.valid) return res.status(400).json({ error: check.error });
  try {
    const { profile, skillName } = req.body;
    const result = await runLearnQuiz(profile, skillName);
    res.json(result);
  } catch (err) {
    console.error('Learn quiz error:', err);
    res.status(500).json({ error: 'Could not generate skill quiz.' });
  }
});

router.post('/agents/learn/projects', aiLimiter, async (req, res) => {
  const check = validateAgentBody(req.body);
  if (!check.valid) return res.status(400).json({ error: check.error });
  try {
    const { profile } = req.body;
    const result = await runLearnProjects(profile);
    res.json(result);
  } catch (err) {
    console.error('Learn projects error:', err);
    res.status(500).json({ error: 'Could not generate project ideas.' });
  }
});

// Stage 5: Opportunity Agent (Google Search Grounding + Fallback)
router.post('/agents/opportunities', aiLimiter, async (req, res) => {
  const check = validateAgentBody(req.body);
  if (!check.valid) return res.status(400).json({ error: check.error });
  try {
    const { profile, category = 'All' } = req.body;
    const result = await runOpportunityAgent(profile, category);
    res.json(result);
  } catch (err) {
    console.error('Opportunities error:', err);
    res.status(500).json({ error: 'Could not fetch opportunities right now.' });
  }
});

// Stage 5: n8n / Reminder Webhook Endpoint
router.get('/notify', (_req, res) => {
  res.json({
    endpoint: 'POST /api/notify',
    purpose: 'Receives reminder payloads from CareerOS or triggers an n8n webhook for WhatsApp/Email deadline alerts.',
    payloadSchema: {
      studentName: 'string (e.g. Ananya)',
      channel: 'n8n-whatsapp | n8n-email | webhook',
      opportunityId: 'string',
      opportunityTitle: 'string',
      deadline: 'YYYY-MM-DD',
      sourceUrl: 'https://...',
      reminderNote: 'string',
      webhookUrl: 'optional https://your-n8n-instance/webhook/...',
    },
  });
});

router.post('/notify', async (req, res) => {
  const check = validateNotifyPayload(req.body);
  if (!check.valid) {
    return res.status(400).json({ error: check.error });
  }

  const {
    studentName,
    channel,
    opportunityId,
    opportunityTitle,
    deadline,
    sourceUrl,
    reminderNote,
    webhookUrl,
  } = check.value;

  const eventPayload = {
    event: 'careeros.opportunity.reminder',
    triggeredAt: new Date().toISOString(),
    studentName,
    channel,
    opportunity: {
      id: opportunityId,
      title: opportunityTitle,
      deadline,
      sourceUrl,
    },
    message:
      reminderNote ||
      `Hi ${studentName}! Reminder from CareerOS: "${opportunityTitle}" deadline is ${deadline}. Apply here: ${sourceUrl}`,
  };

  let forwarded = false;
  let forwardStatus = 'queued_locally';

  if (webhookUrl) {
    try {
      const hookRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventPayload),
      });
      forwarded = hookRes.ok;
      forwardStatus = hookRes.ok ? 'forwarded_to_n8n' : `webhook_http_${hookRes.status}`;
    } catch {
      forwardStatus = 'webhook_unreachable_logged_locally';
    }
  }

  res.json({
    ok: true,
    status: forwardStatus,
    forwarded,
    payload: eventPayload,
  });
});

// Stage 6: Identity Agent (Multimodal Resume + 5-Question Mock Interview)
router.post('/agents/identity/resume', aiLimiter, uploadResume, async (req, res) => {
  try {
    let profile = {};
    if (typeof req.body?.profile === 'string') {
      try {
        profile = JSON.parse(req.body.profile);
      } catch {
        profile = {};
      }
    } else if (req.body?.profile && typeof req.body.profile === 'object') {
      profile = req.body.profile;
    }

    const pastedText = req.body?.pastedText || '';
    if (!req.file && !pastedText.trim()) {
      return res.status(400).json({
        error: 'Please upload a PDF/image/text resume or paste your profile text.',
      });
    }

    const result = await runResumeAnalysis({
      profile,
      file: req.file,
      pastedText,
    });
    res.json(result);
  } catch (err) {
    console.error('Resume analysis error:', err);
    res.status(500).json({ error: 'Could not analyze resume. Please check file size (<5MB) and retry.' });
  }
});

router.post('/agents/identity/interview/start', aiLimiter, async (req, res) => {
  try {
    const { profile = {} } = req.body || {};
    const result = await runMockInterviewStart(profile);
    res.json(result);
  } catch (err) {
    console.error('Mock interview start error:', err);
    res.status(500).json({ error: 'Could not start mock interview.' });
  }
});

router.post('/agents/identity/interview/evaluate', aiLimiter, async (req, res) => {
  const evalCheck = validateInterviewEvalRequest(req.body);
  if (!evalCheck.valid) {
    return res.status(400).json({ error: evalCheck.error });
  }
  try {
    const { profile = {} } = req.body || {};
    const result = await runMockInterviewEvaluate(profile, evalCheck.qaList);
    res.json(result);
  } catch (err) {
    console.error('Mock interview eval error:', err);
    res.status(500).json({ error: 'Could not evaluate mock interview.' });
  }
});

export default router;

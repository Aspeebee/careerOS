import express from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import {
  AI_RATE_LIMIT_MAX,
  AI_RATE_LIMIT_WINDOW_MS,
  MAX_RESUME_FILE_BYTES,
} from '../config/constants.js';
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
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import {
  ALLOWED_RESUME_MIMES,
  validateAgentBody,
  validateChatRequest,
  validateInterviewEvalRequest,
} from '../utils/careerLogic.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_RESUME_FILE_BYTES },
  fileFilter: (_req, file, cb) => {
    const mime = String(file?.mimetype || '').toLowerCase();
    if (!ALLOWED_RESUME_MIMES.has(mime)) {
      return cb(
        new AppError(
          'Unsupported file type. Upload a PDF, PNG, JPG, WEBP, or TXT resume.',
          400,
          'UNSUPPORTED_FILE_TYPE'
        )
      );
    }
    cb(null, true);
  },
});

const uploadResume = (req, res, next) => {
  upload.single('resume')(req, res, (err) => {
    if (err) return next(err);
    return next();
  });
};

const aiLimiter = rateLimit({
  windowMs: AI_RATE_LIMIT_WINDOW_MS,
  max: AI_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many AI requests right now. Please wait a few seconds and try again.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
});

router.post(
  '/discover/question',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const check = validateAgentBody(req.body);
    if (!check.valid) throw new AppError(check.error, 400, 'VALIDATION_ERROR');
    const { profile, qaHistory = [] } = req.body;
    res.json(await runDiscoverQuestion(profile, qaHistory));
  })
);

router.post(
  '/discover/paths',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const check = validateAgentBody(req.body, { requireQaHistory: true });
    if (!check.valid) throw new AppError(check.error, 400, 'VALIDATION_ERROR');
    const { profile, qaHistory } = req.body;
    res.json(await runDiscoverPaths(profile, qaHistory));
  })
);

router.post(
  '/roadmap',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const check = validateAgentBody(req.body);
    if (!check.valid) throw new AppError(check.error, 400, 'VALIDATION_ERROR');
    res.json(await runRoadmapAgent(req.body.profile));
  })
);

router.post(
  '/weekly-plan',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const check = validateAgentBody(req.body);
    if (!check.valid) throw new AppError(check.error, 400, 'VALIDATION_ERROR');
    const { profile, checkInNote = '' } = req.body;
    res.json(await runWeeklyPlanAgent(profile, checkInNote));
  })
);

router.post('/chat/stream', aiLimiter, async (req, res) => {
  const chatCheck = validateChatRequest(req.body);
  if (!chatCheck.valid) {
    return res.status(400).json({ error: chatCheck.error, code: 'VALIDATION_ERROR' });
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

router.post(
  '/learn/plan',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const check = validateAgentBody(req.body);
    if (!check.valid) throw new AppError(check.error, 400, 'VALIDATION_ERROR');
    const { profile, skillName = '' } = req.body;
    res.json(await runLearnPlan(profile, skillName));
  })
);

router.post(
  '/learn/quiz',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const check = validateAgentBody(req.body, { requireSkillName: true });
    if (!check.valid) throw new AppError(check.error, 400, 'VALIDATION_ERROR');
    const { profile, skillName } = req.body;
    res.json(await runLearnQuiz(profile, skillName));
  })
);

router.post(
  '/learn/projects',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const check = validateAgentBody(req.body);
    if (!check.valid) throw new AppError(check.error, 400, 'VALIDATION_ERROR');
    res.json(await runLearnProjects(req.body.profile));
  })
);

router.post(
  '/opportunities',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const check = validateAgentBody(req.body);
    if (!check.valid) throw new AppError(check.error, 400, 'VALIDATION_ERROR');
    const { profile, category = 'All' } = req.body;
    res.json(await runOpportunityAgent(profile, category));
  })
);

router.post(
  '/identity/resume',
  aiLimiter,
  uploadResume,
  asyncHandler(async (req, res) => {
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
      throw new AppError(
        'Please upload a PDF/image/text resume or paste your profile text.',
        400,
        'VALIDATION_ERROR'
      );
    }

    res.json(await runResumeAnalysis({ profile, file: req.file, pastedText }));
  })
);

router.post(
  '/identity/interview/start',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const check = validateAgentBody(req.body);
    if (!check.valid) throw new AppError(check.error, 400, 'VALIDATION_ERROR');
    res.json(await runMockInterviewStart(req.body.profile));
  })
);

router.post(
  '/identity/interview/evaluate',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const evalCheck = validateInterviewEvalRequest(req.body);
    if (!evalCheck.valid) throw new AppError(evalCheck.error, 400, 'VALIDATION_ERROR');
    res.json(await runMockInterviewEvaluate(req.body.profile || {}, evalCheck.qaList));
  })
);

export default router;

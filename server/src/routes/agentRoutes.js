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
import { ALLOWED_RESUME_MIMES } from '../utils/careerLogic.js';
import {
  chatStreamBodySchema,
  discoverPathsBodySchema,
  discoverQuestionBodySchema,
  interviewEvaluateBodySchema,
  interviewStartBodySchema,
  learnPlanBodySchema,
  learnProjectsBodySchema,
  learnQuizBodySchema,
  opportunitiesBodySchema,
  parseWithZod,
  roadmapBodySchema,
  weeklyPlanBodySchema,
} from '../utils/schemas.js';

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
    const { profile, qaHistory } = parseWithZod(discoverQuestionBodySchema, req.body);
    res.json(await runDiscoverQuestion(profile, qaHistory));
  })
);

router.post(
  '/discover/paths',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const { profile, qaHistory } = parseWithZod(discoverPathsBodySchema, req.body);
    res.json(await runDiscoverPaths(profile, qaHistory));
  })
);

router.post(
  '/roadmap',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const { profile } = parseWithZod(roadmapBodySchema, req.body);
    res.json(await runRoadmapAgent(profile));
  })
);

router.post(
  '/weekly-plan',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const { profile, checkInNote } = parseWithZod(weeklyPlanBodySchema, req.body);
    res.json(await runWeeklyPlanAgent(profile, checkInNote));
  })
);

router.post('/chat/stream', aiLimiter, async (req, res, next) => {
  let parsed;
  try {
    parsed = parseWithZod(chatStreamBodySchema, req.body);
  } catch (err) {
    return next(err);
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    await streamOrchestratorChat({
      message: parsed.message,
      history: parsed.history,
      profile: parsed.profile,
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
    const { profile, skillName } = parseWithZod(learnPlanBodySchema, req.body);
    res.json(await runLearnPlan(profile, skillName));
  })
);

router.post(
  '/learn/quiz',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const { profile, skillName } = parseWithZod(learnQuizBodySchema, req.body);
    res.json(await runLearnQuiz(profile, skillName));
  })
);

router.post(
  '/learn/projects',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const { profile } = parseWithZod(learnProjectsBodySchema, req.body);
    res.json(await runLearnProjects(profile));
  })
);

router.post(
  '/opportunities',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const { profile, category } = parseWithZod(opportunitiesBodySchema, req.body);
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

    const pastedText = typeof req.body?.pastedText === 'string' ? req.body.pastedText : '';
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
    const { profile } = parseWithZod(interviewStartBodySchema, req.body);
    res.json(await runMockInterviewStart(profile));
  })
);

router.post(
  '/identity/interview/evaluate',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const { profile, qaList } = parseWithZod(interviewEvaluateBodySchema, req.body);
    res.json(await runMockInterviewEvaluate(profile, qaList));
  })
);

export default router;

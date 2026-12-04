import { z } from 'zod';
import { MAX_CHAT_MESSAGE_CHARS, MAX_PROFILE_ID_LENGTH } from '../config/constants.js';
import { AppError } from '../middleware/errorHandler.js';

const profileObjectSchema = z.record(z.unknown());

export const profileIdSchema = z
  .string()
  .trim()
  .min(1, 'Profile id is required.')
  .max(MAX_PROFILE_ID_LENGTH, `Profile id must be ${MAX_PROFILE_ID_LENGTH} characters or fewer.`)
  .regex(
    /^[a-zA-Z0-9_-]+$/,
    `Profile id must be 1–${MAX_PROFILE_ID_LENGTH} alphanumeric, hyphen, or underscore characters.`
  );

export const profileUpdateBodySchema = z.object({
  profile: profileObjectSchema,
});

export const discoverQuestionBodySchema = z.object({
  profile: profileObjectSchema,
  qaHistory: z.array(z.record(z.unknown())).optional().default([]),
});

export const discoverPathsBodySchema = z.object({
  profile: profileObjectSchema,
  qaHistory: z.array(z.record(z.unknown())).min(1, 'qaHistory must be a non-empty array.'),
});

export const roadmapBodySchema = z.object({
  profile: profileObjectSchema,
});

export const weeklyPlanBodySchema = z.object({
  profile: profileObjectSchema,
  checkInNote: z.string().max(1500).optional().default(''),
});

export const chatStreamBodySchema = z.object({
  message: z
    .string({ required_error: 'Please type a message.' })
    .trim()
    .min(1, 'Please type a message.')
    .max(MAX_CHAT_MESSAGE_CHARS, `Message must be ${MAX_CHAT_MESSAGE_CHARS} characters or fewer.`),
  history: z
    .array(
      z.object({
        role: z.string(),
        content: z.string(),
      })
    )
    .optional()
    .default([]),
  profile: profileObjectSchema.optional().default({}),
});

export const learnPlanBodySchema = z.object({
  profile: profileObjectSchema,
  skillName: z.string().max(120).optional().default(''),
});

export const learnQuizBodySchema = z.object({
  profile: profileObjectSchema,
  skillName: z.string().trim().min(1, 'skillName must be a non-empty string.').max(120),
});

export const learnProjectsBodySchema = z.object({
  profile: profileObjectSchema,
});

export const opportunitiesBodySchema = z.object({
  profile: profileObjectSchema,
  category: z.string().max(60).optional().default('All'),
});

export const notifyBodySchema = z.object({
  studentName: z.string().trim().max(100).optional().default('Student'),
  channel: z.string().trim().max(60).optional().default('n8n-whatsapp'),
  opportunityId: z.string().trim().max(120).optional().default(''),
  opportunityTitle: z
    .string()
    .trim()
    .min(1, 'opportunityTitle and deadline are required.')
    .max(250),
  deadline: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'deadline must use YYYY-MM-DD format.'),
  sourceUrl: z.string().trim().max(500).optional().default(''),
  reminderNote: z.string().trim().max(1000).optional().default(''),
  webhookUrl: z
    .string()
    .trim()
    .refine((val) => !val || /^https?:\/\/.+/i.test(val), {
      message: 'webhookUrl must start with http:// or https://.',
    })
    .optional()
    .default(''),
});

export const interviewStartBodySchema = z.object({
  profile: profileObjectSchema,
});

export const interviewEvaluateBodySchema = z.object({
  profile: profileObjectSchema.optional().default({}),
  qaList: z
    .array(
      z.object({
        id: z.string().optional(),
        question: z.string().trim().min(1, 'Each item in qaList must include a question.'),
        answer: z.string().optional().default(''),
      })
    )
    .min(1, 'qaList must be a non-empty array of answers.'),
});

/**
 * Validates data against a Zod schema and throws a standardized AppError on failure.
 * @template T
 * @param {import('zod').ZodSchema<T>} schema Zod schema
 * @param {unknown} data Input value to validate
 * @returns {T} Parsed and typed value
 */
export function parseWithZod(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw new AppError(
      firstIssue?.message || 'Invalid request payload.',
      400,
      'VALIDATION_ERROR',
      result.error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      }))
    );
  }
  return result.data;
}

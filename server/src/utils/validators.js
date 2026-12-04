import { MAX_CHAT_MESSAGE_CHARS, MAX_PROFILE_ID_LENGTH } from '../config/constants.js';

/**
 * Validates that a profile ID is safe for storage lookups and free of path traversal characters.
 * @param {unknown} id Candidate profile identifier
 * @returns {{valid: boolean, value?: string, error?: string}} Validation outcome
 */
export function validateProfileId(id) {
  if (typeof id !== 'string') {
    return { valid: false, error: 'Profile id must be a string.' };
  }
  const trimmed = id.trim();
  if (!trimmed || trimmed.length > MAX_PROFILE_ID_LENGTH || !/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return {
      valid: false,
      error: `Profile id must be 1–${MAX_PROFILE_ID_LENGTH} alphanumeric, hyphen, or underscore characters.`,
    };
  }
  return { valid: true, value: trimmed };
}

/**
 * Validates incoming AI Career Agent chat stream payloads.
 * @param {object} [body={}] Request payload
 * @returns {{valid: boolean, message?: string, error?: string}} Validation outcome
 */
export function validateChatRequest(body = {}) {
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!message) {
    return { valid: false, error: 'Please type a message.' };
  }
  if (message.length > MAX_CHAT_MESSAGE_CHARS) {
    return {
      valid: false,
      error: `Message must be ${MAX_CHAT_MESSAGE_CHARS} characters or fewer.`,
    };
  }
  if (body?.history !== undefined && !Array.isArray(body.history)) {
    return { valid: false, error: 'history must be an array.' };
  }
  return { valid: true, message };
}

/**
 * Validates webhook notification payloads sent to POST /api/notify.
 * @param {object} [body={}] Request payload
 * @returns {{valid: boolean, value?: object, error?: string}} Validation outcome
 */
export function validateNotifyPayload(body = {}) {
  const opportunityTitle =
    typeof body?.opportunityTitle === 'string' ? body.opportunityTitle.trim() : '';
  const deadline = typeof body?.deadline === 'string' ? body.deadline.trim() : '';
  const webhookUrl = typeof body?.webhookUrl === 'string' ? body.webhookUrl.trim() : '';

  if (!opportunityTitle || !deadline) {
    return { valid: false, error: 'opportunityTitle and deadline are required.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    return { valid: false, error: 'deadline must use YYYY-MM-DD format.' };
  }
  if (webhookUrl && !/^https?:\/\/.+/i.test(webhookUrl)) {
    return { valid: false, error: 'webhookUrl must start with http:// or https://.' };
  }
  return {
    valid: true,
    value: {
      studentName:
        typeof body?.studentName === 'string' && body.studentName.trim()
          ? body.studentName.trim()
          : 'Student',
      channel:
        typeof body?.channel === 'string' && body.channel.trim()
          ? body.channel.trim()
          : 'n8n-whatsapp',
      opportunityId: typeof body?.opportunityId === 'string' ? body.opportunityId.trim() : '',
      opportunityTitle,
      deadline,
      sourceUrl: typeof body?.sourceUrl === 'string' ? body.sourceUrl.trim() : '',
      reminderNote: typeof body?.reminderNote === 'string' ? body.reminderNote.trim() : '',
      webhookUrl,
    },
  };
}

/**
 * Validates generic specialist agent request bodies containing a student profile object.
 * @param {unknown} body Raw Express req.body
 * @param {object} [options={}] Optional field requirements
 * @param {boolean} [options.requireQaHistory=false] Require non-empty qaHistory array
 * @param {boolean} [options.requireSkillName=false] Require non-empty skillName string
 * @returns {{valid: boolean, profile?: object, error?: string}} Validation outcome
 */
export function validateAgentBody(
  body,
  { requireQaHistory = false, requireSkillName = false } = {}
) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }
  const { profile, qaHistory, skillName } = body;
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
    return { valid: false, error: 'profile object is required.' };
  }
  if (qaHistory !== undefined && !Array.isArray(qaHistory)) {
    return { valid: false, error: 'qaHistory must be an array.' };
  }
  if (requireQaHistory && (!Array.isArray(qaHistory) || qaHistory.length === 0)) {
    return { valid: false, error: 'qaHistory must be a non-empty array.' };
  }
  if (requireSkillName && (typeof skillName !== 'string' || !skillName.trim())) {
    return { valid: false, error: 'skillName must be a non-empty string.' };
  }
  return { valid: true, profile };
}

/**
 * Validates mock interview evaluation requests containing a non-empty qaList array.
 * @param {object} [body={}] Request payload
 * @returns {{valid: boolean, qaList?: Array<object>, error?: string}} Validation outcome
 */
export function validateInterviewEvalRequest(body = {}) {
  const qaList = body?.qaList;
  if (!Array.isArray(qaList) || qaList.length === 0) {
    return { valid: false, error: 'qaList must be a non-empty array of answers.' };
  }
  const invalidItem = qaList.find(
    (item) => !item || typeof item.question !== 'string' || !item.question.trim()
  );
  if (invalidItem) {
    return { valid: false, error: 'Each item in qaList must include a question.' };
  }
  return { valid: true, qaList };
}

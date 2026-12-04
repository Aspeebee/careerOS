import express from 'express';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validateNotifyPayload } from '../utils/careerLogic.js';

const router = express.Router();

router.get('/', (_req, res) => {
  res.json({
    endpoint: 'POST /api/notify',
    purpose:
      'Receives reminder payloads from CareerOS or triggers an n8n webhook for WhatsApp/Email deadline alerts.',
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

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const check = validateNotifyPayload(req.body);
    if (!check.valid) {
      throw new AppError(check.error, 400, 'VALIDATION_ERROR');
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
  })
);

export default router;

import express from 'express';
import { AppError } from '../middleware/errorHandler.js';
import { getStoredProfile, saveStoredProfile } from '../storage/profileStore.js';
import { validateProfileId } from '../utils/careerLogic.js';

const router = express.Router();

router.get('/:id', (req, res) => {
  const idCheck = validateProfileId(req.params.id);
  if (!idCheck.valid) {
    throw new AppError(idCheck.error, 400, 'INVALID_PROFILE_ID');
  }
  const profile = getStoredProfile(idCheck.value);
  res.json({ profile });
});

router.put('/:id', (req, res) => {
  const idCheck = validateProfileId(req.params.id);
  if (!idCheck.valid) {
    throw new AppError(idCheck.error, 400, 'INVALID_PROFILE_ID');
  }
  const saved = saveStoredProfile(idCheck.value, req.body?.profile || {});
  res.json({ ok: true, profile: saved });
});

export default router;

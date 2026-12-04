import express from 'express';
import { getStoredProfile, saveStoredProfile } from '../storage/profileStore.js';
import { parseWithZod, profileIdSchema, profileUpdateBodySchema } from '../utils/schemas.js';

const router = express.Router();

router.get('/:id', (req, res) => {
  const id = parseWithZod(profileIdSchema, req.params.id);
  const profile = getStoredProfile(id);
  res.json({ profile });
});

router.put('/:id', (req, res) => {
  const id = parseWithZod(profileIdSchema, req.params.id);
  const { profile } = parseWithZod(profileUpdateBodySchema, req.body);
  const saved = saveStoredProfile(id, profile);
  res.json({ ok: true, profile: saved });
});

export default router;

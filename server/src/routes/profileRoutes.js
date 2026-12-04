import express from 'express';
import { PROFILE_TOKEN_HEADER } from '../config/constants.js';
import {
  deleteStoredProfile,
  getStoredProfile,
  saveStoredProfile,
} from '../storage/profileStore.js';
import { parseWithZod, profileIdSchema, profileUpdateBodySchema } from '../utils/schemas.js';

const router = express.Router();

router.get('/:id', (req, res) => {
  const id = parseWithZod(profileIdSchema, req.params.id);
  const token = req.get(PROFILE_TOKEN_HEADER);
  const profile = getStoredProfile(id, token);
  res.json({ profile });
});

router.put('/:id', (req, res) => {
  const id = parseWithZod(profileIdSchema, req.params.id);
  const { profile } = parseWithZod(profileUpdateBodySchema, req.body);
  const token = req.get(PROFILE_TOKEN_HEADER);
  const result = saveStoredProfile(id, profile, token);
  res.json({
    ok: true,
    profile: result.profile,
    ...(result.editToken ? { editToken: result.editToken } : {}),
  });
});

router.delete('/:id', (req, res) => {
  const id = parseWithZod(profileIdSchema, req.params.id);
  const token = req.get(PROFILE_TOKEN_HEADER);
  const deleted = deleteStoredProfile(id, token);
  res.json({ ok: true, deleted });
});

export default router;

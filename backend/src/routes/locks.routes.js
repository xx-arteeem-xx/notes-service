const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const requireCsrf = require('../middleware/csrf');
const lockService = require('../services/lockService');

const router = express.Router();

async function getUserNote(req, res) {
  const note = await db('notes').where({ id: req.params.id }).whereNull('deleted_at').first();
  if (!note) {
    res.status(404).json({ error: 'Note not found' });
    return null;
  }
  return note;
}

router.get('/:id/lock', requireAuth, async (req, res, next) => {
  try {
    const note = await getUserNote(req, res);
    if (!note) return;
    const lock = await lockService.getActiveLock(note.id);
    if (!lock) {
      return res.json({ locked: false });
    }
    const lockedByUser = await db('users').select('username').where({ id: lock.locked_by }).first();
    res.json({ locked: true, lockedBy: lock.locked_by, lockedByUsername: lockedByUser?.username, expiresAt: lock.expires_at });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/lock', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const note = await getUserNote(req, res);
    if (!note) return;
    const result = await lockService.acquireLock(note.id, req.user.id);
    if (!result.ok) {
      const lockedByUser = await db('users').select('username').where({ id: result.lock.locked_by }).first();
      return res.status(409).json({
        error: 'Note is locked by another user',
        lockedBy: result.lock.locked_by,
        lockedByUsername: lockedByUser?.username,
      });
    }
    res.json({ locked: true, expiresAt: result.lock.expires_at });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/lock/heartbeat', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const note = await getUserNote(req, res);
    if (!note) return;
    const result = await lockService.renewLock(note.id, req.user.id);
    if (!result.ok) {
      return res.status(409).json({ error: 'Lock is no longer held by you' });
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

router.delete('/:id/lock', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const note = await getUserNote(req, res);
    if (!note) return;
    await lockService.releaseLock(note.id, req.user.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

router.post('/:id/lock/release-beacon', requireAuth, async (req, res, next) => {
  try {
    const note = await getUserNote(req, res);
    if (!note) return;
    await lockService.releaseLock(note.id, req.user.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;

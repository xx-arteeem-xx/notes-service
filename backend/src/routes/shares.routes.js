const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const requireCsrf = require('../middleware/csrf');

const router = express.Router();

async function getOwnedNoteOr404(req, res) {
  const note = await db('notes').where({ id: req.params.id, owner_id: req.user.id }).whereNull('deleted_at').first();
  if (!note) {
    res.status(404).json({ error: 'Note not found' });
    return null;
  }
  return note;
}

router.get('/:id/shares', requireAuth, async (req, res, next) => {
  try {
    const note = await getOwnedNoteOr404(req, res);
    if (!note) return;
    const shares = await db('note_shares')
      .join('users', 'note_shares.user_id', 'users.id')
      .where('note_shares.note_id', note.id)
      .select('users.id as user_id', 'users.username', 'note_shares.role');
    res.json(shares);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/shares', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const note = await getOwnedNoteOr404(req, res);
    if (!note) return;
    const { username, role } = req.body;
    if (!username) {
      return res.status(400).json({ error: 'username is required' });
    }
    const targetUser = await db('users').where({ username }).first();
    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (targetUser.id === note.owner_id) {
      return res.status(400).json({ error: 'Cannot share a note with its owner' });
    }
    const shareRole = role === 'viewer' ? 'viewer' : 'editor';
    const existing = await db('note_shares').where({ note_id: note.id, user_id: targetUser.id }).first();
    if (existing) {
      return res.status(409).json({ error: 'User already has access to this note' });
    }
    await db('note_shares').insert({ note_id: note.id, user_id: targetUser.id, role: shareRole });
    res.status(201).json({ user_id: targetUser.id, username: targetUser.username, role: shareRole });
  } catch (err) {
    next(err);
  }
});

router.put('/:id/shares/:userId', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const note = await getOwnedNoteOr404(req, res);
    if (!note) return;
    const { role } = req.body;
    if (!['editor', 'viewer'].includes(role)) {
      return res.status(400).json({ error: 'role must be "editor" or "viewer"' });
    }
    const updated = await db('note_shares')
      .where({ note_id: note.id, user_id: req.params.userId })
      .update({ role });
    if (!updated) {
      return res.status(404).json({ error: 'Share not found' });
    }
    res.json({ user_id: Number(req.params.userId), role });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id/shares/:userId', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const note = await getOwnedNoteOr404(req, res);
    if (!note) return;
    const deleted = await db('note_shares')
      .where({ note_id: note.id, user_id: req.params.userId })
      .del();
    if (!deleted) {
      return res.status(404).json({ error: 'Share not found' });
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;

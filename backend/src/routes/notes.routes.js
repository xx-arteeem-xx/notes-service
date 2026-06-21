const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const requireCsrf = require('../middleware/csrf');
const noteService = require('../services/noteService');
const { resolveNotePermission } = require('../services/notePermissions');
const { generatePublicToken } = require('../utils/tokens');
const lockService = require('../services/lockService');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { folder_id, tag_id, search } = req.query;
    const notes = await noteService.listOwnNotes(req.user.id, {
      folderId: folder_id === undefined ? undefined : folder_id === 'null' ? null : Number(folder_id),
      tagId: tag_id ? Number(tag_id) : undefined,
      search,
    });
    res.json(notes);
  } catch (err) {
    next(err);
  }
});

router.get('/shared-with-me', requireAuth, async (req, res, next) => {
  try {
    const { owner_id, search } = req.query;
    let query = db('notes')
      .join('note_shares', 'notes.id', 'note_shares.note_id')
      .join('users', 'notes.owner_id', 'users.id')
      .where('note_shares.user_id', req.user.id)
      .whereNull('notes.deleted_at')
      .select(
        'notes.id',
        'notes.title',
        'notes.owner_id',
        'notes.updated_at',
        'users.username as owner_username',
        'note_shares.role',
      );
    if (owner_id) {
      query = query.where('notes.owner_id', Number(owner_id));
    }
    if (search) {
      query = query.where('notes.title', 'ilike', `%${search}%`);
    }
    const notes = await query.orderBy('notes.updated_at', 'desc');
    res.json(notes);
  } catch (err) {
    next(err);
  }
});

router.get('/trash', requireAuth, async (req, res, next) => {
  try {
    const notes = await db('notes')
      .where({ owner_id: req.user.id })
      .whereNotNull('deleted_at')
      .orderBy('deleted_at', 'desc');
    res.json(notes);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const { title, folder_id, visibility } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'title is required' });
    }
    const note = await noteService.createNote({
      ownerId: req.user.id,
      title,
      folderId: folder_id,
      visibility,
    });
    res.status(201).json(note);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const note = await noteService.getOwnedNote(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    const permissions = await resolveNotePermission(req.user, note);
    if (!permissions.canView) {
      return res.status(404).json({ error: 'Note not found' });
    }
    const tags = await noteService.getNoteTags(note.id);
    let shares;
    if (permissions.isOwner) {
      shares = await db('note_shares')
        .join('users', 'note_shares.user_id', 'users.id')
        .where('note_shares.note_id', note.id)
        .select('users.id as user_id', 'users.username', 'note_shares.role');
    }
    res.json({ ...note, tags, permissions, shares });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const note = await noteService.getOwnedNote(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    const permissions = await resolveNotePermission(req.user, note);
    if (!permissions.canEdit) {
      return res.status(403).json({ error: 'You do not have edit access to this note' });
    }
    if (await lockService.isLockedByOther(note.id, req.user.id)) {
      return res.status(409).json({ error: 'Note is locked by another user' });
    }

    const { title, content_markdown, folder_id, tag_ids } = req.body;
    const updated = await noteService.updateNote(note.id, {
      ...(title !== undefined ? { title } : {}),
      ...(content_markdown !== undefined ? { content_markdown } : {}),
      ...(folder_id !== undefined ? { folder_id } : {}),
    });
    if (tag_ids !== undefined) {
      await noteService.setNoteTags(note.id, tag_ids);
    }
    const tags = await noteService.getNoteTags(note.id);
    res.json({ ...updated, tags });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const note = await db('notes').where({ id: req.params.id, owner_id: req.user.id }).whereNull('deleted_at').first();
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    await db('notes').where({ id: note.id }).update({ deleted_at: db.fn.now() });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

router.post('/:id/restore', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const note = await db('notes')
      .where({ id: req.params.id, owner_id: req.user.id })
      .whereNotNull('deleted_at')
      .first();
    if (!note) {
      return res.status(404).json({ error: 'Note not found in trash' });
    }
    const [restored] = await db('notes').where({ id: note.id }).update({ deleted_at: null }).returning('*');
    res.json(restored);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id/permanent', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const deleted = await db('notes')
      .where({ id: req.params.id, owner_id: req.user.id })
      .whereNotNull('deleted_at')
      .del();
    if (!deleted) {
      return res.status(404).json({ error: 'Note not found in trash' });
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

router.put('/:id/visibility', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const note = await db('notes').where({ id: req.params.id, owner_id: req.user.id }).whereNull('deleted_at').first();
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    const { visibility } = req.body;
    if (!['open', 'closed'].includes(visibility)) {
      return res.status(400).json({ error: 'visibility must be "open" or "closed"' });
    }

    const updateFields = { visibility };
    if (visibility === 'open' && !note.public_token) {
      updateFields.public_token = generatePublicToken();
    }
    if (visibility === 'closed') {
      updateFields.public_token = null;
    }

    const [updated] = await db('notes').where({ id: note.id }).update(updateFields).returning('*');
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/regenerate-link', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const note = await db('notes').where({ id: req.params.id, owner_id: req.user.id }).whereNull('deleted_at').first();
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    if (note.visibility !== 'open') {
      return res.status(400).json({ error: 'Note must be open to regenerate its public link' });
    }
    const [updated] = await db('notes')
      .where({ id: note.id })
      .update({ public_token: generatePublicToken() })
      .returning('*');
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

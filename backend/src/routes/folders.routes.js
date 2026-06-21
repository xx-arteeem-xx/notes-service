const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const requireCsrf = require('../middleware/csrf');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const folders = await db('folders').where({ owner_id: req.user.id }).orderBy('name');
    res.json(folders);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const { name, parent_id } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }
    const [folder] = await db('folders')
      .insert({ owner_id: req.user.id, name, parent_id: parent_id || null })
      .returning('*');
    res.status(201).json(folder);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const folder = await db('folders').where({ id: req.params.id, owner_id: req.user.id }).first();
    if (!folder) {
      return res.status(404).json({ error: 'Folder not found' });
    }
    const { name, parent_id } = req.body;
    const [updated] = await db('folders')
      .where({ id: folder.id })
      .update({
        ...(name !== undefined ? { name } : {}),
        ...(parent_id !== undefined ? { parent_id } : {}),
      })
      .returning('*');
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const deleted = await db('folders').where({ id: req.params.id, owner_id: req.user.id }).del();
    if (!deleted) {
      return res.status(404).json({ error: 'Folder not found' });
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;

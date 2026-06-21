const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const requireCsrf = require('../middleware/csrf');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const tags = await db('tags').where({ owner_id: req.user.id }).orderBy('name');
    res.json(tags);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }
    const existing = await db('tags').where({ owner_id: req.user.id, name }).first();
    if (existing) {
      return res.status(409).json({ error: 'Tag already exists' });
    }
    const [tag] = await db('tags').insert({ owner_id: req.user.id, name }).returning('*');
    res.status(201).json(tag);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const deleted = await db('tags').where({ id: req.params.id, owner_id: req.user.id }).del();
    if (!deleted) {
      return res.status(404).json({ error: 'Tag not found' });
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;

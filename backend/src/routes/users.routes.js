const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/search', requireAuth, async (req, res, next) => {
  try {
    const prefix = (req.query.username || '').trim();
    if (!prefix) {
      return res.json([]);
    }
    const users = await db('users')
      .select('id', 'username')
      .where('username', 'ilike', `${prefix}%`)
      .whereNot('id', req.user.id)
      .orderBy('username')
      .limit(10);
    res.json(users);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

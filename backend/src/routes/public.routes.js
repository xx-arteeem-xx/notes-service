const express = require('express');
const db = require('../db');
const { renderMarkdown } = require('../services/markdownService');

const router = express.Router();

router.get('/:token', async (req, res, next) => {
  try {
    const note = await db('notes')
      .where({ public_token: req.params.token, visibility: 'open' })
      .whereNull('deleted_at')
      .first();
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    res.json({ title: note.title, content_html: renderMarkdown(note.content_markdown) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

const express = require('express');
const db = require('../db');
const authService = require('../services/authService');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'username, email and password are required' });
    }

    const usernameTaken = await db('users').where({ username }).first();
    if (usernameTaken) {
      return res.status(409).json({ error: 'Username already taken' });
    }
    const emailTaken = await db('users').where({ email }).first();
    if (emailTaken) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const user = await authService.register({ username, email, password });
    authService.issueAuthCookies(res, user);
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }
    const user = await authService.login({ email, password });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    authService.issueAuthCookies(res, user);
    res.json(user);
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  authService.clearAuthCookies(res);
  res.status(204).end();
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await authService.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

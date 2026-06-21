const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
const config = require('../config');
const { generateCsrfToken } = require('../utils/tokens');

const BCRYPT_ROUNDS = 10;
const JWT_EXPIRES_IN = '7d';
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

async function register({ username, email, password }) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const [user] = await db('users')
    .insert({ username, email, password_hash: passwordHash })
    .returning(['id', 'username', 'email']);
  return user;
}

async function login({ email, password }) {
  const user = await db('users').where({ email }).first();
  if (!user) {
    return null;
  }
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return null;
  }
  return { id: user.id, username: user.username, email: user.email };
}

function issueAuthCookies(res, user) {
  const token = jwt.sign({ userId: user.id }, config.jwtSecret, { expiresIn: JWT_EXPIRES_IN });
  const csrfToken = generateCsrfToken();

  res.cookie('token', token, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE_MS,
  });
  res.cookie('csrf_token', csrfToken, {
    httpOnly: false,
    secure: config.cookieSecure,
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE_MS,
  });
}

function clearAuthCookies(res) {
  res.clearCookie('token');
  res.clearCookie('csrf_token');
}

async function findById(userId) {
  return db('users').select('id', 'username', 'email').where({ id: userId }).first();
}

module.exports = { register, login, issueAuthCookies, clearAuthCookies, findById };

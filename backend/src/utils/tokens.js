const crypto = require('crypto');

function generatePublicToken() {
  return crypto.randomBytes(24).toString('base64url');
}

function generateCsrfToken() {
  return crypto.randomBytes(24).toString('base64url');
}

module.exports = { generatePublicToken, generateCsrfToken };

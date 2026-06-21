require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  nodeEnv: process.env.NODE_ENV || 'development',
  uploadsDir: process.env.UPLOADS_DIR || '/data/uploads',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
};

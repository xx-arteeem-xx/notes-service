const express = require('express');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth.routes');
const usersRoutes = require('./routes/users.routes');
const foldersRoutes = require('./routes/folders.routes');
const tagsRoutes = require('./routes/tags.routes');
const notesRoutes = require('./routes/notes.routes');
const sharesRoutes = require('./routes/shares.routes');
const locksRoutes = require('./routes/locks.routes');
const publicRoutes = require('./routes/public.routes');
const uploadsRoutes = require('./routes/uploads.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/folders', foldersRoutes);
app.use('/api/tags', tagsRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/notes', sharesRoutes);
app.use('/api/notes', locksRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/uploads', uploadsRoutes);

app.use(errorHandler);

module.exports = app;

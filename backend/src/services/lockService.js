const db = require('../db');

const LOCK_TTL_MS = 45 * 1000;

async function getActiveLock(noteId) {
  const lock = await db('note_locks').where({ note_id: noteId }).first();
  if (!lock) {
    return null;
  }
  if (new Date(lock.expires_at).getTime() < Date.now()) {
    return null;
  }
  return lock;
}

async function acquireLock(noteId, userId) {
  const existing = await getActiveLock(noteId);
  if (existing && existing.locked_by !== userId) {
    return { ok: false, lock: existing };
  }
  const expiresAt = new Date(Date.now() + LOCK_TTL_MS);
  await db('note_locks')
    .insert({ note_id: noteId, locked_by: userId, expires_at: expiresAt })
    .onConflict('note_id')
    .merge({ locked_by: userId, expires_at: expiresAt });
  return { ok: true, lock: { note_id: noteId, locked_by: userId, expires_at: expiresAt } };
}

async function renewLock(noteId, userId) {
  const existing = await getActiveLock(noteId);
  if (!existing || existing.locked_by !== userId) {
    return { ok: false };
  }
  const expiresAt = new Date(Date.now() + LOCK_TTL_MS);
  await db('note_locks').where({ note_id: noteId }).update({ expires_at: expiresAt });
  return { ok: true };
}

async function releaseLock(noteId, userId) {
  const existing = await getActiveLock(noteId);
  if (!existing || existing.locked_by !== userId) {
    return { ok: false };
  }
  await db('note_locks').where({ note_id: noteId }).del();
  return { ok: true };
}

async function isLockedByOther(noteId, userId) {
  const existing = await getActiveLock(noteId);
  return !!existing && existing.locked_by !== userId;
}

module.exports = { getActiveLock, acquireLock, renewLock, releaseLock, isLockedByOther };

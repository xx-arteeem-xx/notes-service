const db = require('../db');

const NONE = { canView: false, canEdit: false, canManage: false, isOwner: false };

async function resolveNotePermission(user, note) {
  if (!note || note.deleted_at) {
    return NONE;
  }
  if (user && note.owner_id === user.id) {
    return { canView: true, canEdit: true, canManage: true, isOwner: true };
  }
  if (user) {
    const share = await db('note_shares').where({ note_id: note.id, user_id: user.id }).first();
    if (share) {
      return {
        canView: true,
        canEdit: share.role === 'editor',
        canManage: false,
        isOwner: false,
      };
    }
  }
  return NONE;
}

module.exports = { resolveNotePermission };

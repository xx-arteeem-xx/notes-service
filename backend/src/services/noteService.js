const db = require('../db');

async function getOwnedNote(noteId) {
  return db('notes').where({ id: noteId }).first();
}

async function listOwnNotes(ownerId, { folderId, tagId, search } = {}) {
  let query = db('notes').where({ owner_id: ownerId }).whereNull('deleted_at');
  if (folderId !== undefined) {
    query = folderId === null ? query.whereNull('folder_id') : query.where({ folder_id: folderId });
  }
  if (search) {
    query = query.where('title', 'ilike', `%${search}%`);
  }
  if (tagId) {
    query = query.whereIn('id', db('note_tags').select('note_id').where({ tag_id: tagId }));
  }
  return query.orderBy('updated_at', 'desc');
}

async function getNoteTags(noteId) {
  return db('tags').join('note_tags', 'tags.id', 'note_tags.tag_id').where('note_tags.note_id', noteId).select('tags.id', 'tags.name');
}

async function setNoteTags(noteId, tagIds) {
  await db('note_tags').where({ note_id: noteId }).del();
  if (tagIds && tagIds.length > 0) {
    await db('note_tags').insert(tagIds.map((tagId) => ({ note_id: noteId, tag_id: tagId })));
  }
}

async function createNote({ ownerId, title, folderId, visibility }) {
  const [note] = await db('notes')
    .insert({
      owner_id: ownerId,
      title,
      folder_id: folderId || null,
      visibility: visibility === 'open' ? 'open' : 'closed',
    })
    .returning('*');
  return note;
}

async function updateNote(noteId, fields) {
  const [note] = await db('notes')
    .where({ id: noteId })
    .update({ ...fields, updated_at: db.fn.now() })
    .returning('*');
  return note;
}

module.exports = { getOwnedNote, listOwnNotes, getNoteTags, setNoteTags, createNote, updateNote };

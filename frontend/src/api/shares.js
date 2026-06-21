import client from './client';

export default {
  list: (noteId) => client.get(`/api/notes/${noteId}/shares`),
  add: (noteId, payload) => client.post(`/api/notes/${noteId}/shares`, payload),
  updateRole: (noteId, userId, role) => client.put(`/api/notes/${noteId}/shares/${userId}`, { role }),
  remove: (noteId, userId) => client.delete(`/api/notes/${noteId}/shares/${userId}`),
};

import client from './client';

export default {
  status: (noteId) => client.get(`/api/notes/${noteId}/lock`),
  acquire: (noteId) => client.post(`/api/notes/${noteId}/lock`),
  heartbeat: (noteId) => client.post(`/api/notes/${noteId}/lock/heartbeat`),
  release: (noteId) => client.delete(`/api/notes/${noteId}/lock`),
};

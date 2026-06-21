import client from './client';

export default {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return client.get(`/api/notes${query ? `?${query}` : ''}`);
  },
  get: (id) => client.get(`/api/notes/${id}`),
  create: (payload) => client.post('/api/notes', payload),
  update: (id, payload) => client.put(`/api/notes/${id}`, payload),
  remove: (id) => client.delete(`/api/notes/${id}`),
  sharedWithMe: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return client.get(`/api/notes/shared-with-me${query ? `?${query}` : ''}`);
  },
  setVisibility: (id, visibility) => client.put(`/api/notes/${id}/visibility`, { visibility }),
  regenerateLink: (id) => client.post(`/api/notes/${id}/regenerate-link`),
  trash: () => client.get('/api/notes/trash'),
  restore: (id) => client.post(`/api/notes/${id}/restore`),
  removePermanent: (id) => client.delete(`/api/notes/${id}/permanent`),
};

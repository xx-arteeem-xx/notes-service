import client from './client';

export default {
  list: () => client.get('/api/folders'),
  create: (payload) => client.post('/api/folders', payload),
  update: (id, payload) => client.put(`/api/folders/${id}`, payload),
  remove: (id) => client.delete(`/api/folders/${id}`),
};

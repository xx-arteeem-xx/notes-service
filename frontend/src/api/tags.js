import client from './client';

export default {
  list: () => client.get('/api/tags'),
  create: (payload) => client.post('/api/tags', payload),
  remove: (id) => client.delete(`/api/tags/${id}`),
};

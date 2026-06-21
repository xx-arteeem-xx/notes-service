import client from './client';

export default {
  register: (payload) => client.post('/api/auth/register', payload),
  login: (payload) => client.post('/api/auth/login', payload),
  logout: () => client.post('/api/auth/logout'),
  me: () => client.get('/api/auth/me'),
};

import client from './client';

export default {
  get: (token) => client.get(`/api/public/${token}`),
};

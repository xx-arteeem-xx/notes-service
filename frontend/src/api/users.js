import client from './client';

export default {
  search: (username) => client.get(`/api/users/search?username=${encodeURIComponent(username)}`),
};

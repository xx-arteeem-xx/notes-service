import { defineStore } from 'pinia';
import authApi from '../api/auth';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    initialized: false,
  }),
  getters: {
    isAuthenticated: (state) => !!state.user,
  },
  actions: {
    async fetchCurrentUser() {
      try {
        this.user = await authApi.me();
      } catch (err) {
        this.user = null;
      } finally {
        this.initialized = true;
      }
    },
    async login(payload) {
      this.user = await authApi.login(payload);
    },
    async register(payload) {
      this.user = await authApi.register(payload);
    },
    async logout() {
      await authApi.logout();
      this.user = null;
    },
  },
});

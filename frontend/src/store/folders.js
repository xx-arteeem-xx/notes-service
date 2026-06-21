import { defineStore } from 'pinia';
import foldersApi from '../api/folders';

export const useFoldersStore = defineStore('folders', {
  state: () => ({
    folders: [],
  }),
  actions: {
    async fetchFolders() {
      this.folders = await foldersApi.list();
    },
    async createFolder(payload) {
      const folder = await foldersApi.create(payload);
      this.folders.push(folder);
      return folder;
    },
  },
});

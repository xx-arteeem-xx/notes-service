import { defineStore } from 'pinia';
import tagsApi from '../api/tags';

export const useTagsStore = defineStore('tags', {
  state: () => ({
    tags: [],
  }),
  actions: {
    async fetchTags() {
      this.tags = await tagsApi.list();
    },
    async createTag(payload) {
      const tag = await tagsApi.create(payload);
      this.tags.push(tag);
      return tag;
    },
  },
});

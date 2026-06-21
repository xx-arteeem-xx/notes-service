import { defineStore } from 'pinia';
import notesApi from '../api/notes';

export const useNotesStore = defineStore('notes', {
  state: () => ({
    notes: [],
    sharedWithMe: [],
  }),
  actions: {
    async fetchNotes(params) {
      this.notes = await notesApi.list(params);
    },
    async fetchSharedWithMe(params) {
      this.sharedWithMe = await notesApi.sharedWithMe(params);
    },
    async createNote(payload) {
      const note = await notesApi.create(payload);
      this.notes.unshift(note);
      return note;
    },
    async deleteNote(id) {
      await notesApi.remove(id);
      this.notes = this.notes.filter((note) => note.id !== id);
    },
  },
});

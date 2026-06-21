import { defineStore } from 'pinia';

export const useUiStore = defineStore('ui', {
  state: () => ({
    commandPaletteOpen: false,
  }),
  actions: {
    openCommandPalette() {
      this.commandPaletteOpen = true;
    },
    closeCommandPalette() {
      this.commandPaletteOpen = false;
    },
    toggleCommandPalette() {
      this.commandPaletteOpen = !this.commandPaletteOpen;
    },
  },
});

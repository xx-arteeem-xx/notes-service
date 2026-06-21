<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { useUiStore } from '../../store/ui';
import { useNotesStore } from '../../store/notes';

const ui = useUiStore();
const notesStore = useNotesStore();
const router = useRouter();

const query = ref('');
const inputRef = ref(null);

const commands = [
  { id: 'new-note', label: 'new note', run: () => router.push('/') },
  { id: 'trash', label: 'go to trash', run: () => router.push('/trash') },
];

const filteredCommands = computed(() =>
  commands.filter((cmd) => cmd.label.toLowerCase().includes(query.value.toLowerCase())),
);

const filteredNotes = computed(() =>
  notesStore.notes.filter((note) => note.title.toLowerCase().includes(query.value.toLowerCase())),
);

watch(
  () => ui.commandPaletteOpen,
  async (open) => {
    if (open) {
      query.value = '';
      await nextTick();
      inputRef.value?.focus();
    }
  },
);

function goToNote(note) {
  ui.closeCommandPalette();
  router.push(`/notes/${note.id}`);
}

function runCommand(cmd) {
  ui.closeCommandPalette();
  cmd.run();
}
</script>

<template>
  <div v-if="ui.commandPaletteOpen" class="command-palette-overlay" @click.self="ui.closeCommandPalette()">
    <div class="command-palette">
      <input
        ref="inputRef"
        v-model="query"
        type="text"
        placeholder="$ type a command or note title..."
        @keydown.esc="ui.closeCommandPalette()"
      />
      <ul>
        <li v-for="cmd in filteredCommands" :key="cmd.id" @click="runCommand(cmd)">
          &gt; {{ cmd.label }}
        </li>
        <li v-for="note in filteredNotes" :key="note.id" @click="goToNote(note)">
          {{ note.title }}.md
        </li>
      </ul>
    </div>
  </div>
</template>

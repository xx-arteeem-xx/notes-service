<script setup>
import { computed } from 'vue';
import { useFoldersStore } from '../../store/folders';
import { useNotesStore } from '../../store/notes';

const props = defineProps({
  parentId: { type: [Number, null], default: null },
});

const foldersStore = useFoldersStore();
const notesStore = useNotesStore();

const childFolders = computed(() =>
  foldersStore.folders.filter((folder) => folder.parent_id === props.parentId),
);

const childNotes = computed(() =>
  notesStore.notes.filter((note) => (note.folder_id ?? null) === props.parentId),
);
</script>

<template>
  <ul class="note-tree">
    <li v-for="folder in childFolders" :key="`folder-${folder.id}`" class="note-tree-folder">
      <span class="folder-name">{{ folder.name }}/</span>
      <NoteTree :parent-id="folder.id" />
    </li>
    <li v-for="note in childNotes" :key="`note-${note.id}`" class="note-tree-note">
      <router-link :to="`/notes/${note.id}`">{{ note.title }}.md</router-link>
    </li>
  </ul>
</template>

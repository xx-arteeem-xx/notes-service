<script setup>
import { onMounted } from 'vue';
import { useNotesStore } from '../../store/notes';

const notesStore = useNotesStore();

onMounted(() => {
  notesStore.fetchSharedWithMe();
});
</script>

<template>
  <ul class="shared-with-me-list">
    <li v-for="note in notesStore.sharedWithMe" :key="note.id">
      <router-link :to="`/notes/${note.id}`">{{ note.title }}.md</router-link>
      <span class="shared-owner">@{{ note.owner_username }}</span>
      <span class="shared-role">[{{ note.role }}]</span>
    </li>
    <li v-if="notesStore.sharedWithMe.length === 0" class="shared-empty">empty</li>
  </ul>
</template>

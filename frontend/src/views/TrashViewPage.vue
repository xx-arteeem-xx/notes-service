<script setup>
import { onMounted, ref } from 'vue';
import notesApi from '../api/notes';

const trashedNotes = ref([]);
const loading = ref(true);

async function load() {
  loading.value = true;
  trashedNotes.value = await notesApi.trash();
  loading.value = false;
}

async function restore(note) {
  await notesApi.restore(note.id);
  trashedNotes.value = trashedNotes.value.filter((n) => n.id !== note.id);
}

async function removeForever(note) {
  const confirmed = window.confirm(`Удалить "${note.title}" навсегда? Это действие нельзя отменить.`);
  if (!confirmed) return;
  await notesApi.removePermanent(note.id);
  trashedNotes.value = trashedNotes.value.filter((n) => n.id !== note.id);
}

onMounted(load);
</script>

<template>
  <div class="trash-view">
    <h1>~/trash</h1>
    <p v-if="loading">$ loading...</p>
    <ul v-else class="trash-list">
      <li v-for="note in trashedNotes" :key="note.id">
        <span>{{ note.title }}.md</span>
        <button @click="restore(note)">restore</button>
        <button @click="removeForever(note)">delete forever</button>
      </li>
      <li v-if="trashedNotes.length === 0" class="shared-empty">trash is empty</li>
    </ul>
  </div>
</template>

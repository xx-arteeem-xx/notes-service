<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../store/auth';
import { useNotesStore } from '../../store/notes';
import { useFoldersStore } from '../../store/folders';
import NoteTree from '../notes/NoteTree.vue';
import SharedWithMeList from '../notes/SharedWithMeList.vue';

const auth = useAuthStore();
const notesStore = useNotesStore();
const foldersStore = useFoldersStore();
const router = useRouter();

const creating = ref(false);

onMounted(() => {
  notesStore.fetchNotes();
  foldersStore.fetchFolders();
});

async function createNote() {
  creating.value = true;
  try {
    const title = `untitled-${Date.now()}`;
    const note = await notesStore.createNote({ title, visibility: 'closed' });
    router.push(`/notes/${note.id}`);
  } finally {
    creating.value = false;
  }
}

async function logout() {
  await auth.logout();
  router.push('/login');
}
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <span class="prompt">{{ auth.user?.username }}@notes-service</span>
    </div>

    <button class="new-note-btn" :disabled="creating" @click="createNote">+ new note</button>

    <div class="sidebar-section">
      <h2>~/my-notes</h2>
      <NoteTree :parent-id="null" />
    </div>

    <div class="sidebar-section">
      <h2>~/shared-with-me</h2>
      <SharedWithMeList />
    </div>

    <nav class="sidebar-nav">
      <router-link to="/trash">~/trash</router-link>
    </nav>

    <button class="sidebar-logout" @click="logout">logout</button>
  </aside>
</template>

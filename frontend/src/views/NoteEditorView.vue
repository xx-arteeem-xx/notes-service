<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router';
import notesApi from '../api/notes';
import locksApi from '../api/locks';
import MarkdownEditor from '../components/editor/MarkdownEditor.vue';
import MarkdownPreview from '../components/editor/MarkdownPreview.vue';
import SplitView from '../components/editor/SplitView.vue';
import ShareDialog from '../components/notes/ShareDialog.vue';

const route = useRoute();
const router = useRouter();

const note = ref(null);
const shares = ref([]);
const title = ref('');
const content = ref('');
const loading = ref(true);
const notFound = ref(false);
const saving = ref(false);
const showShareDialog = ref(false);

const lockedByOther = ref(false);
const lockedByUsername = ref('');
let heartbeatTimer = null;

const showEditor = ref(true);
const showPreview = ref(true);

const baseline = ref({ title: '', content: '' });
const isDirty = computed(() => title.value !== baseline.value.title || content.value !== baseline.value.content);

const canEdit = computed(() => !!note.value?.permissions?.canEdit && !lockedByOther.value);
const isOwner = computed(() => !!note.value?.permissions?.isOwner);

function setBaseline() {
  baseline.value = { title: title.value, content: content.value };
}

async function loadNote() {
  loading.value = true;
  notFound.value = false;
  try {
    const data = await notesApi.get(route.params.id);
    note.value = data;
    shares.value = data.shares || [];
    title.value = data.title;
    content.value = data.content_markdown;
    setBaseline();

    if (data.permissions.canEdit) {
      showEditor.value = true;
      showPreview.value = true;
      await acquireLock();
    } else {
      showEditor.value = false;
      showPreview.value = true;
    }
  } catch (err) {
    notFound.value = true;
  } finally {
    loading.value = false;
  }
}

async function acquireLock() {
  try {
    await locksApi.acquire(note.value.id);
    lockedByOther.value = false;
    startHeartbeat();
  } catch (err) {
    if (err.status === 409) {
      lockedByOther.value = true;
      lockedByUsername.value = err.lockedByUsername || 'another user';
      showEditor.value = false;
    }
  }
}

function startHeartbeat() {
  heartbeatTimer = setInterval(() => {
    locksApi.heartbeat(note.value.id).catch(() => {});
  }, 15000);
}

function stopHeartbeat() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

async function releaseLock() {
  stopHeartbeat();
  if (note.value && canEdit.value) {
    try {
      await locksApi.release(note.value.id);
    } catch (err) {
      // best effort, lock will expire via TTL
    }
  }
}

async function save() {
  saving.value = true;
  try {
    const updated = await notesApi.update(note.value.id, {
      title: title.value,
      content_markdown: content.value,
    });
    note.value = { ...note.value, ...updated };
    setBaseline();
  } finally {
    saving.value = false;
  }
}

async function moveToTrash() {
  const confirmed = window.confirm(`Переместить "${title.value}" в корзину?`);
  if (!confirmed) return;
  await notesApi.remove(note.value.id);
  setBaseline();
  router.push('/');
}

function handleBeforeUnload(event) {
  if (isDirty.value) {
    event.preventDefault();
    event.returnValue = '';
  }
  if (note.value && canEdit.value) {
    navigator.sendBeacon(`/api/notes/${note.value.id}/lock/release-beacon`, '');
  }
}

onBeforeRouteLeave(() => {
  if (isDirty.value) {
    const confirmed = window.confirm('У вас есть несохранённые изменения. Уйти без сохранения?');
    if (!confirmed) {
      return false;
    }
  }
  return true;
});

onMounted(() => {
  loadNote();
  window.addEventListener('beforeunload', handleBeforeUnload);
});

watch(() => route.params.id, () => {
  releaseLock();
  loadNote();
});

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload);
  releaseLock();
});
</script>

<template>
  <div class="note-editor">
    <p v-if="loading">$ loading note...</p>
    <p v-else-if="notFound">$ 404: note not found</p>
    <template v-else>
      <div class="note-editor-header">
        <input v-model="title" :disabled="!canEdit" class="note-title-input" />
        <div class="note-editor-actions">
          <button v-if="canEdit" :disabled="!isDirty || saving" @click="save">save</button>
          <button v-if="isOwner" @click="showShareDialog = !showShareDialog">share</button>
          <button v-if="isOwner" @click="moveToTrash">delete</button>
        </div>
      </div>

      <p v-if="lockedByOther" class="lock-banner">
        $ note is locked by {{ lockedByUsername }} — read-only until they finish editing
      </p>

      <ShareDialog
        v-if="isOwner && showShareDialog"
        :note="note"
        :shares="shares"
        @update:note="(updated) => (note = { ...note, ...updated })"
        @update:shares="(updated) => (shares = updated)"
      />

      <SplitView
        v-model:show-editor="showEditor"
        v-model:show-preview="showPreview"
        :can-toggle-editor="canEdit || note.permissions.canView"
        :can-toggle-preview="true"
      >
        <template #editor>
          <MarkdownEditor v-model="content" :read-only="!canEdit" />
        </template>
        <template #preview>
          <MarkdownPreview :source="content" />
        </template>
      </SplitView>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import sharesApi from '../../api/shares';
import usersApi from '../../api/users';
import notesApi from '../../api/notes';

const props = defineProps({
  note: { type: Object, required: true },
  shares: { type: Array, default: () => [] },
});
const emit = defineEmits(['update:note', 'update:shares']);

const usernameQuery = ref('');
const searchResults = ref([]);
const errorMessage = ref('');

const publicUrl = computed(() =>
  props.note.public_token ? `${window.location.origin}/public/${props.note.public_token}` : null,
);

watch(usernameQuery, async (value) => {
  errorMessage.value = '';
  if (!value.trim()) {
    searchResults.value = [];
    return;
  }
  searchResults.value = await usersApi.search(value.trim());
});

async function addShare(username) {
  try {
    const share = await sharesApi.add(props.note.id, { username });
    emit('update:shares', [...props.shares, share]);
    usernameQuery.value = '';
    searchResults.value = [];
  } catch (err) {
    errorMessage.value = err.message;
  }
}

async function changeRole(userId, role) {
  await sharesApi.updateRole(props.note.id, userId, role);
  emit(
    'update:shares',
    props.shares.map((share) => (share.user_id === userId ? { ...share, role } : share)),
  );
}

async function removeShare(userId) {
  await sharesApi.remove(props.note.id, userId);
  emit('update:shares', props.shares.filter((share) => share.user_id !== userId));
}

async function toggleVisibility() {
  const next = props.note.visibility === 'open' ? 'closed' : 'open';
  const updated = await notesApi.setVisibility(props.note.id, next);
  emit('update:note', updated);
}

async function regenerateLink() {
  const updated = await notesApi.regenerateLink(props.note.id);
  emit('update:note', updated);
}
</script>

<template>
  <div class="share-dialog">
    <section class="share-visibility">
      <h3>visibility: {{ note.visibility }}</h3>
      <button @click="toggleVisibility">
        {{ note.visibility === 'open' ? 'make closed' : 'make open' }}
      </button>
      <div v-if="note.visibility === 'open'" class="public-link">
        <code>{{ publicUrl }}</code>
        <button @click="regenerateLink">regenerate link</button>
      </div>
    </section>

    <section class="share-users">
      <h3>shared with</h3>
      <ul>
        <li v-for="share in shares" :key="share.user_id">
          <span>{{ share.username }}</span>
          <select :value="share.role" @change="changeRole(share.user_id, $event.target.value)">
            <option value="editor">editor</option>
            <option value="viewer">viewer</option>
          </select>
          <button @click="removeShare(share.user_id)">remove</button>
        </li>
      </ul>

      <input v-model="usernameQuery" type="text" placeholder="search username..." />
      <p v-if="errorMessage" class="auth-error">{{ errorMessage }}</p>
      <ul class="search-results">
        <li v-for="user in searchResults" :key="user.id">
          {{ user.username }}
          <button @click="addShare(user.username)">add as editor</button>
        </li>
      </ul>
    </section>
  </div>
</template>

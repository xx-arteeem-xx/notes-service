<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import publicApi from '../api/public';

const route = useRoute();
const note = ref(null);
const notFound = ref(false);

onMounted(async () => {
  try {
    note.value = await publicApi.get(route.params.token);
  } catch (err) {
    notFound.value = true;
  }
});
</script>

<template>
  <div class="public-note">
    <p v-if="notFound">$ 404: note not found</p>
    <template v-else-if="note">
      <h1>{{ note.title }}</h1>
      <div class="markdown-preview" v-html="note.content_html"></div>
    </template>
    <p v-else>$ loading...</p>
  </div>
</template>

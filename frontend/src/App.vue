<script setup>
import { computed, onMounted, onBeforeUnmount } from 'vue';
import { useRoute } from 'vue-router';
import Sidebar from './components/layout/Sidebar.vue';
import CommandPalette from './components/layout/CommandPalette.vue';
import { useAuthStore } from './store/auth';
import { useUiStore } from './store/ui';

const route = useRoute();
const auth = useAuthStore();
const ui = useUiStore();

const showSidebar = computed(() => !route.meta.public && auth.isAuthenticated);

function handleKeydown(event) {
  if ((event.ctrlKey || event.metaKey) && event.key === 'p') {
    event.preventDefault();
    ui.toggleCommandPalette();
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown));
</script>

<template>
  <div class="app-shell" :class="{ 'with-sidebar': showSidebar }">
    <Sidebar v-if="showSidebar" />
    <main class="app-main">
      <router-view />
    </main>
    <CommandPalette v-if="showSidebar" />
  </div>
</template>

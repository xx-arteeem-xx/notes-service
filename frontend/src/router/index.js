import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../store/auth';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import HomeView from '../views/HomeView.vue';
import NoteEditorView from '../views/NoteEditorView.vue';
import PublicNoteView from '../views/PublicNoteView.vue';
import TrashViewPage from '../views/TrashViewPage.vue';

const routes = [
  { path: '/login', name: 'login', component: LoginView, meta: { public: true } },
  { path: '/register', name: 'register', component: RegisterView, meta: { public: true } },
  { path: '/public/:token', name: 'public-note', component: PublicNoteView, meta: { public: true } },
  { path: '/', name: 'home', component: HomeView },
  { path: '/notes/:id', name: 'note', component: NoteEditorView },
  { path: '/trash', name: 'trash', component: TrashViewPage },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  if (to.meta.public) {
    return true;
  }
  const auth = useAuthStore();
  if (!auth.initialized) {
    await auth.fetchCurrentUser();
  }
  if (!auth.isAuthenticated) {
    return { name: 'login' };
  }
  return true;
});

export default router;

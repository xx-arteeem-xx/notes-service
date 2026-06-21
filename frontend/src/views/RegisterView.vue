<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';

const auth = useAuthStore();
const router = useRouter();

const username = ref('');
const email = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

async function submit() {
  error.value = '';
  loading.value = true;
  try {
    await auth.register({ username: username.value, email: email.value, password: password.value });
    router.push('/');
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="auth-screen">
    <form class="auth-form" @submit.prevent="submit">
      <h1>~/register</h1>
      <label>
        username
        <input v-model="username" type="text" required autocomplete="username" />
      </label>
      <label>
        email
        <input v-model="email" type="email" required autocomplete="email" />
      </label>
      <label>
        password
        <input v-model="password" type="password" required autocomplete="new-password" />
      </label>
      <p v-if="error" class="auth-error">{{ error }}</p>
      <button type="submit" :disabled="loading">register</button>
      <router-link to="/login">already have an account</router-link>
    </form>
  </div>
</template>

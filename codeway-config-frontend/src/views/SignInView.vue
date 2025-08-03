<template>
  <div class="signin-container">
    <div class="signin-card">
      <!-- Geometric Fox Logo -->
      <div class="logo-container">
        <img src="/android-chrome-192x192.png" alt="Codeway Logo" class="fox-logo" />
      </div>

      <!-- Sign in text -->
      <h1 class="signin-title">Please sign in</h1>

      <!-- Form -->
      <form @submit.prevent="handleSignIn" class="signin-form">
        <div class="form-group">
          <input
            v-model="email"
            type="email"
            placeholder="E-mail address"
            class="form-input"
            :class="{ 'focused': emailFocused }"
            @focus="emailFocused = true"
            @blur="emailFocused = false"
            required
          />
        </div>

        <div class="form-group">
          <input
            v-model="password"
            type="password"
            placeholder="Password"
            class="form-input"
            :class="{ 'focused': passwordFocused }"
            @focus="passwordFocused = true"
            @blur="passwordFocused = false"
            required
          />
        </div>

        <button type="submit" class="signin-button" :disabled="loading">
          {{ loading ? 'Signing in...' : 'Sign in' }}
        </button>
      </form>

      <!-- Error message -->
      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <!-- Copyright -->
      <div class="copyright">
        Codeway © 2021
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');
const emailFocused = ref(false);
const passwordFocused = ref(false);

const handleSignIn = async () => {
  loading.value = true;
  error.value = '';

  const result = await authStore.signIn(email.value, password.value);
  
  if (result.success) {
    router.push('/');
  } else {
    error.value = result.error;
  }
  
  loading.value = false;
};
</script>

<style scoped>
.signin-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #1A1A2E;
  background: linear-gradient(to bottom, #1A1A2E 0%, #1A1A2E 100%);
}

.signin-card {
  background: transparent;
  padding: 32px;
  width: 100%;
  max-width: 360px;
  text-align: center;
}

.logo-container {
  margin-bottom: 32px;
  display: flex;
  justify-content: center;
}

.fox-logo {
  width: 120px;
  height: 120px;
  filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.4));
  object-fit: contain;
}

.signin-title {
  color:rgb(46, 46, 97);
  font-size: 25px;
  font-weight: 400;
  margin-bottom: 32px;
  letter-spacing: 0.3px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.signin-form {
  margin-bottom: 16px;
}

.form-group {
  margin-bottom: 16px;
}

.form-input {
  width: 100%;
  padding: 14px 16px;
  border: 1px solid #6A6AC0;
  border-radius: 4px;
  background: #1A1A2E;
  color: #ffffff;
  font-size: 14px;
  transition: all 0.3s ease;
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.form-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.form-input:focus {
  outline: none;
  border-color: #FF00FF;
  background: #1A1A2E;
}

.form-input.focused {
  border-color: #FF00FF;
}

.signin-button {
  width: 100%;
  padding: 14px 16px;
  border: none;
  border-radius: 4px;
  background: linear-gradient(to right, #4A4A90 0%, #6A6AC0 100%);
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 8px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.signin-button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(106, 106, 192, 0.3);
}

.signin-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error-message {
  color: #ff6b6b;
  font-size: 13px;
  margin-top: 12px;
  padding: 8px 12px;
  background: rgba(255, 107, 107, 0.1);
  border-radius: 6px;
  border: 1px solid rgba(255, 107, 107, 0.3);
}

.copyright {
  color: #A0A0C0;
  font-size: 11px;
  margin-top: 24px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  opacity: 0.8;
}

@media (max-width: 480px) {
  .signin-card {
    padding: 24px 20px;
  }
  
  .fox-logo {
    width: 100px;
    height: 100px;
  }
  
  .signin-title {
    font-size: 18px;
  }
  
  .form-input {
    padding: 12px 14px;
    font-size: 13px;
  }
  
  .signin-button {
    padding: 12px 14px;
    font-size: 13px;
  }
}
</style> 
<script setup lang="ts">
import { onMounted, onErrorCaptured, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const error = ref<string | null>(null);

onMounted(() => {
  console.log('🚀 App mounted, initializing auth...');
  authStore.initAuth();
  
  // Test API connection
  testApiConnection();
});

onErrorCaptured((err, instance, info) => {
  console.error('❌ App error captured:', err, info);
  error.value = err.message;
  return false;
});

const testApiConnection = async () => {
  try {
    console.log('🔍 Testing API connection...');
    const response = await fetch('http://localhost:3000/health');
    const data = await response.json();
    console.log('✅ Backend health check:', data);
  } catch (err) {
    console.error('❌ Backend connection failed:', err);
  }
};
</script>

<template>
  <div id="app">
    <!-- Error Display -->
    <div v-if="error" class="error-overlay">
      <div class="error-box">
        <h2>❌ Error</h2>
        <p>{{ error }}</p>
        <button @click="error = null" class="retry-btn">Retry</button>
      </div>
    </div>
    
    <router-view />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%);
  color: #ffffff;
  min-height: 100vh;
}

#app {
  min-height: 100vh;
}

/* Error Overlay */
.error-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.error-box {
  background: linear-gradient(135deg, #2d1b69 0%, #1a1a2e 100%);
  padding: 2rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  max-width: 400px;
  width: 90%;
}

.error-box h2 {
  color: #ff6b6b;
  margin-bottom: 1rem;
  font-size: 1.5rem;
}

.error-box p {
  margin-bottom: 1.5rem;
  line-height: 1.5;
  color: #e0e0e0;
}

.retry-btn {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
  color: white;
  border: none;
  padding: 0.75rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
}

/* Scrollbar styling */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}

/* Focus styles */
*:focus {
  outline: 2px solid #ff6b6b;
  outline-offset: 2px;
}

/* Button focus */
button:focus {
  outline: 2px solid #ff6b6b;
  outline-offset: 2px;
}

/* Input focus */
input:focus {
  outline: none;
}

/* Accessibility improvements */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Global select styling for better contrast */
select {
  background: #1a1a2e !important;
  color: #ffffff !important;
}

select option {
  background: #1a1a2e !important;
  color: #ffffff !important;
  padding: 8px 12px !important;
}

select option:hover {
  background: #2d1b69 !important;
}

select option:checked {
  background: #4facfe !important;
  color: #ffffff !important;
}
</style>

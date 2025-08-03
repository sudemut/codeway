<template>
  <div class="test-container">
    <h1>🔧 Network Test Page</h1>
    
    <div class="test-section">
      <h2>Backend Connection Test</h2>
      <button @click="testBackend" :disabled="loading" class="test-btn">
        {{ loading ? 'Testing...' : 'Test Backend' }}
      </button>
      <div v-if="backendResult" class="result">
        <pre>{{ JSON.stringify(backendResult, null, 2) }}</pre>
      </div>
    </div>

    <div class="test-section">
      <h2>Firebase Connection Test</h2>
      <button @click="testFirebase" :disabled="firebaseLoading" class="test-btn">
        {{ firebaseLoading ? 'Testing...' : 'Test Firebase' }}
      </button>
      <div v-if="firebaseResult" class="result">
        <pre>{{ JSON.stringify(firebaseResult, null, 2) }}</pre>
      </div>
    </div>

    <div class="test-section">
      <h2>Environment Variables</h2>
      <div class="env-info">
        <p><strong>API Base URL:</strong> {{ apiBaseUrl }}</p>
        <p><strong>Firebase Project ID:</strong> {{ firebaseProjectId }}</p>
        <p><strong>Firebase Auth Domain:</strong> {{ firebaseAuthDomain }}</p>
      </div>
    </div>

    <div class="test-section">
      <h2>Manual API Test</h2>
      <div class="manual-test">
        <input v-model="testUrl" placeholder="Enter URL to test" class="url-input" />
        <button @click="manualTest" class="test-btn">Test URL</button>
        <div v-if="manualResult" class="result">
          <pre>{{ JSON.stringify(manualResult, null, 2) }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { testFirebaseConnection } from '@/test-firebase';

const loading = ref(false);
const firebaseLoading = ref(false);
const backendResult = ref<any>(null);
const firebaseResult = ref<any>(null);
const manualResult = ref<any>(null);
const testUrl = ref('http://localhost:3000/health');

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const firebaseProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || 'not-set';
const firebaseAuthDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'not-set';

const testBackend = async () => {
  loading.value = true;
  backendResult.value = null;
  
  try {
    console.log('🔍 Testing backend connection...');
    
    // Test 1: Direct fetch
    const response = await fetch('http://localhost:3000/health');
    const data = await response.json();
    
    backendResult.value = {
      success: true,
      status: response.status,
      data: data,
      timestamp: new Date().toISOString()
    };
    
    console.log('✅ Backend test successful:', data);
  } catch (error: any) {
    backendResult.value = {
      success: false,
      error: error.message,
      code: error.code,
      timestamp: new Date().toISOString()
    };
    
    console.error('❌ Backend test failed:', error);
  } finally {
    loading.value = false;
  }
};

const testFirebase = async () => {
  firebaseLoading.value = true;
  firebaseResult.value = null;
  
  try {
    console.log('🔍 Testing Firebase connection...');
    const result = await testFirebaseConnection();
    
    firebaseResult.value = {
      success: result,
      timestamp: new Date().toISOString()
    };
    
    console.log('✅ Firebase test result:', result);
  } catch (error: any) {
    firebaseResult.value = {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
    
    console.error('❌ Firebase test failed:', error);
  } finally {
    firebaseLoading.value = false;
  }
};

const manualTest = async () => {
  try {
    console.log('🔍 Manual testing URL:', testUrl.value);
    const response = await fetch(testUrl.value);
    const data = await response.json();
    
    manualResult.value = {
      success: true,
      status: response.status,
      data: data,
      timestamp: new Date().toISOString()
    };
  } catch (error: any) {
    manualResult.value = {
      success: false,
      error: error.message,
      code: error.code,
      timestamp: new Date().toISOString()
    };
  }
};
</script>

<style scoped>
.test-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
}

.test-section {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.test-section h2 {
  color: #ff6b6b;
  margin-bottom: 1rem;
  font-size: 1.2rem;
}

.test-btn {
  background: linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 1rem;
}

.test-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(78, 205, 196, 0.3);
}

.test-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.result {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  padding: 1rem;
  margin-top: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.result pre {
  color: #e0e0e0;
  font-size: 0.9rem;
  white-space: pre-wrap;
  word-break: break-all;
}

.env-info p {
  margin-bottom: 0.5rem;
  color: #e0e0e0;
}

.env-info strong {
  color: #ff6b6b;
}

.url-input {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 0.75rem;
  color: white;
  font-size: 1rem;
  width: 100%;
  margin-bottom: 1rem;
}

.url-input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.manual-test {
  margin-top: 1rem;
}
</style> 
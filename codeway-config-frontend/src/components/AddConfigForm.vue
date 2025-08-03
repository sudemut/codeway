<template>
  <div class="add-config-form">
    <div class="form-header">
      <h3>Add New Parameter</h3>
      <div v-if="configStore.currentProjectId" class="project-indicator">
        <span class="project-icon">📁</span>
        Project: {{ configStore.currentProjectId }}
      </div>
    </div>
    
    <form @submit.prevent="handleSubmit" class="form">
      <div class="form-row">
        <div class="form-group">
          <input
            v-model="form.key"
            type="text"
            placeholder="New Parameter"
            class="form-input"
            :class="{ 'input-warning': duplicateWarning }"
            required
            @input="checkDuplicateKey"
          />
          <div v-if="duplicateWarning" class="warning-message">
            ⚠️ Parameter key "{{ form.key }}" already exists in this project!
          </div>
        </div>
        
        <div class="form-group">
          <input
            v-model="form.value"
            type="text"
            placeholder="Value"
            class="form-input"
            required
          />
        </div>
        
        <div class="form-group">
          <input
            v-model="form.description"
            type="text"
            placeholder="New Description"
            class="form-input"
            required
          />
        </div>
        
        <button type="submit" class="btn-add" :disabled="loading || duplicateWarning || !configStore.currentProjectId">
          {{ loading ? 'Adding...' : 'ADD' }}
        </button>
      </div>
    </form>
    
    <div v-if="error" class="error-message">
      {{ error }}
    </div>
    
    <div v-if="!configStore.currentProjectId" class="no-project-warning">
      <span class="warning-icon">⚠️</span>
      Please select a project to add configurations
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue';
import { useConfigStore } from '@/stores/config';

const configStore = useConfigStore();

const form = reactive({
  key: '',
  value: '',
  description: ''
});

const loading = ref(false);
const error = ref('');
const duplicateWarning = ref(false);
const debounceTimer = ref<number | null>(null);

// Check if the current key already exists with debounce
const checkDuplicateKey = async () => {
  // Clear existing timer
  if (debounceTimer.value) {
    clearTimeout(debounceTimer.value);
  }
  
  // Set new timer for 500ms debounce
  debounceTimer.value = window.setTimeout(async () => {
    if (!form.key.trim() || !configStore.currentProjectId) {
      duplicateWarning.value = false;
      return;
    }
    
    // First check local configs
    const localExistingConfig = configStore.configs.find(config => 
      config.key.toLowerCase() === form.key.toLowerCase()
    );
    
    if (localExistingConfig) {
      duplicateWarning.value = true;
      return;
    }
    
    // Then check server for real-time validation
    try {
      const result = await configStore.checkConfigKeyExists(form.key, configStore.currentProjectId);
      if (result.success && result.exists) {
        duplicateWarning.value = true;
      } else {
        duplicateWarning.value = false;
      }
    } catch (error) {
      // If server check fails, fall back to local check
      duplicateWarning.value = !!localExistingConfig;
    }
  }, 500);
};

const handleSubmit = async () => {
  if (duplicateWarning.value) {
    error.value = 'Cannot create parameter with duplicate key in this project';
    return;
  }

  if (!configStore.currentProjectId) {
    error.value = 'Please select a project first';
    return;
  }

  loading.value = true;
  error.value = '';

  const result = await configStore.createConfig({
    key: form.key,
    value: form.value,
    description: form.description
  }, configStore.currentProjectId);

  if (result.success) {
    // Reset form
    form.key = '';
    form.value = '';
    form.description = '';
    duplicateWarning.value = false;
  } else {
    error.value = result.error || 'Failed to create configuration';
  }

  loading.value = false;
};

// Watch for project changes and clear form
watch(() => configStore.currentProjectId, () => {
  form.key = '';
  form.value = '';
  form.description = '';
  duplicateWarning.value = false;
  error.value = '';
});
</script>

<style scoped>
.add-config-form {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 30px;
  backdrop-filter: blur(10px);
}

.form-header {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.form-header h3 {
  color: #ffffff;
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.project-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #4facfe;
  font-size: 12px;
  font-weight: 500;
  padding: 4px 8px;
  background: rgba(79, 172, 254, 0.1);
  border: 1px solid rgba(79, 172, 254, 0.2);
  border-radius: 6px;
}

.project-icon {
  font-size: 14px;
}

.form-row {
  display: flex;
  gap: 15px;
  align-items: flex-end;
}

.form-group {
  flex: 1;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  font-size: 14px;
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.form-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.form-input:focus {
  outline: none;
  border-color: #ff6b6b;
  background: rgba(255, 255, 255, 0.15);
}

.form-input.input-warning {
  border-color: #ffa500;
  background: rgba(255, 165, 0, 0.1);
}

.warning-message {
  color: #ffa500;
  font-size: 12px;
  margin-top: 5px;
  padding: 5px 8px;
  background: rgba(255, 165, 0, 0.1);
  border-radius: 4px;
  border: 1px solid rgba(255, 165, 0, 0.3);
  display: flex;
  align-items: center;
  gap: 5px;
}

.btn-add {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.btn-add:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-add:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error-message {
  color: #ff6b6b;
  font-size: 14px;
  margin-top: 15px;
  padding: 10px;
  background: rgba(255, 107, 107, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(255, 107, 107, 0.3);
}

.no-project-warning {
  color: #ffa500;
  font-size: 14px;
  margin-top: 15px;
  padding: 10px;
  background: rgba(255, 165, 0, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(255, 165, 0, 0.3);
  display: flex;
  align-items: center;
  gap: 8px;
}

.warning-icon {
  font-size: 16px;
}

@media (max-width: 768px) {
  .add-config-form {
    padding: 15px;
    margin-bottom: 20px;
  }
  
  .form-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .form-header h3 {
    font-size: 16px;
  }
  
  .form-row {
    flex-direction: column;
    gap: 15px;
  }
  
  .btn-add {
    width: 100%;
    padding: 14px 20px;
    font-size: 13px;
  }
  
  .form-input {
    padding: 10px 14px;
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .add-config-form {
    padding: 12px;
  }
  
  .form-header h3 {
    font-size: 15px;
  }
  
  .project-indicator {
    font-size: 11px;
    padding: 3px 6px;
  }
  
  .btn-add {
    padding: 12px 18px;
    font-size: 12px;
  }
  
  .form-input {
    padding: 8px 12px;
    font-size: 12px;
  }
}
</style> 
<template>
  <div class="config-card">
    <div class="card-header">
      <div class="config-key">{{ config.key }}</div>
      <div class="config-value">{{ config.value }}</div>
    </div>
    
    <div class="card-body">
      <div class="config-description">{{ config.description }}</div>
      <div class="config-date">{{ formatDate(config.createdAt) }}</div>
    </div>
    
    <div class="card-actions">
      <button class="btn btn-edit" @click="$emit('edit', config)">
        Edit
      </button>
      <button class="btn btn-history" @click="$emit('show-history', config)">
        History
      </button>
      <button class="btn btn-delete" @click="$emit('delete', config.key)">
        Del
      </button>
      <button class="btn btn-override" @click="showOverrideModal = true">
        Country Override
      </button>
    </div>

    <!-- Country Overrides (if any) -->
    <div v-if="config.countryOverrides && Object.keys(config.countryOverrides).length > 0" class="country-overrides">
      <h4>Country Overrides:</h4>
      <div class="override-list">
        <div v-for="(value, country) in config.countryOverrides" :key="country" class="override-item">
          <span class="country-code">{{ country }}</span>
          <span class="override-value">{{ value }}</span>
          <button @click="$emit('remove-override', config.key, country)" class="btn-remove-override">
            ×
          </button>
        </div>
      </div>
    </div>

    <!-- Country Override Modal -->
    <div v-if="showOverrideModal" class="modal-overlay" @click="showOverrideModal = false">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>Add Country Override</h3>
          <button @click="showOverrideModal = false" class="modal-close">×</button>
        </div>
        
        <form @submit.prevent="handleAddOverride" class="modal-form">
          <div class="form-group">
            <label>Country Code (e.g., TR, US, DE)</label>
            <input v-model="newOverride.country" type="text" required class="form-input" placeholder="TR" />
          </div>
          
          <div class="form-group">
            <label>Value for this country</label>
            <input v-model="newOverride.value" type="text" required class="form-input" placeholder="Country specific value" />
          </div>
          
          <div class="modal-actions">
            <button type="button" @click="showOverrideModal = false" class="btn-cancel">
              Cancel
            </button>
            <button type="submit" class="btn-save">
              Add Override
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';

interface Props {
  config: {
    key: string;
    value: string;
    description: string;
    createdAt: string;
    countryOverrides?: Record<string, string>;
  };
}

const props = defineProps<Props>();
const emit = defineEmits<{
  edit: [config: any];
  delete: [key: string];
  'remove-override': [key: string, country: string];
  'add-override': [key: string, country: string, value: string];
  'show-history': [config: any];
}>();

const showOverrideModal = ref(false);
const newOverride = reactive({
  country: '',
  value: ''
});

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }) + ' ' + date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

const handleAddOverride = () => {
  emit('add-override', props.config.key, newOverride.country, newOverride.value);
  newOverride.country = '';
  newOverride.value = '';
  showOverrideModal.value = false;
};
</script>

<style scoped>
.config-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
  position: relative;
}

.config-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  border-color: rgba(255, 255, 255, 0.2);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  gap: 15px;
}

.config-key {
  font-weight: 600;
  color: #ffffff;
  font-size: 16px;
  flex: 1;
}

.config-value {
  color: #ff6b6b;
  font-weight: 500;
  font-size: 14px;
  background: rgba(255, 107, 107, 0.1);
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid rgba(255, 107, 107, 0.3);
}

.card-body {
  margin-bottom: 20px;
}

.config-description {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  margin-bottom: 8px;
  line-height: 1.4;
}

.config-date {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
}

.card-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.btn {
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn-edit {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

.btn-edit:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-history {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: #ffffff;
}

.btn-history:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(240, 147, 251, 0.4);
}

.btn-delete {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
  color: #ffffff;
}

.btn-delete:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.4);
}

.btn-override {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: #ffffff;
}

.btn-override:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(79, 172, 254, 0.4);
}

.country-overrides {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.country-overrides h4 {
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  margin-bottom: 10px;
  font-weight: 600;
}

.override-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.override-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.country-code {
  background: rgba(79, 172, 254, 0.2);
  color: #4facfe;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid rgba(79, 172, 254, 0.3);
}

.override-value {
  color: rgba(255, 255, 255, 0.8);
  font-size: 12px;
  flex: 1;
}

.btn-remove-override {
  background: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
  border: 1px solid rgba(255, 107, 107, 0.3);
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s ease;
}

.btn-remove-override:hover {
  background: rgba(255, 107, 107, 0.3);
  transform: scale(1.1);
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border-radius: 16px;
  padding: 30px;
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.modal-header h3 {
  color: #ffffff;
  margin: 0;
  font-size: 20px;
}

.modal-close {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.3s ease;
}

.modal-close:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  font-weight: 500;
}

.form-input {
  padding: 12px 16px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: #4facfe;
  background: rgba(255, 255, 255, 0.15);
}

.modal-actions {
  display: flex;
  gap: 15px;
  margin-top: 10px;
}

.btn-cancel {
  flex: 1;
  padding: 12px 20px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-cancel:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

.btn-save {
  flex: 1;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: #ffffff;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-save:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(79, 172, 254, 0.4);
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .card-actions {
    justify-content: center;
  }
  
  .btn {
    padding: 6px 10px;
    font-size: 11px;
  }
}
</style> 
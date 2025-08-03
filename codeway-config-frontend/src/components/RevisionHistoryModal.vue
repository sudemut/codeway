<template>
  <div class="revision-modal-overlay" @click="closeModal">
    <div class="revision-modal" @click.stop>
      <div class="modal-header">
        <h3>Revision History - {{ configKey }}</h3>
        <button @click="closeModal" class="modal-close">×</button>
      </div>
      
      <!-- Loading State -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>Loading revisions...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="error-container">
        <div class="error-message">
          <h4>Error</h4>
          <p>{{ error }}</p>
          <button @click="loadRevisions" class="btn-retry">Retry</button>
        </div>
      </div>

      <!-- Revisions List -->
      <div v-else class="revisions-container">
        <div class="revisions-header">
          <h4>Version History</h4>
          <p>{{ revisions.length }} revisions found</p>
          <div v-if="configStore.currentProjectId" class="project-info">
            <span class="project-icon">📁</span>
            <span class="project-text">Project: {{ configStore.currentProjectId }}</span>
          </div>
        </div>
        
        <div v-if="revisions.length === 0" class="empty-state">
          <div class="empty-icon">📋</div>
          <h4>No revisions yet</h4>
          <p>This configuration hasn't been modified yet.</p>
        </div>
        
        <div v-else class="revisions-list">
          <div 
            v-for="revision in revisions" 
            :key="revision.id" 
            class="revision-item"
            :class="{ 'current-version': revision.isCurrent }"
          >
            <div class="revision-header">
              <div class="version-info">
                <span class="version-number">v{{ revision.version }}</span>
                <span class="revision-date">{{ formatDate(revision.updatedAt) }}</span>
              </div>
              <div class="revision-actions">
                <button 
                  v-if="!revision.isCurrent"
                  @click="handleRevert(revision.version)" 
                  class="btn-revert"
                  :disabled="reverting"
                >
                  {{ reverting ? 'Reverting...' : 'Revert' }}
                </button>
                <span v-else class="current-badge">Current</span>
              </div>
            </div>
            
            <div class="revision-content">
              <div class="revision-field">
                <label>Value:</label>
                <span class="revision-value">{{ revision.value }}</span>
              </div>
              <div class="revision-field">
                <label>Description:</label>
                <span class="revision-description">{{ revision.description }}</span>
              </div>
              <div class="revision-field">
                <label>Updated by:</label>
                <span class="revision-user">{{ revision.updatedBy || 'Unknown' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useConfigStore } from '@/stores/config';

interface Props {
  configKey: string;
}

interface Emits {
  (e: 'close'): void;
  (e: 'reverted'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const configStore = useConfigStore();
const loading = ref(false);
const error = ref<string | null>(null);
const revisions = ref<any[]>([]);
const reverting = ref(false);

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

const loadRevisions = async () => {
  if (!configStore.currentProjectId) {
    error.value = 'No project selected';
    return;
  }
  
  loading.value = true;
  error.value = null;
  
  const result = await configStore.getConfigRevisions(props.configKey, configStore.currentProjectId);
  
  if (result.success) {
    revisions.value = result.data.revisions;
  } else {
    error.value = result.error || 'Failed to load revisions';
  }
  
  loading.value = false;
};

const handleRevert = async (version: number) => {
  if (!configStore.currentProjectId) {
    error.value = 'No project selected';
    return;
  }
  
  if (!confirm(`Are you sure you want to revert to version ${version}?`)) {
    return;
  }
  
  reverting.value = true;
  
  const result = await configStore.revertToVersion(props.configKey, version, configStore.currentProjectId);
  
  if (result.success) {
    emit('reverted');
    closeModal();
  } else {
    error.value = result.error || 'Failed to revert config';
  }
  
  reverting.value = false;
};

const closeModal = () => {
  emit('close');
};

onMounted(() => {
  loadRevisions();
});
</script>

<style scoped>
.revision-modal-overlay {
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

.revision-modal {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 0;
  width: 100%;
  max-width: 800px;
  max-height: 80vh;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-header h3 {
  color: #ffffff;
  font-size: 18px;
  font-weight: 600;
  margin: 0;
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

.loading-container {
  padding: 40px;
  text-align: center;
  color: rgba(255, 255, 255, 0.8);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-top: 3px solid #ff6b6b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-container {
  padding: 40px;
  text-align: center;
}

.error-message h4 {
  color: #ff6b6b;
  margin-bottom: 10px;
}

.error-message p {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 20px;
}

.btn-retry {
  padding: 8px 16px;
  background: #ff6b6b;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.btn-retry:hover {
  background: #ff5252;
}

.revisions-container {
  padding: 24px;
  max-height: 60vh;
  overflow-y: auto;
}

.revisions-header {
  margin-bottom: 20px;
}

.revisions-header h4 {
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 5px 0;
}

.revisions-header p {
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
  margin: 0 0 10px 0;
}

.project-info {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background: rgba(79, 172, 254, 0.1);
  border: 1px solid rgba(79, 172, 254, 0.2);
  border-radius: 6px;
  color: #4facfe;
  font-size: 12px;
  font-weight: 500;
  width: fit-content;
}

.project-icon {
  font-size: 14px;
}

.project-text {
  color: #4facfe;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: rgba(255, 255, 255, 0.6);
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

.empty-state h4 {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 10px;
}

.revisions-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.revision-item {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 16px;
  transition: all 0.3s ease;
}

.revision-item:hover {
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
}

.revision-item.current-version {
  border-color: #ffa500;
  background: rgba(255, 165, 0, 0.1);
}

.revision-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.version-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.version-number {
  background: #ff6b6b;
  color: #ffffff;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
}

.revision-date {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
}

.revision-actions {
  display: flex;
  align-items: center;
}

.btn-revert {
  padding: 6px 12px;
  background: #ffa500;
  color: #1a1a2e;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-revert:hover:not(:disabled) {
  background: #ffc107;
  transform: translateY(-1px);
}

.btn-revert:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.current-badge {
  background: #4caf50;
  color: #ffffff;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
}

.revision-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.revision-field {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.revision-field label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  font-weight: 600;
  min-width: 80px;
}

.revision-value {
  color: #ffa500;
  font-weight: 500;
  font-size: 14px;
}

.revision-description {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

.revision-user {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
}

@media (max-width: 768px) {
  .revision-modal {
    max-width: 95%;
    max-height: 90vh;
  }
  
  .revision-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .revision-field {
    flex-direction: column;
    gap: 5px;
  }
}
</style> 
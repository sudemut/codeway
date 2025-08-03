<template>
  <div class="home-container">
    <Header @open-export-import="openExportImportModal" />
    
    <main class="main-content">
      <div class="content-wrapper">
        <!-- Project Selector -->
        <ProjectSelector />
        
        <!-- Loading State -->
        <div v-if="configStore.loading" class="loading-container">
          <div class="loading-spinner"></div>
          <p>Loading configurations...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="configStore.error" class="error-container">
          <div class="error-message">
            <h3>Error</h3>
            <p>{{ configStore.error }}</p>
            <button @click="refreshConfigs" class="btn-retry">Retry</button>
          </div>
        </div>

        <!-- No Project Selected State -->
        <div v-else-if="!configStore.currentProjectId" class="no-project-container">
          <div class="no-project-message">
            <div class="no-project-icon">📁</div>
            <h3>No Project Selected</h3>
            <p>Please select a project from the dropdown above to view and manage configurations.</p>
          </div>
        </div>

        <!-- Main Content -->
        <div v-else class="configs-container">
          <!-- Add New Config Form -->
          <AddConfigForm />
          
          <!-- Configs Table -->
          <div class="configs-table-container">
            <div v-if="configStore.sortedConfigs.length === 0" class="empty-state">
              <div class="empty-icon">📋</div>
              <h3>No configurations yet</h3>
              <p>Add your first configuration parameter using the form above.</p>
            </div>
            
            <div v-else>
              <!-- Mobile Card Layout -->
              <div class="mobile-configs">
                <div v-for="config in sortedConfigs" :key="config.id" class="mobile-config-card">
                  <div class="mobile-config-header">
                    <div class="mobile-config-key">{{ config.key }}</div>
                    <div class="mobile-config-value">{{ config.value }}</div>
                  </div>
                  
                  <div class="mobile-config-body">
                    <div class="mobile-config-description">{{ config.description }}</div>
                    <div class="mobile-config-date">{{ formatDate(config.createdAt) }}</div>
                    
                    <!-- Country Overrides -->
                    <div v-if="config.countryOverrides && Object.keys(config.countryOverrides).length > 0" class="mobile-overrides">
                      <div class="mobile-overrides-title">Country Overrides:</div>
                      <div class="mobile-overrides-list">
                        <div v-for="(value, country) in config.countryOverrides" :key="country" class="mobile-override-item">
                          <span class="mobile-country-code">{{ country }}</span>
                          <span class="mobile-override-value">{{ value }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div class="mobile-config-actions">
                    <button @click="handleEdit(config)" class="mobile-btn mobile-btn-edit">
                      Edit
                    </button>
                    <button @click="handleShowHistory(config)" class="mobile-btn mobile-btn-history">
                      History
                    </button>
                    <button @click="handleDelete(config.key)" class="mobile-btn mobile-btn-delete">
                      Delete
                    </button>
                    <button @click="handleShowCountryOverride(config)" class="mobile-btn mobile-btn-override">
                      Country
                    </button>
                  </div>
                </div>
              </div>
              
              <!-- Desktop Table Layout -->
              <div class="configs-table desktop-only">
                <!-- Mobile scroll hint -->
                <div class="mobile-scroll-hint">
                  <span>← Swipe to see all columns →</span>
                </div>
                
                <table class="config-table">
                  <thead>
                    <tr>
                      <th class="col-key">Parameter Key</th>
                      <th class="col-value">Value</th>
                      <th class="col-description">Description</th>
                      <th class="col-overrides">Country Overrides</th>
                      <th class="col-date sortable" @click="toggleSort">
                        Create Date
                        <span class="sort-arrow">{{ sortDirection === 'desc' ? '↓' : '↑' }}</span>
                      </th>
                      <th class="col-actions">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="config in sortedConfigs" :key="config.id" class="config-row">
                      <td class="config-key col-key">{{ config.key }}</td>
                      <td class="config-value col-value">{{ config.value }}</td>
                      <td class="config-description col-description">{{ config.description }}</td>
                      <td class="config-overrides col-overrides">
                        <div v-if="config.countryOverrides && Object.keys(config.countryOverrides).length > 0" class="overrides-display">
                          <div v-for="(value, country) in config.countryOverrides" :key="country" class="override-badge">
                            <span class="country-code">{{ country }}</span>
                            <span class="override-value">{{ value }}</span>
                          </div>
                        </div>
                        <span v-else class="no-overrides">-</span>
                      </td>
                      <td class="config-date col-date">{{ formatDate(config.createdAt) }}</td>
                      <td class="config-actions col-actions">
                        <button @click="handleEdit(config)" class="btn btn-edit" title="Edit">
                          Edit
                        </button>
                        <button @click="handleShowHistory(config)" class="btn btn-history" title="History">
                          History
                        </button>
                        <button @click="handleDelete(config.key)" class="btn btn-delete" title="Delete">
                          Del
                        </button>
                        <button @click="handleShowCountryOverride(config)" class="btn btn-override" title="Country Override">
                          Country
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Edit Modal -->
    <div v-if="showEditModal" class="modal-overlay" @click="closeEditModal">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>Edit Configuration</h3>
          <button @click="closeEditModal" class="modal-close">×</button>
        </div>
        
        <!-- Conflict Warning -->
        <div v-if="conflictError" class="conflict-warning">
          <div class="warning-icon">⚠️</div>
          <div class="warning-content">
            <h4>Conflict Detected</h4>
            <p>{{ conflictError }}</p>
            <button @click="refreshAndRetry" class="btn-refresh">Refresh & Retry</button>
          </div>
        </div>
        
        <form @submit.prevent="handleUpdateConfig" class="modal-form">
          <div class="form-group">
            <label>Key</label>
            <input v-model="editForm.key" type="text" disabled class="form-input" />
          </div>
          
          <div class="form-group">
            <label>Value</label>
            <input v-model="editForm.value" type="text" required class="form-input" />
          </div>
          
          <div class="form-group">
            <label>Description</label>
            <input v-model="editForm.description" type="text" required class="form-input" />
          </div>
          
          <!-- Version Info -->
          <div class="version-info">
            <small>Version: {{ editForm.version }}</small>
          </div>
          
          <div class="modal-actions">
            <button type="button" @click="closeEditModal" class="btn-cancel">
              Cancel
            </button>
            <button type="submit" class="btn-save" :disabled="updateLoading">
              {{ updateLoading ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Country Override Modal -->
    <div v-if="showCountryOverrideModal" class="modal-overlay" @click="closeCountryOverrideModal">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>Country Override - {{ selectedConfig?.key }}</h3>
          <button @click="closeCountryOverrideModal" class="modal-close">×</button>
        </div>
        
        <div class="modal-content">
          <!-- Existing Overrides -->
          <div v-if="selectedConfig?.countryOverrides && Object.keys(selectedConfig.countryOverrides).length > 0" class="existing-overrides">
            <h4>Existing Country Overrides:</h4>
            <div class="override-list">
              <div v-for="(value, country) in selectedConfig.countryOverrides" :key="country" class="override-item">
                <span class="country-code">{{ country }}</span>
                <span class="override-value">{{ value }}</span>
                <button @click="handleRemoveOverride(selectedConfig.key, country)" class="btn-remove-override">
                  ×
                </button>
              </div>
            </div>
          </div>
          
          <!-- Add New Override -->
          <div class="add-override-section">
            <h4>Add New Country Override:</h4>
            <form @submit.prevent="handleAddOverride" class="override-form">
              <div class="form-row">
                <div class="form-group">
                  <label>Country Code (e.g., TR, US, DE)</label>
                  <input v-model="newOverride.country" type="text" required class="form-input" placeholder="TR" maxlength="2" />
                </div>
                
                <div class="form-group">
                  <label>Value for {{ newOverride.country || 'Country' }}</label>
                  <input v-model="newOverride.value" type="text" required class="form-input" placeholder="Enter value" />
                </div>
              </div>
              
              <div class="modal-actions">
                <button type="button" @click="closeCountryOverrideModal" class="btn-cancel">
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
    </div>

    <!-- Revision History Modal -->
    <RevisionHistoryModal
      v-if="showHistoryModal && selectedConfig"
      :config-key="selectedConfig.key"
      @close="showHistoryModal = false"
      @reverted="handleHistoryReverted"
    />

    <!-- Export/Import Modal -->
    <ExportImportPanel
      :is-open="showExportImportModal"
      @close="showExportImportModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { useConfigStore, type Config } from '@/stores/config';
import Header from '@/components/Header.vue';
import ProjectSelector from '@/components/ProjectSelector.vue';
import AddConfigForm from '@/components/AddConfigForm.vue';
import RevisionHistoryModal from '@/components/RevisionHistoryModal.vue';
import ExportImportPanel from '@/components/ExportImportPanel.vue';

const configStore = useConfigStore();

const showEditModal = ref(false);
const showHistoryModal = ref(false);
const showCountryOverrideModal = ref(false);
const showExportImportModal = ref(false);
const updateLoading = ref(false);
const editingConfig = ref<Config | null>(null);
const selectedConfig = ref<Config | null>(null);
const sortDirection = ref<'asc' | 'desc'>('desc');
const conflictError = ref<string | null>(null);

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

const sortedConfigs = computed(() => {
  const configs = [...configStore.sortedConfigs];
  return configs.sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return sortDirection.value === 'desc' ? dateB - dateA : dateA - dateB;
  });
});

const toggleSort = () => {
  sortDirection.value = sortDirection.value === 'desc' ? 'asc' : 'desc';
};

const editForm = reactive({
  key: '',
  value: '',
  description: '',
  version: 0
});

onMounted(async () => {
  // Don't fetch configs on mount - let ProjectSelector handle it
});

const refreshConfigs = async () => {
  if (configStore.currentProjectId) {
    await configStore.fetchConfigs(configStore.currentProjectId);
  }
};

const handleEdit = (config: Config) => {
  editingConfig.value = config;
  editForm.key = config.key;
  editForm.value = config.value;
  editForm.description = config.description;
  editForm.version = config.version;
  conflictError.value = null;
  showEditModal.value = true;
};

const handleDelete = async (key: string) => {
  console.log('🗑️ HomeView: Deleting config:', key);
  
  // Prevent double-click
  const deleteButton = event?.target as HTMLButtonElement;
  if (deleteButton) {
    deleteButton.disabled = true;
    deleteButton.textContent = 'Deleting...';
  }
  
  try {
    const result = await configStore.deleteConfig(key, configStore.currentProjectId);
    console.log('🗑️ HomeView: Delete result:', result);
    
    if (!result.success) {
      console.error('❌ HomeView: Delete failed:', result.error);
    }
  } finally {
    setTimeout(() => {
      if (deleteButton) {
        deleteButton.disabled = false;
        deleteButton.textContent = 'Del';
      }
    }, 1000);
  }
};

const handleRemoveOverride = async (key: string, country: string) => {
  await configStore.deleteCountryOverride(key, country, configStore.currentProjectId);
};

const handleAddOverride = async () => {
  if (selectedConfig.value) {
    await configStore.updateCountryOverride(selectedConfig.value.key, newOverride.country, newOverride.value, configStore.currentProjectId);
    newOverride.country = '';
    newOverride.value = '';
  }
};

const handleShowHistory = (config: Config) => {
  selectedConfig.value = config;
  showHistoryModal.value = true;
};

const handleShowCountryOverride = (config: Config) => {
  selectedConfig.value = config;
  showCountryOverrideModal.value = true;
};

const handleHistoryReverted = () => {
  if (configStore.currentProjectId) {
    configStore.fetchConfigs(configStore.currentProjectId);
  }
};

const handleUpdateConfig = async () => {
  if (!editingConfig.value) return;
  
  updateLoading.value = true;
  conflictError.value = null;
  
  const result = await configStore.updateConfig(editingConfig.value.key, {
    value: editForm.value,
    description: editForm.description,
    version: editForm.version
  }, configStore.currentProjectId);
  
  if (result.success) {
    closeEditModal();
  } else if (result.hasConflict) {
    conflictError.value = result.error || 'Conflict detected';
  } else {
    conflictError.value = result.error || 'Update failed';
  }
  
  updateLoading.value = false;
};

const refreshAndRetry = async () => {
  if (configStore.currentProjectId) {
    await configStore.fetchConfigs(configStore.currentProjectId);
  }
  
  const updatedConfig = configStore.configs.find(c => c.key === editForm.key);
  if (updatedConfig) {
    editForm.value = updatedConfig.value;
    editForm.description = updatedConfig.description;
    editForm.version = updatedConfig.version;
    conflictError.value = null;
  }
};

const closeEditModal = () => {
  showEditModal.value = false;
  editingConfig.value = null;
  conflictError.value = null;
};

const closeCountryOverrideModal = () => {
  showCountryOverrideModal.value = false;
  selectedConfig.value = null;
  newOverride.country = '';
  newOverride.value = '';
};

const openExportImportModal = () => {
  showExportImportModal.value = true;
};
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%);
}

.main-content {
  padding: 40px 20px;
}

.content-wrapper {
  max-width: 1200px;
  margin: 0 auto;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #ffffff;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top: 3px solid #ff6b6b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-container {
  display: flex;
  justify-content: center;
  padding: 60px 20px;
}

.error-message {
  text-align: center;
  color: #ffffff;
  background: rgba(255, 107, 107, 0.1);
  border: 1px solid rgba(255, 107, 107, 0.3);
  border-radius: 12px;
  padding: 30px;
  max-width: 400px;
}

.error-message h3 {
  color: #ff6b6b;
  margin-bottom: 15px;
}

.btn-retry {
  margin-top: 20px;
  padding: 10px 20px;
  background: #ff6b6b;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.btn-retry:hover {
  background: #ff5252;
}

.no-project-container {
  display: flex;
  justify-content: center;
  padding: 60px 20px;
}

.no-project-message {
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  max-width: 400px;
}

.no-project-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.no-project-message h3 {
  color: #ffffff;
  margin-bottom: 10px;
}

.configs-container {
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: rgba(255, 255, 255, 0.7);
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.empty-state h3 {
  color: #ffffff;
  margin-bottom: 10px;
}

.configs-table-container {
  margin-top: 30px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.configs-table {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
}

.mobile-configs {
  display: none; /* Hide by default on larger screens */
  margin-top: 20px;
}

.mobile-config-card {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 16px;
  margin-bottom: 20px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  gap: 0;
  padding: 0;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  position: relative;
  backdrop-filter: blur(10px);
}

.mobile-config-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  border-radius: 16px 16px 0 0;
}

.mobile-config-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  border-color: rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.05);
}

.mobile-config-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 20px 15px 20px;
  gap: 15px;
  flex-wrap: wrap;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.mobile-config-key {
  font-weight: 700;
  color: #ffffff;
  font-size: 18px;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: 0.5px;
}

.mobile-config-value {
  color: #ff6b6b;
  font-weight: 600;
  font-size: 16px;
  background: rgba(255, 107, 107, 0.1);
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 107, 107, 0.2);
  flex-shrink: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 60px;
  text-align: center;
}

.mobile-config-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 15px 20px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  line-height: 1.5;
}

.mobile-config-description {
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  line-height: 1.4;
  word-wrap: break-word;
  white-space: normal;
}

.mobile-config-date {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
}

.mobile-config-date::before {
  content: '📅';
  font-size: 12px;
}

.mobile-overrides {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.mobile-overrides-title {
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.mobile-overrides-title::before {
  content: '🌍';
  font-size: 12px;
}

.mobile-overrides-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.mobile-override-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 6px;
  font-size: 12px;
  transition: all 0.2s ease;
}

.mobile-override-item:hover {
  background: rgba(255, 255, 255, 0.12);
  transform: translateY(-1px);
}

.mobile-country-code {
  background: rgba(255, 255, 255, 0.15);
  color: rgba(255, 255, 255, 0.9);
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 700;
  font-size: 10px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  letter-spacing: 0.5px;
}

.mobile-override-value {
  color: rgba(255, 255, 255, 0.9);
  font-size: 11px;
  font-weight: 500;
}

.mobile-config-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
  padding: 15px 20px 20px 20px;
  background: rgba(255, 255, 255, 0.01);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.mobile-btn {
  padding: 8px 12px;
  border: none;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  min-width: 60px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
}

.mobile-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s ease;
}

.mobile-btn:hover::before {
  left: 100%;
}

.mobile-btn-edit {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.mobile-btn-edit:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.mobile-btn-history {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(240, 147, 251, 0.3);
}

.mobile-btn-history:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(240, 147, 251, 0.4);
}

.mobile-btn-delete {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(255, 107, 107, 0.3);
}

.mobile-btn-delete:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.4);
}

.mobile-btn-override {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(79, 172, 254, 0.3);
}

.mobile-btn-override:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(79, 172, 254, 0.4);
}

.desktop-only {
  display: block; /* Show on larger screens */
}

.mobile-scroll-hint {
  display: none;
  text-align: center;
  padding: 8px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.config-table {
  width: 100%;
  border-collapse: collapse;
  color: #ffffff;
}

.config-table thead {
  background: rgba(255, 255, 255, 0.1);
}

.config-table th {
  padding: 15px 20px;
  text-align: left;
  font-weight: 600;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.config-table th.sortable {
  cursor: pointer;
  user-select: none;
  transition: background-color 0.3s ease;
}

.config-table th.sortable:hover {
  background: rgba(255, 255, 255, 0.15);
}

.sort-arrow {
  margin-left: 5px;
  color: #ff6b6b;
}

.config-table td {
  padding: 15px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  vertical-align: middle;
  height: 60px;
  box-sizing: border-box;
  position: relative;
}

.config-table td:last-child {
  border-bottom: none;
}

.config-table tr {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.config-table tr:hover {
  background: rgba(255, 255, 255, 0.05);
}

.config-key {
  font-weight: 600;
  color: #ffffff;
  font-size: 14px;
}

.config-value {
  color: #ffffff;
  font-weight: 500;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.1);
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.config-description {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  max-width: 200px;
}

.config-overrides {
  min-width: 150px;
}

.overrides-display {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.override-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 6px;
  background: rgba(79, 172, 254, 0.1);
  border: 1px solid rgba(79, 172, 254, 0.3);
  border-radius: 4px;
  font-size: 11px;
}

.override-badge .country-code {
  background: rgba(79, 172, 254, 0.2);
  color: #4facfe;
  padding: 1px 4px;
  border-radius: 3px;
  font-weight: 600;
  font-size: 10px;
  border: 1px solid rgba(79, 172, 254, 0.4);
}

.override-badge .override-value {
  color: rgba(255, 255, 255, 0.9);
  font-size: 10px;
}

.no-overrides {
  color: rgba(255, 255, 255, 0.4);
  font-size: 12px;
  font-style: italic;
}

.config-date {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
}

.config-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  height: 36px;
  padding: 0;
}

.btn {
  padding: 6px 10px;
  border: none;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  min-width: 50px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  box-sizing: border-box;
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
  max-width: 600px;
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

.modal-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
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

.form-row {
  display: flex;
  gap: 15px;
}

.form-row .form-group {
  flex: 1;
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

.form-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.form-input:focus {
  outline: none;
  border-color: #ff6b6b;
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-save:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-save:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* Conflict Warning Styles */
.conflict-warning {
  background: rgba(255, 215, 0, 0.1);
  border: 1px solid rgba(255, 215, 0, 0.3);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  color: #fffbe6;
}

.warning-icon {
  font-size: 36px;
  color: #ffd700;
}

.warning-content h4 {
  color: #ffd700;
  margin-bottom: 5px;
}

.warning-content p {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 10px;
}

.btn-refresh {
  padding: 8px 15px;
  background: #ffd700;
  color: #1a1a2e;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: background-color 0.3s ease;
}

.btn-refresh:hover {
  background: #ffc107;
}

.version-info {
  text-align: right;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: -10px;
}

/* Country Override Styles */
.existing-overrides {
  margin-bottom: 20px;
}

.existing-overrides h4 {
  color: rgba(255, 255, 255, 0.9);
  font-size: 16px;
  margin-bottom: 15px;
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

.add-override-section h4 {
  color: rgba(255, 255, 255, 0.9);
  font-size: 16px;
  margin-bottom: 15px;
  font-weight: 600;
}

.override-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

@media (max-width: 768px) {
  .main-content {
    padding: 20px 15px;
  }
  
  .modal {
    padding: 20px;
  }
  
  .modal-actions {
    flex-direction: column;
  }
  
  /* Mobile table improvements */
  .configs-table {
    overflow-x: auto;
    border-radius: 8px;
  }
  
  .mobile-configs {
    display: block; /* Show on smaller screens */
  }

  .mobile-config-card {
    padding: 8px;
    margin-bottom: 15px;
  }

  .mobile-config-header {
    padding: 15px 15px 10px 15px;
    gap: 10px;
  }

  .mobile-config-key {
    font-size: 16px;
  }

  .mobile-config-value {
    font-size: 14px;
    padding: 6px 10px;
    min-width: 50px;
  }

  .mobile-config-body {
    font-size: 13px;
    padding: 10px 15px;
    gap: 8px;
  }

  .mobile-config-description {
    font-size: 13px;
    line-height: 1.3;
  }

  .mobile-config-date {
    font-size: 11px;
  }

  .mobile-overrides {
    margin-top: 10px;
    padding-top: 10px;
  }

  .mobile-overrides-title {
    font-size: 12px;
    margin-bottom: 8px;
  }

  .mobile-overrides-list {
    gap: 6px;
  }

  .mobile-override-item {
    padding: 4px 8px;
    gap: 6px;
    font-size: 11px;
  }

  .mobile-country-code {
    padding: 1px 4px;
    font-size: 9px;
  }

  .mobile-override-value {
    font-size: 10px;
  }

  .mobile-config-actions {
    padding: 10px 15px 15px 15px;
    gap: 6px;
  }
  
  .mobile-config-actions .mobile-btn {
    padding: 6px 10px;
    font-size: 10px;
    min-width: 50px;
    height: 28px;
    flex-shrink: 0;
    touch-action: manipulation;
  }
  
  .desktop-only {
    display: none; /* Hide table on mobile */
  }
  
  .form-row {
    flex-direction: column;
  }
  
  /* Improve mobile scrolling experience */
  .configs-table-container {
    margin-top: 20px;
    border-radius: 8px;
    overflow: hidden;
  }
  
  /* Make table headers sticky on mobile */
  .config-table thead {
    position: sticky;
    top: 0;
    z-index: 10;
  }
  
  /* Improve mobile button spacing */
  .btn {
    margin: 1px;
  }
}

/* Extra small mobile devices */
@media (max-width: 480px) {
  .main-content {
    padding: 15px 10px;
  }
  
  .mobile-config-card {
    padding: 6px;
    margin-bottom: 12px;
    border-radius: 12px;
  }
  
  .mobile-config-header {
    padding: 12px 12px 8px 12px;
    gap: 8px;
  }
  
  .mobile-config-key {
    font-size: 15px;
  }
  
  .mobile-config-value {
    font-size: 13px;
    padding: 5px 8px;
    min-width: 45px;
  }
  
  .mobile-config-body {
    font-size: 12px;
    padding: 8px 12px;
    gap: 6px;
  }
  
  .mobile-config-description {
    font-size: 12px;
    line-height: 1.3;
  }
  
  .mobile-config-date {
    font-size: 10px;
  }
  
  .mobile-overrides {
    margin-top: 8px;
    padding-top: 8px;
  }
  
  .mobile-overrides-title {
    font-size: 11px;
    margin-bottom: 6px;
  }
  
  .mobile-overrides-list {
    gap: 5px;
  }
  
  .mobile-override-item {
    padding: 3px 6px;
    gap: 4px;
    font-size: 10px;
  }
  
  .mobile-country-code {
    padding: 1px 3px;
    font-size: 8px;
  }
  
  .mobile-override-value {
    font-size: 9px;
  }
  
  .mobile-config-actions {
    padding: 8px 12px 12px 12px;
    gap: 5px;
  }
  
  .mobile-config-actions .mobile-btn {
    padding: 5px 8px;
    font-size: 9px;
    min-width: 45px;
    height: 26px;
  }
}

/* Desktop styles - show table on larger screens */
@media (min-width: 769px) {
  .mobile-configs {
    display: none;
  }
  
  .desktop-only {
    display: block;
  }
  
  .mobile-scroll-hint {
    display: none;
  }
}

/* Ensure horizontal scroll on mobile */
@media (max-width: 768px) {
  .configs-table {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.3) transparent;
  }
  
  /* Custom scrollbar for webkit browsers */
  .configs-table::-webkit-scrollbar {
    height: 6px;
  }
  
  .configs-table::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 3px;
  }
  
  .configs-table::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 3px;
  }
  
  .configs-table::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.5);
  }
  
  /* Add scroll indicator */
  .configs-table::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: 20px;
    background: linear-gradient(to right, transparent, rgba(255, 255, 255, 0.1));
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  
  .configs-table:hover::after {
    opacity: 1;
  }
  
  /* Improve touch targets */
  .config-table th,
  .config-table td {
    min-height: 44px; /* Minimum touch target size */
  }
  
  /* Add visual feedback for touch */
  .btn:active {
    transform: scale(0.95);
  }
  
  /* Mobile button touch feedback */
  .mobile-btn:active {
    transform: scale(0.95);
  }
}
</style> 
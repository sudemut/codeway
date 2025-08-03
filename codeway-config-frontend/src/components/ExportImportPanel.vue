<template>
  <div v-if="isOpen" class="modal-overlay" @click="closeModal">
    <div class="modal" @click.stop>
      <div class="modal-header">
        <h3>📤 Export & 📥 Import</h3>
        <button @click="closeModal" class="modal-close">×</button>
      </div>
      
      <div class="modal-content">
        <p class="modal-description">Backup your configurations or import from another project</p>
        
        <!-- Project Info -->
        <div v-if="configStore.currentProjectId" class="project-info">
          <span class="project-icon">📁</span>
          <span class="project-text">Current Project: {{ configStore.currentProjectId }}</span>
        </div>
        
        <div class="panel-content">
          <!-- Export Section -->
          <div class="export-section">
            <div class="section-header">
              <h4>📤 Export Configurations</h4>
              <p>Download all configurations as a JSON file</p>
            </div>
            
            <div class="export-actions">
              <button 
                @click="handleExport" 
                :disabled="configStore.loading || !configStore.currentProjectId"
                class="btn-export"
              >
                <span v-if="configStore.loading" class="loading-spinner"></span>
                <span v-else>📤 Export Config as JSON</span>
              </button>
              
              <div class="export-info">
                <span class="info-text">
                  {{ configStore.configs.length }} configurations available
                </span>
              </div>
            </div>
          </div>

          <!-- Import Section -->
          <div class="import-section">
            <div class="section-header">
              <h4>📥 Import Configurations</h4>
              <p>Import configurations from a JSON file</p>
            </div>
            
            <div class="import-actions">
              <div class="file-input-wrapper">
                <input
                  ref="fileInput"
                  type="file"
                  accept=".json"
                  @change="handleFileSelect"
                  class="file-input"
                  id="config-file-input"
                />
                <label for="config-file-input" class="file-input-label">
                  📁 Choose JSON file
                </label>
              </div>
              
              <div class="import-options">
                <label class="checkbox-wrapper">
                  <input 
                    v-model="importOptions.updateExisting" 
                    type="checkbox" 
                    class="checkbox"
                  />
                  <span class="checkbox-label">Update existing configurations</span>
                </label>
              </div>
              
              <button 
                @click="handleImport" 
                :disabled="!selectedFile || configStore.loading || !configStore.currentProjectId"
                class="btn-import"
              >
                <span v-if="configStore.loading" class="loading-spinner"></span>
                <span v-else>📥 Import</span>
              </button>
            </div>

            <!-- File Preview -->
            <div v-if="filePreview" class="file-preview">
              <div class="preview-header">
                <h5>📋 File Preview</h5>
                <button @click="clearFile" class="btn-clear">Clear</button>
              </div>
              <div class="preview-content">
                <div class="preview-info">
                  <span class="preview-item">
                    <strong>File:</strong> {{ selectedFile?.name }}
                  </span>
                  <span class="preview-item">
                    <strong>Configurations:</strong> {{ filePreview.length }}
                  </span>
                </div>
                <div class="preview-list">
                  <div 
                    v-for="(config, index) in filePreview.slice(0, 5)" 
                    :key="index"
                    class="preview-config"
                  >
                    <span class="config-key">{{ config.key }}</span>
                    <span class="config-value">{{ config.value }}</span>
                    <span v-if="config.countryOverrides && Object.keys(config.countryOverrides).length > 0" class="config-overrides">
                      {{ Object.keys(config.countryOverrides).length }} overrides
                    </span>
                  </div>
                  <div v-if="filePreview.length > 5" class="preview-more">
                    +{{ filePreview.length - 5 }} more configurations
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- No Project Warning -->
        <div v-if="!configStore.currentProjectId" class="no-project-warning">
          <span class="warning-icon">⚠️</span>
          <span class="warning-text">Please select a project to export or import configurations</span>
        </div>
      </div>
    </div>
  </div>

  <!-- Success/Error Messages -->
  <div v-if="message" class="message" :class="messageType">
    <span class="message-icon">{{ messageType === 'success' ? '✅' : '❌' }}</span>
    <span class="message-text">{{ message }}</span>
    <button @click="clearMessage" class="btn-close-message">×</button>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useConfigStore } from '@/stores/config';

const props = defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const configStore = useConfigStore();

const fileInput = ref<HTMLInputElement>();
const selectedFile = ref<File | null>(null);
const filePreview = ref<any[]>([]);
const message = ref<string>('');
const messageType = ref<'success' | 'error'>('success');

const importOptions = reactive({
  updateExisting: true
});

const closeModal = () => {
  emit('close');
  clearFile();
  clearMessage();
};

const handleExport = async () => {
  if (!configStore.currentProjectId) {
    showMessage('Please select a project first', 'error');
    return;
  }
  
  try {
    const result = await configStore.exportConfigs(configStore.currentProjectId);
    if (result.success) {
      showMessage('Configurations exported successfully!', 'success');
    } else {
      showMessage(result.error || 'Export failed', 'error');
    }
  } catch (error: any) {
    showMessage(error.message || 'Export failed', 'error');
  }
};

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  
  if (!file) return;
  
  selectedFile.value = file;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const content = e.target?.result as string;
      const data = JSON.parse(content);
      
      if (Array.isArray(data)) {
        filePreview.value = data;
        showMessage(`File loaded: ${data.length} configurations found`, 'success');
      } else {
        showMessage('Invalid file format: Expected array of configurations', 'error');
        clearFile();
      }
    } catch (error) {
      showMessage('Invalid JSON file', 'error');
      clearFile();
    }
  };
  
  reader.readAsText(file);
};

const handleImport = async () => {
  console.log('🔍 Import button clicked');
  console.log('🔍 Current project ID:', configStore.currentProjectId);
  
  if (!configStore.currentProjectId) {
    console.error('❌ No project ID selected');
    showMessage('Please select a project first', 'error');
    return;
  }
  
  if (!selectedFile.value || !filePreview.value.length) {
    showMessage('Please select a valid file first', 'error');
    return;
  }
  
  try {
    console.log('🔍 Importing with projectId:', configStore.currentProjectId);
    console.log('📤 Import data:', { configs: filePreview.value, options: importOptions, projectId: configStore.currentProjectId });
    
    const result = await configStore.importConfigs(filePreview.value, importOptions, configStore.currentProjectId);
    
    if (result.success) {
      const data = result.data;
      showMessage(
        `Import completed! Created: ${data.created}, Updated: ${data.updated}, Errors: ${data.errors.length}`,
        'success'
      );
      clearFile();
    } else {
      showMessage(result.error || 'Import failed', 'error');
    }
  } catch (error: any) {
    console.error('❌ Import error:', error);
    console.error('❌ Import error details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    
    let errorMessage = 'Import failed';
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    showMessage(errorMessage, 'error');
  }
};

const clearFile = () => {
  selectedFile.value = null;
  filePreview.value = [];
  if (fileInput.value) {
    fileInput.value.value = '';
  }
};

const showMessage = (text: string, type: 'success' | 'error') => {
  message.value = text;
  messageType.value = type;
  
  // Auto-hide success messages after 5 seconds
  if (type === 'success') {
    setTimeout(() => {
      clearMessage();
    }, 5000);
  }
};

const clearMessage = () => {
  message.value = '';
};
</script>

<style scoped>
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
  max-width: 800px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.modal-header h3 {
  color: #ffffff;
  margin: 0;
  font-size: 24px;
  font-weight: 600;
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

.modal-description {
  color: rgba(255, 255, 255, 0.7);
  margin: 0 0 15px 0;
  font-size: 14px;
  text-align: center;
}

.project-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 20px;
  padding: 10px 16px;
  background: rgba(79, 172, 254, 0.1);
  border: 1px solid rgba(79, 172, 254, 0.2);
  border-radius: 8px;
  color: #4facfe;
  font-size: 14px;
  font-weight: 500;
}

.project-icon {
  font-size: 16px;
}

.project-text {
  color: #4facfe;
}

.no-project-warning {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 20px;
  padding: 15px;
  background: rgba(255, 165, 0, 0.1);
  border: 1px solid rgba(255, 165, 0, 0.2);
  border-radius: 8px;
  color: #ffa500;
  font-size: 14px;
}

.warning-icon {
  font-size: 16px;
}

.warning-text {
  color: #ffa500;
}

.panel-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

@media (max-width: 768px) {
  .panel-content {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .modal {
    padding: 20px;
  }
}

.export-section,
.import-section {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.section-header {
  margin-bottom: 20px;
}

.section-header h4 {
  color: #ffffff;
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
}

.section-header p {
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
  font-size: 13px;
}

.export-actions,
.import-actions {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.btn-export,
.btn-import {
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
}

.btn-export {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

.btn-export:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-import {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: #ffffff;
}

.btn-import:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(79, 172, 254, 0.4);
}

.btn-export:disabled,
.btn-import:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid #ffffff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.export-info {
  text-align: center;
}

.info-text {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
}

.file-input-wrapper {
  position: relative;
}

.file-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.file-input-label {
  display: block;
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.1);
  border: 2px dashed rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.8);
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  font-weight: 500;
}

.file-input-label:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.5);
  color: #ffffff;
}

.import-options {
  margin-top: 10px;
}

.checkbox-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.checkbox {
  width: 16px;
  height: 16px;
  accent-color: #4facfe;
}

.checkbox-label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
}

.file-preview {
  margin-top: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  padding: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.preview-header h5 {
  color: #ffffff;
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.btn-clear {
  background: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
  border: 1px solid rgba(255, 107, 107, 0.3);
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-clear:hover {
  background: rgba(255, 107, 107, 0.3);
}

.preview-info {
  display: flex;
  gap: 20px;
  margin-bottom: 10px;
}

.preview-item {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
}

.preview-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.preview-config {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 4px;
  font-size: 11px;
}

.config-key {
  color: #ffffff;
  font-weight: 600;
  min-width: 80px;
}

.config-value {
  color: #4facfe;
  flex: 1;
}

.config-overrides {
  color: rgba(255, 255, 255, 0.5);
  font-size: 10px;
}

.preview-more {
  color: rgba(255, 255, 255, 0.5);
  font-size: 11px;
  font-style: italic;
  text-align: center;
  padding: 4px;
}

.message {
  position: fixed;
  top: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.9);
  border-radius: 8px;
  padding: 15px 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 400px;
  z-index: 1001;
  animation: slideIn 0.3s ease;
}

.message.success {
  border-left: 4px solid #4caf50;
}

.message.error {
  border-left: 4px solid #f44336;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.message-icon {
  font-size: 16px;
}

.message-text {
  color: #ffffff;
  font-size: 14px;
  flex: 1;
}

.btn-close-message {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  font-size: 18px;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.3s ease;
}

.btn-close-message:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}
</style> 
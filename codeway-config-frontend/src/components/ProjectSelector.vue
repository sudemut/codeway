<template>
  <div class="project-selector">
    <div class="selector-container">
      <label for="project-select" class="selector-label">
        <span class="label-icon">📁</span>
        Project
      </label>
      <select 
        id="project-select"
        v-model="selectedProjectId" 
        @change="handleProjectChange"
        class="project-select"
        :disabled="loading"
      >
        <option value="" disabled>Select a project</option>
        <option 
          v-for="project in projects" 
          :key="project.id" 
          :value="project.id"
        >
          {{ project.name }}
        </option>
      </select>
      
      <button 
        @click="refreshProjects" 
        class="refresh-btn"
        :disabled="loading"
        :title="loading ? 'Loading...' : 'Refresh projects'"
      >
        <span v-if="loading" class="refresh-spinner">⟳</span>
        <span v-else>⟳</span>
      </button>
      
      <button 
        @click="showAddProjectModal = true" 
        class="add-btn"
        :title="'Add new project'"
      >
        <span>+</span>
      </button>
      
      <button 
        @click="deleteCurrentProject" 
        class="delete-btn"
        :disabled="!selectedProjectId || loading"
        :title="selectedProjectId ? 'Delete current project' : 'Select a project to delete'"
      >
        <span>🗑️</span>
      </button>
    </div>
    
    <!-- Project Info -->
    <div v-if="selectedProjectId && currentProject" class="project-info">
      <div class="project-details">
        <span class="project-name">{{ currentProject.name }}</span>
        <span class="project-id">ID: {{ currentProject.id }}</span>
      </div>
    </div>
    
    <!-- Error Message -->
    <div v-if="error" class="error-message">
      <span class="error-icon">⚠️</span>
      {{ error }}
      <button @click="refreshProjects" class="retry-btn">Retry</button>
    </div>
    
    <!-- Add Project Modal -->
    <div v-if="showAddProjectModal" class="modal-overlay" @click="showAddProjectModal = false">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>Add New Project</h3>
          <button @click="showAddProjectModal = false" class="modal-close">×</button>
        </div>
        
        <form @submit.prevent="addNewProject" class="add-project-form">
          <div class="form-group">
            <label for="project-name">Project Name</label>
            <input 
              id="project-name"
              v-model="newProjectName" 
              type="text" 
              required
              placeholder="Enter project name"
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label for="project-description">Description (Optional)</label>
            <textarea 
              id="project-description"
              v-model="newProjectDescription" 
              placeholder="Enter project description"
              class="form-textarea"
              rows="3"
            ></textarea>
          </div>
          
          <div class="form-actions">
            <button type="button" @click="showAddProjectModal = false" class="cancel-btn">
              Cancel
            </button>
            <button type="submit" class="submit-btn" :disabled="!newProjectName.trim() || addingProject">
              {{ addingProject ? 'Adding...' : 'Add Project' }}
            </button>
          </div>
        </form>
      </div>
    </div>
    
    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="showDeleteModal = false">
      <div class="modal delete-modal" @click.stop>
        <div class="modal-header">
          <h3>Delete Project</h3>
          <button @click="showDeleteModal = false" class="modal-close">×</button>
        </div>
        
        <div class="delete-content">
          <div class="warning-icon">⚠️</div>
          <p>Are you sure you want to delete <strong>{{ currentProject?.name }}</strong>?</p>
          <p class="warning-text">This action cannot be undone and will remove all project configurations.</p>
        </div>
        
        <div class="form-actions">
          <button @click="showDeleteModal = false" class="cancel-btn">
            Cancel
          </button>
          <button @click="confirmDeleteProject" class="delete-confirm-btn" :disabled="deletingProject">
            {{ deletingProject ? 'Deleting...' : 'Delete Project' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useConfigStore } from '@/stores/config';

interface Project {
  id: string;
  name: string;
  description?: string;
}

const configStore = useConfigStore();

const projects = ref<Project[]>([
  { id: 'project-1', name: 'Retake – AI Photo Editor' },
  { id: 'project-2', name: 'Learna – AI English Tutor' },
  { id: 'project-3', name: 'Wonder – AI Art Generator' },
  { id: 'project-4', name: 'Chat & Ask AI' }
]);

const selectedProjectId = ref<string>('');
const loading = ref(false);
const error = ref<string | null>(null);
const showAddProjectModal = ref(false);
const showDeleteModal = ref(false);
const newProjectName = ref('');
const newProjectDescription = ref('');
const addingProject = ref(false);
const deletingProject = ref(false);

const currentProject = computed(() => {
  return projects.value.find(p => p.id === selectedProjectId.value);
});

const handleProjectChange = async () => {
  if (!selectedProjectId.value) return;
  
  try {
    loading.value = true;
    error.value = null;
    
    console.log('🔍 Changing project to:', selectedProjectId.value);
    
    // Set the current project ID in the store
    configStore.setCurrentProjectId(selectedProjectId.value);
    
    console.log('✅ Project ID set in store:', configStore.currentProjectId);
    
    // Fetch configs for the selected project
    await configStore.fetchConfigs(selectedProjectId.value);
    
    console.log('✅ Project changed to:', selectedProjectId.value);
  } catch (err: any) {
    console.error('❌ Failed to change project:', err);
    error.value = err.message || 'Failed to load project configurations';
  } finally {
    loading.value = false;
  }
};

const refreshProjects = async () => {
  try {
    loading.value = true;
    error.value = null;
    
    // In a real application, you would fetch projects from an API
    // For now, we'll simulate a delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Simulate refreshing projects (in real app, this would be an API call)
    console.log('🔄 Refreshing projects...');
    
  } catch (err: any) {
    console.error('❌ Failed to refresh projects:', err);
    error.value = err.message || 'Failed to refresh projects';
  } finally {
    loading.value = false;
  }
};

const addNewProject = async () => {
  if (!newProjectName.value.trim()) return;
  
  try {
    addingProject.value = true;
    error.value = null;
    
    // Generate a new project ID
    const newProjectId = `project-${Date.now()}`;
    
    // Create new project object
    const newProject: Project = {
      id: newProjectId,
      name: newProjectName.value.trim(),
      description: newProjectDescription.value.trim() || undefined
    };
    
    // Add to projects array
    projects.value.push(newProject);
    
    // Select the new project
    selectedProjectId.value = newProjectId;
    await handleProjectChange();
    
    // Reset form
    newProjectName.value = '';
    newProjectDescription.value = '';
    showAddProjectModal.value = false;
    
    console.log('✅ New project added:', newProject);
  } catch (err: any) {
    console.error('❌ Failed to add project:', err);
    error.value = err.message || 'Failed to add project';
  } finally {
    addingProject.value = false;
  }
};

const deleteCurrentProject = () => {
  if (!selectedProjectId.value || !currentProject.value) return;
  showDeleteModal.value = true;
};

const confirmDeleteProject = async () => {
  if (!selectedProjectId.value || !currentProject.value) return;
  
  try {
    deletingProject.value = true;
    error.value = null;
    
    // Remove project from array
    const projectIndex = projects.value.findIndex(p => p.id === selectedProjectId.value);
    if (projectIndex !== -1) {
      projects.value.splice(projectIndex, 1);
    }
    
    // Clear selection if no projects left
    if (projects.value.length === 0) {
      selectedProjectId.value = '';
    } else {
      // Select first available project
      selectedProjectId.value = projects.value[0].id;
      await handleProjectChange();
    }
    
    showDeleteModal.value = false;
    
    console.log('✅ Project deleted:', currentProject.value?.name);
  } catch (err: any) {
    console.error('❌ Failed to delete project:', err);
    error.value = err.message || 'Failed to delete project';
  } finally {
    deletingProject.value = false;
  }
};

// Watch for changes in the store's current project ID
watch(() => configStore.currentProjectId, (newProjectId) => {
  if (newProjectId && newProjectId !== selectedProjectId.value) {
    selectedProjectId.value = newProjectId;
  }
});

onMounted(() => {
  // Set default project if none is selected
  if (!selectedProjectId.value && projects.value.length > 0) {
    selectedProjectId.value = projects.value[0].id;
    handleProjectChange();
  }
});
</script>

<style scoped>
.project-selector {
  margin-bottom: 20px;
}

.selector-container {
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 12px 16px;
}

.selector-label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 500;
  font-size: 14px;
  white-space: nowrap;
}

.label-icon {
  font-size: 16px;
}

.project-select {
  flex: 1;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  padding: 8px 12px;
  color: #ffffff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

/* Improve dropdown option contrast */
.project-select option {
  background: #1a1a2e;
  color: #ffffff;
  padding: 8px 12px;
}

.project-select option:hover {
  background: #2d1b69;
}

.project-select option:checked {
  background: #4facfe;
  color: #ffffff;
}

.project-select:focus {
  outline: none;
  border-color: #ff6b6b;
  background: rgba(255, 255, 255, 0.15);
}

.project-select:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.refresh-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  padding: 8px 12px;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
}

.refresh-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.add-btn, .delete-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  padding: 8px 12px;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
}

.add-btn:hover:not(:disabled) {
  background: rgba(76, 175, 80, 0.2);
  color: #4caf50;
  border-color: rgba(76, 175, 80, 0.3);
}

.delete-btn:hover:not(:disabled) {
  background: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
  border-color: rgba(255, 107, 107, 0.3);
}

.delete-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.refresh-spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.project-info {
  margin-top: 12px;
  padding: 12px 16px;
  background: rgba(79, 172, 254, 0.1);
  border: 1px solid rgba(79, 172, 254, 0.2);
  border-radius: 6px;
}

.project-details {
  display: flex;
  align-items: center;
  gap: 12px;
}

.project-name {
  color: #4facfe;
  font-weight: 600;
  font-size: 14px;
}

.project-id {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
  font-family: monospace;
}

.error-message {
  margin-top: 12px;
  padding: 12px 16px;
  background: rgba(255, 107, 107, 0.1);
  border: 1px solid rgba(255, 107, 107, 0.2);
  border-radius: 6px;
  color: #ff6b6b;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.error-icon {
  font-size: 16px;
}

.retry-btn {
  margin-left: auto;
  background: rgba(255, 107, 107, 0.2);
  border: 1px solid rgba(255, 107, 107, 0.3);
  border-radius: 4px;
  padding: 4px 8px;
  color: #ff6b6b;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.retry-btn:hover {
  background: rgba(255, 107, 107, 0.3);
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
  font-size: 20px;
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

.add-project-form {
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
  color: rgba(255, 255, 255, 0.9);
  font-weight: 500;
  font-size: 14px;
}

.form-input, .form-textarea {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  padding: 12px;
  color: #ffffff;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-input:focus, .form-textarea:focus {
  outline: none;
  border-color: #4facfe;
  background: rgba(255, 255, 255, 0.15);
}

.form-textarea {
  resize: vertical;
  min-height: 80px;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 10px;
}

.cancel-btn, .submit-btn, .delete-confirm-btn {
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
}

.cancel-btn {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.cancel-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
}

.submit-btn {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  color: #ffffff;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.delete-confirm-btn {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
  color: #ffffff;
}

.delete-confirm-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
}

.delete-confirm-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.delete-modal {
  max-width: 400px;
}

.delete-content {
  text-align: center;
  margin-bottom: 20px;
}

.warning-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.delete-content p {
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 8px;
  line-height: 1.5;
}

.warning-text {
  color: rgba(255, 107, 107, 0.8);
  font-size: 13px;
}

@media (max-width: 768px) {
  .selector-container {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  
  .project-select {
    width: 100%;
  }
  
  .project-details {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  
  .modal {
    margin: 20px;
    padding: 20px;
  }
  
  .form-actions {
    flex-direction: column;
  }
}
</style> 
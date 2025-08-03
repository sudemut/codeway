import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { configService } from '@/services/api';

export interface Config {
  id: string;
  key: string;
  value: string;
  description: string;
  version: number;
  projectId: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy?: string;
  countryOverrides?: Record<string, string>;
}

export const useConfigStore = defineStore('config', () => {
  const configs = ref<Config[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const currentProjectId = ref<string | undefined>(undefined);

  const sortedConfigs = computed(() => {
    return [...configs.value].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  });

  // Set current project ID
  const setCurrentProjectId = (projectId: string | undefined) => {
    console.log('🔍 Setting current project ID:', projectId);
    currentProjectId.value = projectId;
    console.log('✅ Current project ID set to:', currentProjectId.value);
  };

  // Fetch all configs for current project
  const fetchConfigs = async (projectId?: string) => {
    loading.value = true;
    error.value = null;
    try {
      const targetProjectId = projectId || currentProjectId.value;
      if (!targetProjectId) {
        throw new Error('Project ID is required');
      }
      
      const response = await configService.getConfigs(targetProjectId);
      configs.value = response.data;
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch configs';
    } finally {
      loading.value = false;
    }
  };

  // Create new config
  const createConfig = async (config: { key: string; value: string; description: string }, projectId?: string) => {
    loading.value = true;
    error.value = null;
    try {
      const targetProjectId = projectId || currentProjectId.value;
      console.log('🔍 Creating config with:', { config, targetProjectId });
      
      if (!targetProjectId) {
        throw new Error('Project ID is required');
      }
      
      const configWithProjectId = { ...config, projectId: targetProjectId };
      console.log('📤 Sending to API:', configWithProjectId);
      
      const response = await configService.createConfig(configWithProjectId);
      console.log('✅ API Response:', response);
      await fetchConfigs(targetProjectId); // Refresh the list
      return { success: true, data: response.data };
    } catch (err: any) {
      // Handle duplicate key error specifically
      if (err.response?.status === 409) {
        const errorData = err.response.data;
        return { 
          success: false, 
          error: errorData.error || 'Configuration key already exists in this project',
          duplicateKey: true,
          existingConfig: errorData.existingConfig
        };
      }
      error.value = err.message || 'Failed to create config';
      return { success: false, error: error.value };
    } finally {
      loading.value = false;
    }
  };

  // Check if config key exists
  const checkConfigKeyExists = async (key: string, projectId?: string) => {
    try {
      const targetProjectId = projectId || currentProjectId.value;
      if (!targetProjectId) {
        throw new Error('Project ID is required');
      }
      
      const response = await configService.checkConfigKeyExists(key, targetProjectId);
      return { success: true, exists: response.exists, config: response.config };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to check config key' };
    }
  };

  // Update config with conflict prevention
  const updateConfig = async (key: string, config: { value: string; description: string; version: number }, projectId?: string) => {
    loading.value = true;
    error.value = null;
    try {
      const targetProjectId = projectId || currentProjectId.value;
      if (!targetProjectId) {
        throw new Error('Project ID is required');
      }
      
      // First check for conflicts
      const conflictCheck = await checkConflict(key, config.version, targetProjectId);
      
      if (conflictCheck.hasConflict) {
        // Conflict detected - refresh data and return conflict info
        await fetchConfigs(targetProjectId);
        return { 
          success: false, 
          error: 'This configuration was modified by another user. Please refresh and try again.',
          hasConflict: true,
          currentVersion: conflictCheck.currentVersion
        };
      }

      // No conflict - proceed with update
      const response = await configService.updateConfig(key, config, targetProjectId);
      await fetchConfigs(targetProjectId); // Refresh the list
      return { success: true, data: response.data };
    } catch (err: any) {
      // Handle 409 Conflict response from server
      if (err.response?.status === 409) {
        const targetProjectId = projectId || currentProjectId.value;
        await fetchConfigs(targetProjectId); // Refresh data
        return { 
          success: false, 
          error: 'This configuration was modified by another user. Please refresh and try again.',
          hasConflict: true
        };
      }
      
      error.value = err.message || 'Failed to update config';
      return { success: false, error: error.value };
    } finally {
      loading.value = false;
    }
  };

  // Delete config
  const deleteConfig = async (key: string, projectId?: string) => {
    loading.value = true;
    error.value = null;
    try {
      const targetProjectId = projectId || currentProjectId.value;
      if (!targetProjectId) {
        throw new Error('Project ID is required');
      }
      
      console.log('🗑️ Frontend: Deleting config:', key, 'from project:', targetProjectId);
      const response = await configService.deleteConfig(key, targetProjectId);
      console.log('🗑️ Frontend: Delete response:', response);
      await fetchConfigs(targetProjectId); // Refresh the list
      return { success: true };
    } catch (err: any) {
      console.error('❌ Frontend: Delete error:', err);
      error.value = err.message || 'Failed to delete config';
      return { success: false, error: error.value };
    } finally {
      loading.value = false;
    }
  };

  // Check for conflicts
  const checkConflict = async (key: string, version: number, projectId?: string) => {
    try {
      const targetProjectId = projectId || currentProjectId.value;
      if (!targetProjectId) {
        throw new Error('Project ID is required');
      }
      
      const response = await configService.checkConflict(key, version, targetProjectId);
      return response.data;
    } catch (err: any) {
      return { hasConflict: false, currentVersion: null };
    }
  };

  // Update country override with conflict prevention
  const updateCountryOverride = async (key: string, country: string, value: string, projectId?: string) => {
    loading.value = true;
    error.value = null;
    try {
      const targetProjectId = projectId || currentProjectId.value;
      if (!targetProjectId) {
        throw new Error('Project ID is required');
      }
      
      const response = await configService.updateCountryOverride(key, country, value, targetProjectId);
      await fetchConfigs(targetProjectId); // Refresh the list
      return { success: true, data: response.data };
    } catch (err: any) {
      error.value = err.message || 'Failed to update country override';
      return { success: false, error: error.value };
    } finally {
      loading.value = false;
    }
  };

  // Delete country override
  const deleteCountryOverride = async (key: string, country: string, projectId?: string) => {
    loading.value = true;
    error.value = null;
    try {
      const targetProjectId = projectId || currentProjectId.value;
      if (!targetProjectId) {
        throw new Error('Project ID is required');
      }
      
      await configService.deleteCountryOverride(key, country, targetProjectId);
      await fetchConfigs(targetProjectId); // Refresh the list
      return { success: true };
    } catch (err: any) {
      error.value = err.message || 'Failed to delete country override';
      return { success: false, error: error.value };
    } finally {
      loading.value = false;
    }
  };

  // Get config revisions
  const getConfigRevisions = async (key: string, projectId?: string) => {
    try {
      const targetProjectId = projectId || currentProjectId.value;
      if (!targetProjectId) {
        throw new Error('Project ID is required');
      }
      
      const response = await configService.getConfigRevisions(key, targetProjectId);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to fetch revisions' };
    }
  };

  // Revert to specific version
  const revertToVersion = async (key: string, version: number, projectId?: string) => {
    loading.value = true;
    error.value = null;
    try {
      const targetProjectId = projectId || currentProjectId.value;
      if (!targetProjectId) {
        throw new Error('Project ID is required');
      }
      
      const response = await configService.revertToVersion(key, version, targetProjectId);
      await fetchConfigs(targetProjectId); // Refresh the list
      return { success: true, data: response.data };
    } catch (err: any) {
      error.value = err.message || 'Failed to revert config';
      return { success: false, error: error.value };
    } finally {
      loading.value = false;
    }
  };

  // Export all configs as JSON
  const exportConfigs = async (projectId?: string) => {
    loading.value = true;
    error.value = null;
    try {
      const targetProjectId = projectId || currentProjectId.value;
      if (!targetProjectId) {
        throw new Error('Project ID is required');
      }
      
      const response = await configService.exportConfigs(targetProjectId);
      
      // Create and download the file
      const dataStr = JSON.stringify(response.data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      
      const link = document.createElement('a');
      link.href = URL.createObjectURL(dataBlob);
      link.download = `configs-export-${targetProjectId}-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      
      return { success: true, data: response.data };
    } catch (err: any) {
      error.value = err.message || 'Failed to export configs';
      return { success: false, error: error.value };
    } finally {
      loading.value = false;
    }
  };

  // Import configs from JSON
  const importConfigs = async (configs: any[], options: { updateExisting?: boolean } = {}, projectId?: string) => {
    loading.value = true;
    error.value = null;
    try {
      const targetProjectId = projectId || currentProjectId.value;
      if (!targetProjectId) {
        throw new Error('Project ID is required');
      }
      
      const response = await configService.importConfigs(configs, options, targetProjectId);
      await fetchConfigs(targetProjectId); // Refresh the list
      return { success: true, data: response.data };
    } catch (err: any) {
      error.value = err.message || 'Failed to import configs';
      return { success: false, error: error.value };
    } finally {
      loading.value = false;
    }
  };

  return {
    configs,
    sortedConfigs,
    loading,
    error,
    currentProjectId,
    setCurrentProjectId,
    fetchConfigs,
    createConfig,
    checkConfigKeyExists,
    updateConfig,
    deleteConfig,
    checkConflict,
    updateCountryOverride,
    deleteCountryOverride,
    getConfigRevisions,
    revertToVersion,
    exportConfigs,
    importConfigs
  };
}); 
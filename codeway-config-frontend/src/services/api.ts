import axios from 'axios';
import { auth } from '@/firebase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

console.log('🔍 API Base URL:', API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 saniye timeout
});

// Request interceptor - Firebase token ekle
api.interceptors.request.use(async (config) => {
  console.log('🚀 API Request:', config.method?.toUpperCase(), config.url);
  
  const user = auth.currentUser;
  if (user) {
    try {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
      
      // Token'ı localStorage'a kaydet (debug için)
      localStorage.setItem('firebase_token', token);
      console.log('✅ Firebase token added to request and stored in localStorage');
    } catch (error) {
      console.error('❌ Firebase token error:', error);
    }
  } else {
    console.log('⚠️ No Firebase user found');
    // Kullanıcı yoksa localStorage'dan token'ı temizle
    localStorage.removeItem('firebase_token');
  }
  
  return config;
}, (error) => {
  console.error('❌ Request interceptor error:', error);
  return Promise.reject(error);
});

// Response interceptor - Error handling
api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('❌ API Error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      message: error.message,
      code: error.code,
      data: error.response?.data
    });
    
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      console.log('🔄 Redirecting to login due to 401');
      window.location.href = '/signin';
    }
    
    if (error.code === 'ECONNREFUSED') {
      console.error('🔌 Backend server is not running or not accessible');
    }
    
    if (error.code === 'NETWORK_ERROR') {
      console.error('🌐 Network error - check your internet connection');
    }
    
    return Promise.reject(error);
  }
);

export const configService = {
  // Get all configs for admin panel
  async getConfigs(projectId: string) {
    const response = await api.get('/config/admin', {
      params: { projectId },
      headers: { 'x-project-id': projectId }
    });
    return response.data;
  },

  // Create new config
  async createConfig(config: { key: string; value: string; description: string; projectId: string }) {
    console.log('🔍 createConfig called with:', config);
    console.log('📤 Request headers:', { 'x-project-id': config.projectId });
    
    const response = await api.post('/config', config, {
      headers: { 'x-project-id': config.projectId }
    });
    console.log('✅ createConfig response:', response.data);
    return response.data;
  },

  // Check if config key exists
  async checkConfigKeyExists(key: string, projectId: string) {
    const response = await api.get(`/config/${key}/exists`, {
      params: { projectId },
      headers: { 'x-project-id': projectId }
    });
    return response.data;
  },

  // Update config
  async updateConfig(key: string, config: { value: string; description: string; version: number }, projectId: string) {
    console.log('🔍 updateConfig called with:', { key, config, projectId });
    console.log('📤 Request body:', { ...config, projectId });
    console.log('📤 Request headers:', { 'x-project-id': projectId });
    
    const response = await api.put(`/config/${key}`, { ...config, projectId }, {
      headers: { 'x-project-id': projectId }
    });
    console.log('✅ updateConfig response:', response.data);
    return response.data;
  },

  // Delete config
  async deleteConfig(key: string, projectId: string) {
    const response = await api.delete(`/config/${key}`, {
      params: { projectId },
      headers: { 'x-project-id': projectId }
    });
    return response.data;
  },

  // Check for conflicts
  async checkConflict(key: string, version: number, projectId: string) {
    const response = await api.get(`/config/${key}/conflict-check`, {
      params: { version, projectId },
      headers: { 'x-project-id': projectId }
    });
    return response.data;
  },

  // Country override
  async updateCountryOverride(key: string, country: string, value: string, projectId: string) {
    const response = await api.put(`/config/${key}/country/${country}`, { value }, {
      params: { projectId },
      headers: { 'x-project-id': projectId }
    });
    return response.data;
  },

  // Delete country override
  async deleteCountryOverride(key: string, country: string, projectId: string) {
    const response = await api.delete(`/config/${key}/country/${country}`, {
      params: { projectId },
      headers: { 'x-project-id': projectId }
    });
    return response.data;
  },

  // Get config revisions
  async getConfigRevisions(key: string, projectId: string) {
    const response = await api.get(`/config/${key}/revisions`, {
      params: { projectId },
      headers: { 'x-project-id': projectId }
    });
    return response.data;
  },

  // Revert to specific version
  async revertToVersion(key: string, version: number, projectId: string) {
    const response = await api.post(`/config/${key}/revert`, { version, projectId }, {
      headers: { 'x-project-id': projectId }
    });
    return response.data;
  },

  // Export all configs as JSON
  async exportConfigs(projectId: string) {
    const response = await api.get('/config/export', {
      params: { projectId },
      headers: { 'x-project-id': projectId }
    });
    return response.data;
  },

  // Import configs from JSON
  async importConfigs(configs: any[], options: { updateExisting?: boolean } = {}, projectId: string) {
    console.log('🔍 API importConfigs called with:', { configs: configs.length, options, projectId });
    
    const requestBody = {
      configs,
      options,
      projectId
    };
    
    console.log('📤 Request body:', requestBody);
    console.log('📤 Request headers:', { 'x-project-id': projectId });
    
    const response = await api.post('/config/import', requestBody, {
      headers: { 'x-project-id': projectId }
    });
    
    console.log('✅ Import response:', response.data);
    return response.data;
  }
};

export default api; 
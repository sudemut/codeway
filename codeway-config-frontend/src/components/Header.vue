<template>
  <header class="header">
    <div class="header-content">
      <!-- Logo -->
      <div class="logo">
        <img src="/android-chrome-192x192.png" alt="Codeway Logo" class="logo-image" />
      </div>

      <!-- User Menu -->
      <div class="user-menu">
        <!-- Export/Import Button -->
        <button @click="openExportImport" class="export-import-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M7 10L12 15L17 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M12 15V3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          Export/Import
        </button>
        
        <div class="user-icon" @click="toggleDropdown">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V20H20V18C20 15.34 14.67 14 12 14Z" fill="currentColor"/>
          </svg>
          <svg class="dropdown-arrow" width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 4L6 8L10 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        
        <!-- Dropdown Menu -->
        <div v-if="showDropdown" class="dropdown-menu">
          <div class="dropdown-item" @click="handleSignOut">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M16 17L21 12L16 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M21 12H9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Sign Out
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const showDropdown = ref(false);

const emit = defineEmits<{
  openExportImport: []
}>();

const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value;
};

const openExportImport = () => {
  emit('openExportImport');
};

const handleSignOut = async () => {
  await authStore.signOut();
  router.push('/signin');
  showDropdown.value = false;
};

// Close dropdown when clicking outside
const closeDropdown = (event: Event) => {
  const target = event.target as HTMLElement;
  if (!target.closest('.user-menu')) {
    showDropdown.value = false;
  }
};

// Add event listener
if (typeof window !== 'undefined') {
  document.addEventListener('click', closeDropdown);
}
</script>

<style scoped>
.header {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  padding: 20px 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
}

.logo-image {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.logo-image:hover {
  transform: scale(1.05);
}

.user-menu {
  position: relative;
  display: flex;
  align-items: center;
  gap: 15px;
}

.export-import-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.export-import-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.export-import-btn svg {
  width: 16px;
  height: 16px;
}

.user-icon {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #ffffff;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 8px;
  transition: background-color 0.3s ease;
}

.user-icon:hover {
  background: rgba(255, 255, 255, 0.1);
}

.dropdown-arrow {
  transition: transform 0.3s ease;
}

.user-menu:hover .dropdown-arrow {
  transform: rotate(180deg);
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  min-width: 150px;
  overflow: hidden;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: #333;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.dropdown-item:hover {
  background: rgba(0, 0, 0, 0.05);
}

.dropdown-item svg {
  color: #666;
}

@media (max-width: 768px) {
  .header-content {
    padding: 0 15px;
  }
  
  .export-import-btn {
    padding: 6px 12px;
    font-size: 12px;
    gap: 6px;
  }
  
  .export-import-btn svg {
    width: 14px;
    height: 14px;
  }
  
  .user-icon {
    padding: 6px 10px;
  }
}

@media (max-width: 480px) {
  .header-content {
    padding: 0 10px;
  }
  
  .export-import-btn {
    padding: 5px 10px;
    font-size: 11px;
    gap: 4px;
  }
  
  .export-import-btn svg {
    width: 12px;
    height: 12px;
  }
  
  .logo-image {
    width: 35px;
    height: 35px;
  }
}
</style> 
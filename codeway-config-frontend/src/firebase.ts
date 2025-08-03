import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAXVK7ikPUNkT3KWRsnOL1p_fP48ILYIHg",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "codeway-cabd2.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "codeway-cabd2",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "codeway-cabd2.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "962213738517",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:962213738517:web:c3a7d841a0f0114289b61c"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app; 
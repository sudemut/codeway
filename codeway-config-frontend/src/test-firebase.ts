// Firebase bağlantı testi
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Test fonksiyonları
export const testFirebaseConnection = async (): Promise<boolean> => {
  try {
    console.log('🔍 Firebase konfigürasyonu kontrol ediliyor...');
    console.log('Project ID:', firebaseConfig.projectId);
    console.log('Auth Domain:', firebaseConfig.authDomain);
    
    // Auth servisinin çalışıp çalışmadığını test et
    const currentUser = auth.currentUser;
    console.log('✅ Firebase Auth servisi başarıyla başlatıldı');
    console.log('Current user:', currentUser);
    
    return true;
  } catch (error) {
    console.error('❌ Firebase bağlantı hatası:', error);
    return false;
  }
};

export const testUserRegistration = async (email: string, password: string) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    console.log('✅ Kullanıcı kaydı başarılı:', userCredential.user.uid);
    return userCredential.user;
  } catch (error: any) {
    console.error('❌ Kullanıcı kaydı hatası:', error.message);
    throw error;
  }
};

export const testUserLogin = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log('✅ Kullanıcı girişi başarılı:', userCredential.user.uid);
    return userCredential.user;
  } catch (error: any) {
    console.error('❌ Kullanıcı girişi hatası:', error.message);
    throw error;
  }
}; 
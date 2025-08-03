const admin = require('firebase-admin');
const path = require('path');

let db, auth;
let hasFirebaseCredentials = false;

// Try JSON file first (recommended for Docker)
try {
  const serviceAccountPath = path.join(__dirname, '../../firebase-service-account.json');
  
  // Firebase Admin SDK'yı JSON dosyası ile initialize et
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccountPath),
      projectId: process.env.FIREBASE_PROJECT_ID || 'codeway-cabd2'
    });
  }

  db = admin.firestore();
  auth = admin.auth();
  hasFirebaseCredentials = true;
  console.log('✅ Firebase initialized successfully with JSON file');
} catch (error) {
  console.log('⚠️ Firebase initialization with JSON file failed, trying environment variables:', error.message);
  
  // Fall back to environment variables
  hasFirebaseCredentials = process.env.FIREBASE_PROJECT_ID && 
                          process.env.FIREBASE_PRIVATE_KEY && 
                          process.env.FIREBASE_CLIENT_EMAIL &&
                          process.env.FIREBASE_PROJECT_ID !== '' &&
                          process.env.FIREBASE_PRIVATE_KEY !== '' &&
                          process.env.FIREBASE_CLIENT_EMAIL !== '';

  if (hasFirebaseCredentials) {
    try {
      const serviceAccount = {
        type: "service_account",
        project_id: process.env.FIREBASE_PROJECT_ID,
        private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
        private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        client_email: process.env.FIREBASE_CLIENT_EMAIL,
        client_id: process.env.FIREBASE_CLIENT_ID,
        auth_uri: process.env.FIREBASE_AUTH_URI,
        token_uri: process.env.FIREBASE_TOKEN_URI,
        auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
        client_x509_cert_url: `https://www.googleapis.com/robot/v1/metadata/x509/${process.env.FIREBASE_CLIENT_EMAIL}`
      };

      // Firebase Admin SDK'yı initialize et
      if (!admin.apps.length) {
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          projectId: process.env.FIREBASE_PROJECT_ID
        });
      }

      db = admin.firestore();
      auth = admin.auth();
      console.log('✅ Firebase initialized successfully with environment variables');
    } catch (envError) {
      console.log('❌ Firebase initialization failed:', envError.message);
      throw new Error('Firebase initialization failed. Please check your credentials.');
    }
  } else {
    console.log('❌ Firebase credentials not provided. Please set up Firebase credentials.');
    throw new Error('Firebase credentials not provided. Please check your configuration.');
  }
}

module.exports = { admin, db, auth };

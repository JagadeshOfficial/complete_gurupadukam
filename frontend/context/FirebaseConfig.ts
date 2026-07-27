import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getAnalytics, Analytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

let app;
let authInstance = null;
let analyticsInstance: Analytics | null = null;
let isConfigured = false;

if (firebaseConfig.apiKey) {
  try {
    app = initializeApp(firebaseConfig);
    authInstance = getAuth(app);
    isConfigured = true;
    console.log("✦ Firebase initialized successfully for Phone Auth ✦");
    
    if (typeof window !== 'undefined' && firebaseConfig.measurementId) {
      analyticsInstance = getAnalytics(app);
      console.log("✦ Firebase Analytics initialized successfully ✦");
    }
  } catch (error) {
    console.error("Error initializing Firebase:", error);
  }
} else {
  console.warn("Firebase configuration keys are missing. Falling back to local authentication simulation.");
}

export const isFirebaseConfigured = isConfigured;
export const auth = authInstance;
export const analytics = analyticsInstance;
export { app };

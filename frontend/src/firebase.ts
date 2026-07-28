import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCKZGTNgHsWFMATWWLnJYpwrni-E-RsA5A",
  authDomain: "gurupadukam-f0b17.firebaseapp.com",
  projectId: "gurupadukam-f0b17",
  storageBucket: "gurupadukam-f0b17.firebasestorage.app",
  messagingSenderId: "1012180683624",
  appId: "1:1012180683624:web:a8abad3ad3a9194b8be4dd",
  measurementId: "G-JP9ZYKJBEZ"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export default app;

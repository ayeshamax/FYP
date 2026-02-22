import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase configuration - Your actual config from Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyAadlQ83Fny-8h1bFX1b7iRANMWlknqX1s",
  authDomain: "deep-detect-app.firebaseapp.com",
  projectId: "deep-detect-app",
  storageBucket: "deep-detect-app.firebasestorage.app",
  messagingSenderId: "386029047947",
  appId: "1:386029047947:web:cf3507ae3a9efd76fd048e",
  measurementId: "G-XHKZ22VWXT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with React Native persistence
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
} catch (error) {
  // If initializeAuth fails, fall back to getAuth
  console.warn('initializeAuth failed, falling back to getAuth:', error);
  auth = getAuth(app);
}

// Initialize Firestore
const db = getFirestore(app);

export { auth, db };
export default app;

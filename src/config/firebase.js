import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBmaE6d0xCfN6T_xIYLm2nUUZNhVymgxQY",
  authDomain: "job-application-tracker-9ce5e.firebaseapp.com",
  projectId: "job-application-tracker-9ce5e",
  storageBucket: "job-application-tracker-9ce5e.firebasestorage.app",
  messagingSenderId: "1046616534722",
  appId: "1:1046616534722:web:f44efaa5cd0fc784b1155b",
};

// Initialize Firebase only if it hasn't been initialized yet
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore
const db = getFirestore(app);

export { app, db };

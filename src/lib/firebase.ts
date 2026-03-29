/**
 * Firebase initialisation for NEEL Cycle-Aware Lifestyle Companion.
 *
 * ⚠️  IMPORTANT: Replace the placeholder values below with your own
 *     Firebase project configuration.
 *
 *     1. Go to https://console.firebase.google.com/
 *     2. Select (or create) your project
 *     3. Project Settings → General → Your apps → Web app
 *     4. Copy the firebaseConfig object and paste it here
 */

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  enableIndexedDbPersistence,
} from 'firebase/firestore';

// TODO: Replace with your Firebase project config
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_AUTH_DOMAIN',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_STORAGE_BUCKET',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// Enable Firestore offline persistence for resilience
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code === 'failed-precondition') {
    // Multiple tabs open — persistence can only be enabled in one tab at a time
    console.warn('Firestore persistence unavailable: multiple tabs open.');
  } else if (err.code === 'unimplemented') {
    // Browser does not support persistence
    console.warn('Firestore persistence not supported in this browser.');
  }
});

export default app;

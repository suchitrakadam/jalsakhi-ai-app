'use client';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  projectId: "jalsakhi-ai",
  appId: "1:804875245427:web:e3bbf2f772466aaaf25706",
  storageBucket: "jalsakhi-ai.firebasestorage.app",
  apiKey: "AIzaSyDyOUDe-O-0nnn-yA-06yOE9U3s3quuXBY",
  authDomain: "jalsakhi-ai.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "804875245427"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };

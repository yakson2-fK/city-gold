// Import the functions you need from the SDKs you need
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
   authDomain: "citygold-e6823.firebaseapp.com",
  projectId: "citygold-e6823",
  storageBucket: "citygold-e6823.firebasestorage.app",
  messagingSenderId: "387252368733",
  appId: "1:387252368733:web:800a8ccf5a67399af2a4b4",
};

// Initialize Firebase
let app;
try {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }
} catch (error) {
  console.error("firebase initialization error", error);
  throw error;
}

// Get firestore db
const db = getFirestore(app);

// Initialize auth with AsyncStorage persistence
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export { app, db, auth };
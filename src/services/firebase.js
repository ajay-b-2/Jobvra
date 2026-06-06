import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDI_b1B5n6_fPjxNhOUmKHDMUq33VYpyKg",
  authDomain: "crm-data-e7511.firebaseapp.com",
  databaseURL: "https://crm-data-e7511-default-rtdb.firebaseio.com",
  projectId: "crm-data-e7511",
  storageBucket: "crm-data-e7511.firebasestorage.app",
  messagingSenderId: "545991868923",
  appId: "1:545991868923:web:c2de4f9dfb43cc66788b5e",
  measurementId: "G-32D90FE7VL"
};

let app;
let auth;
let db;
let storage;
let isFirebaseConfigured = false;

// Basic validation: check if the essential API key or project ID is missing
if (
  firebaseConfig.apiKey &&
  firebaseConfig.apiKey !== "your-api-key" &&
  firebaseConfig.apiKey.trim() !== ""
) {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
    console.log("Firebase initialized with new app.");
  } else {
    app = getApps()[0];
    console.log("Firebase app already exists, reusing.");
  }
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  isFirebaseConfigured = true;
} else {
  console.warn(
    "Firebase keys are missing or set to placeholder values. Authentication and Database features will run in Demo/Mock Mode."
  );
}

export { auth, db, storage, isFirebaseConfigured };

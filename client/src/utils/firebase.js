import { initializeApp, getApps, getApp } from "firebase/app";
import { getStorage } from "firebase/storage";

// Firebase configuration using environment variables
const firebaseConfig = {
  apiKey: "AIzaSyDJ4LM-Vj0_5LmEmjHI4gEahBuIwJB_64g",
  authDomain: "leipotrack.firebaseapp.com",
  projectId: "leipotrack",
  storageBucket: "leipotrack.appspot.com",
  messagingSenderId: "603148224363",
  appId: "1:603148224363:web:59e42bde85274950316e2e"
};

// Ensure Firebase is initialized only once
const firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const storage = getStorage(firebaseApp);

export { firebaseApp, storage };

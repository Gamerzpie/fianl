
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAHpk4Hsm5IfHsiNMuOadtfOsZmO2iKZpc",
  authDomain: "saverzone.firebaseapp.com",
  databaseURL: "https://saverzone-default-rtdb.firebaseio.com",
  projectId: "saverzone",
  storageBucket: "saverzone.firebasestorage.app",
  messagingSenderId: "637695674775",
  appId: "1:637695674775:web:eb1815b1788f6865c31cd2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Get a reference to the database service
export const db = getDatabase(app);

// Get a reference to the auth service
export const auth = getAuth(app);


// Firebase Configuration
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyCwUz6hAxs2pkKReQLCpH5IKCbIjWsEgD8",
  authDomain: "droptechify-42146.firebaseapp.com",
  projectId: "droptechify-42146",
  storageBucket: "droptechify-42146.firebasestorage.app",
  messagingSenderId: "686837470312",
  appId: "1:686837470312:web:e2cf13bffe9da5f1d157dd",
  measurementId: "G-XZZR31FJW4"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
const analytics = getAnalytics(app);

export { db, storage, collection, getDocs, addDoc, updateDoc, deleteDoc, doc, ref, uploadBytes, getDownloadURL };

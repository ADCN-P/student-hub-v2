import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBanpDZ_MgrqCxUcaqSJf2qxDSdeLB9H6Q",
  authDomain: "student-hub-v2-c5da8.firebaseapp.com",
  projectId: "student-hub-v2-c5da8",
  storageBucket: "student-hub-v2-c5da8.firebasestorage.app",
  messagingSenderId: "1079598775398",
  appId: "1:1079598775398:web:3f1543056c5c90b9af81a7"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
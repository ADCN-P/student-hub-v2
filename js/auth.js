import "./effects.js";
import { auth } from "./firebase-config.js";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

const area = document.getElementById("auth-area");
const provider = new GoogleAuthProvider();

function showSignedOut() {
  area.textContent = "";
  const btn = document.createElement("button");
  btn.className = "auth-btn";
  btn.textContent = "Sign in with Google";
  btn.addEventListener("click", () => {
    signInWithPopup(auth, provider).catch((error) => {
      alert("Sign-in did not work: " + error.message);
    });
  });
  area.appendChild(btn);
}

function showSignedIn(user) {
  area.textContent = "";

  const name = document.createElement("span");
  name.className = "user-name";
  name.textContent = user.displayName || "Student";

  const btn = document.createElement("button");
  btn.className = "auth-btn";
  btn.textContent = "Sign out";
  btn.addEventListener("click", () => signOut(auth));

  area.appendChild(name);
  area.appendChild(btn);
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    showSignedIn(user);
  } else {
    showSignedOut();
  }
});
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDZRVTP777yf3TgXisrv1jR5Cn1owr1DJs",
  authDomain: "signalcraft-codelab.firebaseapp.com",
  projectId: "signalcraft-codelab",
  storageBucket: "signalcraft-codelab.firebasestorage.app",
  messagingSenderId: "167015094425",
  appId: "1:167015094425:web:1edde91b7591ab7dcdc008",
  measurementId: "G-53REJYBRZK"
};

export const OWNER_EMAIL = "jszakir21@gmail.com";
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

onAuthStateChanged(auth, (user) => {
  const ok = !!(user && user.email && user.email.toLowerCase() === OWNER_EMAIL.toLowerCase());
  document.getElementById("login-screen").style.display = ok ? "none" : "grid";
  document.getElementById("dashboard-screen").style.display = ok ? "block" : "none";
  if (ok) window.dispatchEvent(new Event("admin-ready"));
});

document.getElementById("btn-login").addEventListener("click", async () => {
  const email = document.getElementById("admin-email").value.trim();
  const pass = document.getElementById("admin-password").value;
  const err = document.getElementById("login-error");
  err.textContent = "";
  if (email.toLowerCase() !== OWNER_EMAIL.toLowerCase()) { err.textContent = "Unauthorized email."; return; }
  try { await signInWithEmailAndPassword(auth, email, pass); } catch (e) { err.textContent = e.message; }
});

document.getElementById("btn-logout").addEventListener("click", () => signOut(auth));
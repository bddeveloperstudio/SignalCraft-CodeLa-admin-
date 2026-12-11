import { doc, getDoc, setDoc, collection, addDoc, getDocs, deleteDoc, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import { db } from "./admin-auth.js";

window.addEventListener("admin-ready", () => {
  loadAds();
  loadUpdates();
  loadSites();
});

async function loadAds() {
  const snap = await getDoc(doc(db, "site_settings", "main"));
  if (snap.exists()) {
    document.getElementById("adsense-head").value = snap.data().adsenseHead || "";
    document.getElementById("adsense-banner").value = snap.data().adsenseBanner || "";
  }
}

document.getElementById("btn-save-ads").addEventListener("click", async () => {
  await setDoc(doc(db, "site_settings", "main"), {
    adsenseHead: document.getElementById("adsense-head").value,
    adsenseBanner: document.getElementById("adsense-banner").value,
    updatedAt: serverTimestamp()
  }, { merge: true });
  document.getElementById("ads-msg").textContent = "Saved!";
});

document.getElementById("btn-add-update").addEventListener("click", async () => {
  const title = document.getElementById("update-title").value.trim();
  const status = document.getElementById("update-status").value;
  const description = document.getElementById("update-desc").value.trim();
  if (!title || !description) return;
  await addDoc(collection(db, "future_updates"), { title, status, description, createdAt: serverTimestamp() });
  document.getElementById("update-title").value = "";
  document.getElementById("update-desc").value = "";
  document.getElementById("update-msg").textContent = "Update posted!";
  loadUpdates();
});

async function loadUpdates() {
  const box = document.getElementById("admin-updates-list");
  const snap = await getDocs(query(collection(db, "future_updates"), orderBy("createdAt", "desc")));
  box.innerHTML = "";
  snap.forEach(d => {
    const row = document.createElement("div");
    row.className = "row";
    row.innerHTML = `<span><strong>${d.data().title}</strong> (${d.data().status})</span><button class="btn-danger">Delete</button>`;
    row.querySelector("button").addEventListener("click", async () => { await deleteDoc(doc(db, "future_updates", d.id)); loadUpdates(); });
    box.appendChild(row);
  });
}

async function loadSites() {
  const box = document.getElementById("admin-sites-list");
  const snap = await getDocs(query(collection(db, "published_sites"), orderBy("createdAt", "desc")));
  box.innerHTML = snap.empty ? "<p style='color:#94a3b8;'>No user websites yet.</p>" : "";
  snap.forEach(d => {
    const row = document.createElement("div");
    row.className = "row";
    row.innerHTML = `<span><strong>${d.data().title}</strong> — by ${d.data().author}</span><button class="btn-danger">Remove</button>`;
    row.querySelector("button").addEventListener("click", async () => { await deleteDoc(doc(db, "published_sites", d.id)); loadSites(); });
    box.appendChild(row);
  });
}
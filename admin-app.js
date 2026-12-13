const firebaseConfig = {
  apiKey: "AIzaSyDZRVTP777yf3TgXisrv1jR5Cn1owr1DJs",
  authDomain: "signalcraft-codelab.firebaseapp.com",
  projectId: "signalcraft-codelab",
  storageBucket: "signalcraft-codelab.firebasestorage.app",
  messagingSenderId: "167015094425",
  appId: "1:167015094425:web:1edde91b7591ab7dcdc008",
  measurementId: "G-53REJYBRZK"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

const ADMIN_EMAIL = "jszakir21@gmail.com";

const DEFAULT_CONFIG = {
  payments: {
    nagadNumber: "01918936139",
    nagadEnabled: true,
    bkashNumber: "01984553435",
    bkashEnabled: true,
    bankEnabled: false,
    bankName: "",
    bankAccountTitle: "",
    bankAccountNumber: "",
    bankBranchOrRouting: "",
    bankInstructions: ""
  },
  legal: {
    privacyUrl: "",
    termsUrl: ""
  },
  adsense: {
    enabled: false,
    clientId: "",
    headerSlotHtml: "",
    footerSlotHtml: ""
  }
};

function showToast(msg) {
  const prev = document.querySelector(".toast");
  if (prev) prev.remove();
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function renderAuthHeader(user) {
  const bar = document.getElementById("admin-auth-bar");
  if (!user) {
    bar.innerHTML = `<button class="btn btn-primary" id="admin-google-signin">Sign in with ${ADMIN_EMAIL}</button>`;
    document.getElementById("admin-google-signin").onclick = async () => {
      const provider = new firebase.auth.GoogleAuthProvider();
      await auth.signInWithPopup(provider);
    };
    return;
  }

  bar.innerHTML = `
    <span class="badge badge-green">${user.email}</span>
    <button class="btn btn-danger" id="admin-signout">Logout</button>
  `;
  document.getElementById("admin-signout").onclick = async () => {
    await auth.signOut();
  };
}

async function loadConfig() {
  const snap = await db.collection("siteConfig").doc("main").get();
  if (!snap.exists) {
    await db.collection("siteConfig").doc("main").set(DEFAULT_CONFIG, { merge: true });
    return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  }
  const data = snap.data();
  return {
    payments: { ...DEFAULT_CONFIG.payments, ...(data.payments || {}) },
    legal: { ...DEFAULT_CONFIG.legal, ...(data.legal || {}) },
    adsense: { ...DEFAULT_CONFIG.adsense, ...(data.adsense || {}) }
  };
}

async function renderAdminDashboard(user) {
  const root = document.getElementById("admin-root");
  if (!user) {
    root.innerHTML = `
      <div class="card">
        <h2>Admin Sign-In Required</h2>
        <p class="muted">Sign in with <code>${ADMIN_EMAIL}</code> using the button in the header to manage JS SignalCraft.</p>
      </div>
    `;
    return;
  }

  if ((user.email || "").toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    root.innerHTML = `
      <div class="card">
        <h2>Unauthorized Account</h2>
        <p class="muted">Signed in as <code>${user.email}</code>. Only <code>${ADMIN_EMAIL}</code> has access to this admin repository.</p>
      </div>
    `;
    return;
  }

  const cfg = await loadConfig();

  root.innerHTML = `
    <div class="card">
      <h2>Payment &amp; Bank Settings</h2>
      <div class="grid-2">
        <div>
          <label for="nagad-num">Nagad Number</label>
          <input type="text" id="nagad-num" value="${cfg.payments.nagadNumber}" />
          <label><input type="checkbox" id="nagad-on" ${cfg.payments.nagadEnabled ? "checked" : ""} style="width:auto;margin-right:6px;" /> Nagad Active</label>
        </div>
        <div>
          <label for="bkash-num">bKash Number</label>
          <input type="text" id="bkash-num" value="${cfg.payments.bkashNumber}" />
          <label><input type="checkbox" id="bkash-on" ${cfg.payments.bkashEnabled ? "checked" : ""} style="width:auto;margin-right:6px;" /> bKash Active</label>
        </div>
      </div>

      <hr style="border-color:var(--border);margin:14px 0;" />
      <label><input type="checkbox" id="bank-on" ${cfg.payments.bankEnabled ? "checked" : ""} style="width:auto;margin-right:6px;" /> Enable Bank Payment (Keep Unchecked to Stay Closed)</label>
      <div class="grid-2" style="margin-top:10px;">
        <div>
          <label for="bank-name">Bank Name</label>
          <input type="text" id="bank-name" value="${cfg.payments.bankName || ""}" placeholder="Bank name" />
        </div>
        <div>
          <label for="bank-title">Account Holder Name</label>
          <input type="text" id="bank-title" value="${cfg.payments.bankAccountTitle || ""}" placeholder="Account holder" />
        </div>
        <div>
          <label for="bank-acc">Account Number</label>
          <input type="text" id="bank-acc" value="${cfg.payments.bankAccountNumber || ""}" placeholder="Account number" />
        </div>
        <div>
          <label for="bank-branch">Branch / Routing / SWIFT</label>
          <input type="text" id="bank-branch" value="${cfg.payments.bankBranchOrRouting || ""}" placeholder="Branch / routing / SWIFT" />
        </div>
      </div>
      <label for="bank-notes">Bank Instructions</label>
      <textarea id="bank-notes" rows="2" placeholder="Bank transfer notes">${cfg.payments.bankInstructions || ""}</textarea>
    </div>

    <div class="card">
      <h2>Google AdSense &amp; Legal Links</h2>
      <div class="grid-2">
        <div>
          <label for="privacy-url">Privacy Policy URL</label>
          <input type="url" id="privacy-url" value="${cfg.legal.privacyUrl || ""}" placeholder="https://..." />
        </div>
        <div>
          <label for="terms-url">Terms of Service URL</label>
          <input type="url" id="terms-url" value="${cfg.legal.termsUrl || ""}" placeholder="https://..." />
        </div>
      </div>
      <label><input type="checkbox" id="ads-on" ${cfg.adsense.enabled ? "checked" : ""} style="width:auto;margin-right:6px;" /> Enable AdSense Slots</label>
      <label for="ads-client">AdSense Client ID</label>
      <input type="text" id="ads-client" value="${cfg.adsense.clientId || ""}" placeholder="ca-pub-..." />
      <label for="ads-header">Header Ad Slot HTML</label>
      <textarea id="ads-header" rows="2">${cfg.adsense.headerSlotHtml || ""}</textarea>
      <label for="ads-footer">Footer Ad Slot HTML</label>
      <textarea id="ads-footer" rows="2">${cfg.adsense.footerSlotHtml || ""}</textarea>
      <button class="btn btn-success" id="save-admin-all">Save Admin Settings</button>
    </div>

    <div class="card">
      <h2>Book Unlock &amp; Payment Requests</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
        <input type="text" id="manual-uid" placeholder="User UID" style="max-width:320px;margin:0;" />
        <input type="text" id="manual-book-id" placeholder="Book ID (e.g. book-01)" style="max-width:200px;margin:0;" />
        <button class="btn btn-primary" id="manual-unlock-btn">Unlock Book</button>
      </div>
      <div id="requests-list"><p class="muted">Loading requests...</p></div>
    </div>
  `;

  document.getElementById("save-admin-all").onclick = async () => {
    const nextCfg = {
      payments: {
        nagadNumber: document.getElementById("nagad-num").value.trim() || "01918936139",
        nagadEnabled: document.getElementById("nagad-on").checked,
        bkashNumber: document.getElementById("bkash-num").value.trim() || "01984553435",
        bkashEnabled: document.getElementById("bkash-on").checked,
        bankEnabled: document.getElementById("bank-on").checked,
        bankName: document.getElementById("bank-name").value.trim(),
        bankAccountTitle: document.getElementById("bank-title").value.trim(),
        bankAccountNumber: document.getElementById("bank-acc").value.trim(),
        bankBranchOrRouting: document.getElementById("bank-branch").value.trim(),
        bankInstructions: document.getElementById("bank-notes").value.trim()
      },
      legal: {
        privacyUrl: document.getElementById("privacy-url").value.trim(),
        termsUrl: document.getElementById("terms-url").value.trim()
      },
      adsense: {
        enabled: document.getElementById("ads-on").checked,
        clientId: document.getElementById("ads-client").value.trim(),
        headerSlotHtml: document.getElementById("ads-header").value,
        footerSlotHtml: document.getElementById("ads-footer").value
      }
    };

    await db.collection("siteConfig").doc("main").set(nextCfg, { merge: true });
    showToast("Saved admin configuration.");
  };

  document.getElementById("manual-unlock-btn").onclick = async () => {
    const uid = document.getElementById("manual-uid").value.trim();
    const bookId = document.getElementById("manual-book-id").value.trim();
    if (!uid || !bookId) {
      showToast("Provide both User UID and Book ID.");
      return;
    }
    await db.collection("users").doc(uid).update({
      unlockedBooks: firebase.firestore.FieldValue.arrayUnion(bookId)
    });
    showToast(`Unlocked ${bookId} for ${uid}.`);
  };

  const reqBox = document.getElementById("requests-list");
  const snap = await db.collection("bookOrders").orderBy("createdAt", "desc").limit(40).get();
  if (snap.empty) {
    reqBox.innerHTML = `<p class="muted">No payment requests yet.</p>`;
    return;
  }

  reqBox.innerHTML = snap.docs
    .map((doc) => {
      const o = doc.data();
      return `
        <div class="card" style="background:#09111e;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong>${o.bookTitle || o.bookId} — ৳${o.amountBdt || 1000}</strong>
            <span class="badge ${o.status === "approved" ? "badge-green" : "badge-amber"}">${o.status || "pending"}</span>
          </div>
          <div class="muted" style="margin-top:6px;">
            UID: <code>${o.userId}</code> | Codename: <code>${o.codename || "N/A"}</code><br/>
            Method: ${o.method} | Sender: ${o.sender} | TrxID: ${o.trxId}
          </div>
          <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-success" data-approve="${doc.id}" data-uid="${o.userId}" data-book="${o.bookId}">Approve &amp; Unlock</button>
            <button class="btn btn-danger" data-reject="${doc.id}">Reject</button>
          </div>
        </div>
      `;
    })
    .join("");

  reqBox.querySelectorAll("[data-approve]").forEach((btn) => {
    btn.onclick = async () => {
      await db.collection("users").doc(btn.getAttribute("data-uid")).update({
        unlockedBooks: firebase.firestore.FieldValue.arrayUnion(btn.getAttribute("data-book"))
      });
      await db.collection("bookOrders").doc(btn.getAttribute("data-approve")).update({ status: "approved" });
      showToast("Approved and unlocked book.");
      renderAdminDashboard(user);
    };
  });

  reqBox.querySelectorAll("[data-reject]").forEach((btn) => {
    btn.onclick = async () => {
      await db.collection("bookOrders").doc(btn.getAttribute("data-reject")).update({ status: "rejected" });
      showToast("Rejected request.");
      renderAdminDashboard(user);
    };
  });
}

auth.onAuthStateChanged((user) => {
  renderAuthHeader(user);
  renderAdminDashboard(user);
});
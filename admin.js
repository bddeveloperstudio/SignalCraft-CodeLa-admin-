// Admin - JS SignalCraft - FINAL - ID Link diye Unlock
// Admin: jszakir21@gmail.com - Sudhu tumi e parba

let adminUser = null;
const ADMIN_EMAIL = 'jszakir21@gmail.com';

auth.onAuthStateChanged(async (user) => {
  adminUser = user;
  if(!user){ document.getElementById('adminInfo').innerText = 'Login koro nai. Login koro.'; window.location.href = 'index.html'; return; }
  if(user.email !== ADMIN_EMAIL){
    document.getElementById('adminInfo').innerText = 'Tumi Admin na. Sudhu ' + ADMIN_EMAIL + ' Admin.';
    alert('Tumi Admin na. Sudhu jszakir21@gmail.com Admin.');
    window.location.href = 'index.html'; return;
  }
  document.getElementById('adminInfo').innerText = 'Admin Login: ' + user.email + ' - Welcome Ostaad';
  loadSettings();
  loadPayments();
  loadUsers();
});

async function doAdminLogout(){ await auth.signOut(); window.location.href = 'index.html'; }

// ===== SETTINGS - Bank / bKash / Nagad =====
async function loadSettings(){
  let doc = await db.collection('settings').doc('site').get();
  if(!doc.exists) return;
  let s = doc.data();
  document.getElementById('bkashOn').checked = s.bkashEnabled !== false;
  document.getElementById('bkashNum').value = s.bkashNumber || '';
  document.getElementById('nagadOn').checked = s.nagadEnabled !== false;
  document.getElementById('nagadNum').value = s.nagadNumber || '';
  document.getElementById('bankOn').checked = s.bankEnabled === true;
  document.getElementById('bankName').value = s.bankName || '';
  document.getElementById('bankAccName').value = s.bankAccountName || '';
  document.getElementById('bankAcc').value = s.bankAccount || '';
  document.getElementById('bankBranch').value = s.bankBranch || '';
  document.getElementById('swift').value = s.swiftCode || '';
}
async function saveSettings(){
  let data = {
    bkashEnabled: document.getElementById('bkashOn').checked,
    bkashNumber: document.getElementById('bkashNum').value.trim(),
    nagadEnabled: document.getElementById('nagadOn').checked,
    nagadNumber: document.getElementById('nagadNum').value.trim(),
    bankEnabled: document.getElementById('bankOn').checked,
    bankName: document.getElementById('bankName').value.trim(),
    bankAccountName: document.getElementById('bankAccName').value.trim(),
    bankAccount: document.getElementById('bankAcc').value.trim(),
    bankBranch: document.getElementById('bankBranch').value.trim(),
    swiftCode: document.getElementById('swift').value.trim(),
  };
  await db.collection('settings').doc('site').set(data, { merge: true });
  document.getElementById('settingResult').innerText = 'Save Hoe Geche - Bank / bKash / Nagad Update.';
}

// ===== PAYMENT REQUESTS - ID + LINK ASBE - LINK E CLICK KORE UNLOCK =====
async function loadPayments(){
  let snap = await db.collection('paymentRequests').orderBy('time','desc').limit(50).get();
  let el = document.getElementById('paymentList');
  if(snap.empty){ el.innerHTML = '<p>Kono Request Nai - Keu ekhono kine nai.</p>'; return; }
  el.innerHTML = '';
  snap.forEach(doc => {
    let d = doc.data();
    let div = document.createElement('div');
    div.className = 'payItem';
    div.style.border = '1px solid #333';
    div.style.padding = '10px';
    div.style.margin = '10px 0';
    // USER ID LINK - Eitai tumi chaichila Ostaad
    // Click korle tar account khulbe, tarpor Unlock korba
    div.innerHTML = `
      <p><b>📚 Book:</b> ${d.book} - ID: ${d.bookId}</p>
      <p><b>💰 Price:</b> ${d.price} - Method: ${d.method} - Type: ${d.type}</p>
      <p><b>🔢 Trx / Ref:</b> ${d.trx} | <b>Sender:</b> ${d.number}</p>
      <p><b>👤 User Gmail:</b> ${d.userEmail}</p>
      <p><b>🆔 User ID:</b> <span style="color:#00ff88">${d.userId}</span></p>
      <p><b>🔗 User Link:</b> <a href="#" onclick="openUser('${d.userId}','${d.userEmail}'); return false;" style="color:#00ccff">Click - Tar Account Khulo - ${d.userId}</a></p>
      <p><b>Status:</b> ${d.status} | <b>Time:</b> ${d.time}</p>
      ${d.status==='pending' ? `
        <button onclick="approveAndUnlock('${doc.id}','${d.userId}','${d.bookId}','${d.book}')">✅ Approve + Unlock - Tar Account Theke Boi Khulo</button>
        <button onclick="rejectPayment('${doc.id}')" style="background:#ff3333">❌ Reject</button>
      ` : `<p style="color:${d.status==='approved'?'#00ff88':'#ff3333'}">Status: ${d.status}</p>`}
    `;
    el.appendChild(div);
  });
}

// User Link e click korle - tar account dekhabe
async function openUser(userId, email){
  let doc = await db.collection('users').doc(userId).get();
  if(!doc.exists){ alert('User Pai Nai - ID: ' + userId); return; }
  let u = doc.data();
  let bought = u.boughtBooks || [];
  alert(`User Account Khulche:\n\nName: ${u.name}\nGmail: ${u.email}\nUser ID: ${userId}\n\nKena Book: ${bought.length} ta\nKena Book List: ${bought.join(', ') || 'Kichu kine nai'}\n\nEkhon Approve Button e click korle tar account e book Unlock hobe.`);
  // User list e oi user ke highlight kore dekhabe
  document.getElementById('searchUser').value = email;
  loadUsers();
}

// ===== APPROVE + UNLOCK - Tar Account Theke Boi Unlock =====
async function approveAndUnlock(reqId, userId, bookId, bookName){
  if(!confirm(bookName + ' Book - User ID: ' + userId + ' - Tar Account Theke Unlock Korbo?')) return;
  // 1. Tar account e book jog koro
  let userRef = db.collection('users').doc(userId);
  let userDoc = await userRef.get();
  let bought = userDoc.exists ? (userDoc.data().boughtBooks || []) : [];
  if(!bought.includes(bookId)) bought.push(bookId);
  await userRef.set({ boughtBooks: bought }, { merge: true });
  // 2. Payment ke approved koro
  await db.collection('paymentRequests').doc(reqId).update({ status: 'approved', approvedBy: ADMIN_EMAIL, approvedAt: new Date().toISOString() });
  alert('Hoe Geche Ostaad! ' + bookName + ' - User ID: ' + userId + ' - Tar Account Theke Unlock Hoe Geche. Ekhon se Hack Tools Store theke Download korte parbe.');
  loadPayments();
  loadUsers();
}

async function rejectPayment(reqId){
  if(!confirm('Reject Korbo?')) return;
  await db.collection('paymentRequests').doc(reqId).update({ status: 'rejected' });
  loadPayments();
}

// ===== USERS - Search kore Unlock =====
async function loadUsers(){
  let q = (document.getElementById('searchUser')?.value || '').toLowerCase();
  let snap = await db.collection('users').limit(50).get();
  let el = document.getElementById('userList');
  el.innerHTML = '';
  snap.forEach(doc => {
    let u = doc.data();
    if(q && !u.email.toLowerCase().includes(q) && !(u.name||'').toLowerCase().includes(q) && !doc.id.toLowerCase().includes(q)) return;
    let bought = u.boughtBooks || [];
    let div = document.createElement('div');
    div.style.border = '1px solid #333';
    div.style.padding = '10px';
    div.style.margin = '10px 0';
    div.innerHTML = `
      <p><b>Name:</b> ${u.name} | <b>Gmail:</b> ${u.email}</p>
      <p><b>🆔 ID:</b> ${doc.id}</p>
      <p><b>🔗 Link:</b> <a href="#" onclick="openUser('${doc.id}','${u.email}'); return false;" style="color:#00ccff">Click - Account Khulo</a></p>
      <p><b>Kena Book:</b> ${bought.length} ta - ${bought.join(', ') || 'Kichu kine nai'}</p>
      <input id="manualBook-${doc.id}" placeholder="Book ID - jemon: nmap, burp">
      <button onclick="manualUnlock('${doc.id}')">🔓 Manual Unlock - Ei Book Khulo</button>
    `;
    el.appendChild(div);
  });
}

// Jodi keu taka diyeo Request na pathay, tumi hate Unlock korte parba
async function manualUnlock(userId){
  let bookId = document.getElementById('manualBook-' + userId).value.trim();
  if(!bookId){ alert('Book ID Dao - jemon: nmap'); return; }
  let ref = db.collection('users').doc(userId);
  let doc = await ref.get();
  let bought = doc.exists ? (doc.data().boughtBooks || []) : [];
  if(!bought.includes(bookId)) bought.push(bookId);
  await ref.set({ boughtBooks: bought }, { merge: true });
  alert('Manual Unlock Hoe Geche - User: ' + userId + ' - Book: ' + bookId);
  loadUsers();
}
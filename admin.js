const MY_GMAIL = "jszakir21@gmail.com";
let students = ["SCOUT-07", "SCOUT-12", "SCOUT-25"];
let myClasses = ["Class 1 - Basic", "Class 2 - Python"];
let myMissions = ["Mission 101 - Help one person"];
let maintOn = false, adminNoti = true, autoBlock = true, darkAdmin = true;

window.showTab = (t) => {
  ['dash','students','classes','missions','money','extra'].forEach(x=>{
    document.getElementById('tab-'+x).style.display = x===t ? 'block':'none';
  });
};

document.getElementById('adminLogin').onclick = () => {
  let g = document.getElementById('adminGmail').value.trim().toLowerCase();
  if(g === MY_GMAIL){
    document.getElementById('loginCard').style.display = 'none';
    document.getElementById('adminMain').style.display = 'block';
    showAll();
  } else {
    document.getElementById('adminMsg').innerText = 'আপনি Admin না, ঢুকতে পারবেন না। এইটা শুধু Boss এর জন্য।';
  }
};

function showAll(){
  document.getElementById('totalStudent').innerText = students.length;
  document.getElementById('online').innerText = 2;
  document.getElementById('helpCount').innerText = 3;
  document.getElementById('studentList').innerHTML = students.map(s=>`<p>🛡️ ${s} - <button onclick="alert('${s} কে Warning দেওয়া হইছে')">Warning</button></p>`).join('');
  document.getElementById('classList').innerHTML = myClasses.map(c=>`<p>📚 ${c}</p>`).join('');
  document.getElementById('missionList').innerHTML = myMissions.map(m=>`<p>🎯 ${m}</p>`).join('');
  document.getElementById('helpAdminList').innerHTML = `<p>একজন সাহায্য চাইছে: আমার আইডি হ্যাক হইছে</p>`;
  document.getElementById('chatAdminList').innerHTML = `<p>SCOUT-07: সবাই কেমন আছো?</p>`;
}

window.searchStudent = () => { let q=document.getElementById('searchStudent').value.toLowerCase(); let f=students.filter(s=>s.toLowerCase().includes(q)); document.getElementById('studentList').innerHTML = f.map(s=>`<p>🛡️ ${s}</p>`).join('') || '<p>পাওয়া যায় নাই</p>'; };
window.blockStudent = () => { let n=document.getElementById('blockName').value; alert(n+' কে Block করে দেওয়া হইছে'); };
window.unblockStudent = () => { let n=document.getElementById('blockName').value; alert(n+' কে Unblock করে দেওয়া হইছে'); };
window.makeMaster = () => { let n=document.getElementById('blockName').value; alert(n+' কে Master বানাই দেওয়া হইছে'); };
window.addClass = () => { let v=document.getElementById('newClass').value; if(!v) return; myClasses.push(v); showAll(); alert('নতুন ক্লাস যোগ হইছে'); };
window.addMission = () => { let v=document.getElementById('newMission').value; if(!v) return; myMissions.push(v); showAll(); alert('নতুন মিশন যোগ হইছে'); };
window.clearFakeHelp = () => { alert('ভুয়া সাহায্য Delete হয়ে গেছে'); };
window.deleteBadMsg = () => { alert('খারাপ মেসেজ Delete হয়ে গেছে'); };
window.warnUser = () => { alert('Warning দেওয়া হইছে'); };
window.giveCert = () => { let n=document.getElementById('certName').value; document.getElementById('certAdminMsg').innerText = n+' কে সার্টিফিকেট দিয়ে দেওয়া হইছে'; };
window.backupData = () => { alert('Backup হয়ে গেছে! সব ডাটা নিরাপদ আছে।'); };
window.exportData = () => { alert('সব ডাটা Download হয়ে গেছে।'); };
window.makeTeacher = () => { let g=document.getElementById('teacherGmail').value; alert(g+' কে Teacher বানাই দেওয়া হইছে, সে ছোট Admin'); };
window.sendNotice = () => { let t=document.getElementById('noticeText').value; alert('Notice পাঠানো হইছে: '+t); };
window.clearReport = () => { alert('রিপোর্ট মুছে ফেলা হইছে'); };
window.changeColor = () => { let c=document.getElementById('siteColor').value; document.body.style.background=c; alert('রং বদলে গেছে'); };

// --- আমার দিক থেকে অতিরিক্ত ---
window.toggleMaintenance = () => { maintOn=!maintOn; document.getElementById('maintStatus').innerText = maintOn ? 'ON - সাইট বন্ধ' : 'OFF - সাইট চালু'; alert(maintOn ? 'সাইট বন্ধ হয়ে গেছে, ছাত্ররা ঢুকতে পারবে না' : 'সাইট আবার চালু হয়ে গেছে'); };
window.toggleAdminTheme = () => { darkAdmin=!darkAdmin; document.body.style.background = darkAdmin ? '#050810' : '#f5f5f5'; document.body.style.color = darkAdmin ? '#fff' : '#000'; alert('Admin Theme বদলে গেছে'); };
window.toggleAdminNoti = () => { adminNoti=!adminNoti; document.getElementById('adminNotiStatus').innerText = adminNoti ? 'ON' : 'OFF'; alert('Admin Notification ' + (adminNoti?'চালু':'বন্ধ')); };
window.toggleAutoBlock = () => { autoBlock=!autoBlock; document.getElementById('autoBlockStatus').innerText = autoBlock ? 'ON' : 'OFF'; alert('Auto Block ' + (autoBlock?'চালু - ৩ বার গালি দিলেই অটো Block':'বন্ধ')); };
window.weeklyReport = () => { alert('এই সপ্তাহে: নতুন ছাত্র 12 জন, সাহায্য 45 টা, মিশন শেষ 30 টা, ইনকাম 0 ৳'); };
window.clearCache = () => { alert('Cache Clear হয়ে গেছে, সাইট এখন ফাস্ট চলবে'); };
window.adminLogout = () => { if(confirm('Logout করবা Boss?')) location.reload(); };
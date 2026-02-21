const loginCard = document.getElementById('loginCard');
const appCard = document.getElementById('appCard');
const studentSubmitCard = document.getElementById('studentSubmitCard');
const teacherDashboardCard = document.getElementById('teacherDashboardCard');

const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const refreshDashboardBtn = document.getElementById('refreshDashboardBtn');
const submitBtn = document.getElementById('submitBtn');

const loginMsg = document.getElementById('loginMsg');
const submitMsg = document.getElementById('submitMsg');
const missionList = document.getElementById('missionList');
const welcome = document.getElementById('welcome');
const dashboardBody = document.getElementById('dashboardBody');

const submissionMission = document.getElementById('submissionMission');
const submissionNote = document.getElementById('submissionNote');

let currentUser = JSON.parse(localStorage.getItem('platform-user') || 'null');
let cachedMissions = [];

function setRoleViews(user) {
  if (user.role === 'teacher') {
    teacherDashboardCard.classList.remove('hidden');
    studentSubmitCard.classList.add('hidden');
    loadDashboard();
  } else {
    teacherDashboardCard.classList.add('hidden');
    studentSubmitCard.classList.remove('hidden');
  }
}

function showApp(user) {
  currentUser = user;
  localStorage.setItem('platform-user', JSON.stringify(user));
  loginCard.classList.add('hidden');
  appCard.classList.remove('hidden');
  welcome.textContent = `สวัสดี ${user.name} (${user.role})`;
  setRoleViews(user);
  loadMissions();
}

function showLogin() {
  currentUser = null;
  localStorage.removeItem('platform-user');
  appCard.classList.add('hidden');
  studentSubmitCard.classList.add('hidden');
  teacherDashboardCard.classList.add('hidden');
  loginCard.classList.remove('hidden');
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  return res.json();
}

function renderSubmissionMissionOptions(missions) {
  submissionMission.innerHTML = '';
  missions.forEach((mission) => {
    const option = document.createElement('option');
    option.value = mission.id;
    option.textContent = `${mission.id.toUpperCase()} — ${mission.title}`;
    submissionMission.appendChild(option);
  });
}

async function loadMissions() {
  const missionsRes = await api('/api/missions');
  const progressRes = await api(`/api/progress?userId=${encodeURIComponent(currentUser.id)}`);

  cachedMissions = missionsRes.missions;
  renderSubmissionMissionOptions(cachedMissions);

  const doneMap = new Map(progressRes.progress.map((p) => [p.missionId, p.completed]));

  missionList.innerHTML = '';
  missionsRes.missions.forEach((mission) => {
    const li = document.createElement('li');
    li.className = 'mission-item';

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = Boolean(doneMap.get(mission.id));
    check.addEventListener('change', async () => {
      await api('/api/progress', {
        method: 'POST',
        body: JSON.stringify({
          userId: currentUser.id,
          missionId: mission.id,
          completed: check.checked
        })
      });
      if (currentUser.role === 'teacher') loadDashboard();
    });

    const label = document.createElement('label');
    label.textContent = `${mission.id.toUpperCase()} — ${mission.title}`;

    li.appendChild(check);
    li.appendChild(label);
    missionList.appendChild(li);
  });
}

async function loadDashboard() {
  const res = await api('/api/dashboard/summary');
  dashboardBody.innerHTML = '';

  res.rows.forEach((row) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${row.name}</td>
      <td>${row.doneCount}/${row.totalMissions}</td>
      <td>${row.progressPercent}%</td>
      <td>${row.submissionCount}</td>
    `;
    dashboardBody.appendChild(tr);
  });
}

async function submitAssignment() {
  const missionId = submissionMission.value;
  const note = submissionNote.value.trim();

  if (!note) {
    submitMsg.textContent = 'กรุณากรอกรายละเอียดงานก่อนส่ง';
    return;
  }

  const res = await api('/api/submissions', {
    method: 'POST',
    body: JSON.stringify({
      userId: currentUser.id,
      missionId,
      note
    })
  });

  if (!res.ok) {
    submitMsg.textContent = res.message || 'ส่งงานไม่สำเร็จ';
    return;
  }

  submissionNote.value = '';
  submitMsg.textContent = 'ส่งงานเรียบร้อยแล้ว ✅';
}

loginBtn.addEventListener('click', async () => {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const res = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });

  if (!res.ok) {
    loginMsg.textContent = res.message || 'Login ไม่สำเร็จ';
    return;
  }
  loginMsg.textContent = '';
  showApp(res.user);
});

logoutBtn.addEventListener('click', showLogin);
refreshDashboardBtn?.addEventListener('click', loadDashboard);
submitBtn?.addEventListener('click', submitAssignment);

if (currentUser) showApp(currentUser);

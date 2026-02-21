const loginCard = document.getElementById('loginCard');
const appCard = document.getElementById('appCard');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const loginMsg = document.getElementById('loginMsg');
const missionList = document.getElementById('missionList');
const welcome = document.getElementById('welcome');

let currentUser = JSON.parse(localStorage.getItem('platform-user') || 'null');

function showApp(user) {
  currentUser = user;
  localStorage.setItem('platform-user', JSON.stringify(user));
  loginCard.classList.add('hidden');
  appCard.classList.remove('hidden');
  welcome.textContent = `สวัสดี ${user.name} (${user.role})`;
  loadMissions();
}

function showLogin() {
  currentUser = null;
  localStorage.removeItem('platform-user');
  appCard.classList.add('hidden');
  loginCard.classList.remove('hidden');
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  return res.json();
}

async function loadMissions() {
  const missionsRes = await api('/api/missions');
  const progressRes = await api(`/api/progress?userId=${encodeURIComponent(currentUser.id)}`);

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
    });

    const label = document.createElement('label');
    label.textContent = `${mission.id.toUpperCase()} — ${mission.title}`;

    li.appendChild(check);
    li.appendChild(label);
    missionList.appendChild(li);
  });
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

if (currentUser) showApp(currentUser);

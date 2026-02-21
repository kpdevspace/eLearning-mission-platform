const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8787;
const ROOT = __dirname;
const WEB = path.join(ROOT, 'web');
const DB_PATH = path.join(ROOT, 'data', 'db.json');

const readDb = () => JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
const writeDb = (db) => fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));

const send = (res, status, data, type = 'application/json') => {
  res.writeHead(status, { 'Content-Type': type });
  res.end(type === 'application/json' ? JSON.stringify(data) : data);
};

const parseBody = (req) =>
  new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });

const serveStatic = (req, res) => {
  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = path.normalize(filePath).replace(/^\/+/, '');
  const abs = path.join(WEB, filePath);

  if (!abs.startsWith(WEB)) return send(res, 403, 'Forbidden', 'text/plain');

  fs.readFile(abs, (err, data) => {
    if (err) return send(res, 404, 'Not Found', 'text/plain');
    const ext = path.extname(abs);
    const typeMap = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.json': 'application/json; charset=utf-8'
    };
    send(res, 200, data, typeMap[ext] || 'text/plain; charset=utf-8');
  });
};

const server = http.createServer(async (req, res) => {
  if (req.url === '/api/auth/login' && req.method === 'POST') {
    const body = await parseBody(req);
    const db = readDb();
    const user = db.users.find(
      (u) => u.username === body.username && u.password === body.password
    );
    if (!user)
      return send(res, 401, { ok: false, message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
    return send(res, 200, {
      ok: true,
      user: { id: user.id, name: user.name, role: user.role }
    });
  }

  if (req.url === '/api/missions' && req.method === 'GET') {
    const db = readDb();
    return send(res, 200, { ok: true, missions: db.missions });
  }

  if (req.url.startsWith('/api/users') && req.method === 'GET') {
    const db = readDb();
    const parsed = new URL(req.url, `http://localhost:${PORT}`);
    const role = parsed.searchParams.get('role');
    const users = db.users
      .filter((u) => !role || u.role === role)
      .map((u) => ({ id: u.id, name: u.name, role: u.role }));
    return send(res, 200, { ok: true, users });
  }

  if (req.url.startsWith('/api/progress') && req.method === 'GET') {
    const db = readDb();
    const parsed = new URL(req.url, `http://localhost:${PORT}`);
    const userId = parsed.searchParams.get('userId');
    const progress = db.progress.filter((p) => !userId || p.userId === userId);
    return send(res, 200, { ok: true, progress });
  }

  if (req.url === '/api/progress' && req.method === 'POST') {
    const body = await parseBody(req);
    const db = readDb();
    const idx = db.progress.findIndex(
      (p) => p.userId === body.userId && p.missionId === body.missionId
    );

    const record = {
      userId: body.userId,
      missionId: body.missionId,
      completed: Boolean(body.completed),
      updatedAt: new Date().toISOString()
    };

    if (idx >= 0) db.progress[idx] = record;
    else db.progress.push(record);

    writeDb(db);
    return send(res, 200, { ok: true, record });
  }

  if (req.url.startsWith('/api/submissions') && req.method === 'GET') {
    const db = readDb();
    const parsed = new URL(req.url, `http://localhost:${PORT}`);
    const userId = parsed.searchParams.get('userId');
    const missionId = parsed.searchParams.get('missionId');

    const submissions = db.submissions.filter(
      (s) => (!userId || s.userId === userId) && (!missionId || s.missionId === missionId)
    );
    return send(res, 200, { ok: true, submissions });
  }

  if (req.url === '/api/submissions' && req.method === 'POST') {
    const body = await parseBody(req);
    const db = readDb();

    const record = {
      id: `sub-${Date.now()}`,
      userId: body.userId,
      missionId: body.missionId,
      note: (body.note || '').toString().trim(),
      submittedAt: new Date().toISOString()
    };

    if (!record.userId || !record.missionId || !record.note) {
      return send(res, 400, { ok: false, message: 'ข้อมูลส่งงานไม่ครบ' });
    }

    db.submissions.push(record);
    writeDb(db);
    return send(res, 200, { ok: true, record });
  }

  if (req.url === '/api/dashboard/summary' && req.method === 'GET') {
    const db = readDb();
    const students = db.users.filter((u) => u.role === 'student');
    const totalMissions = db.missions.length;

    const rows = students.map((student) => {
      const doneCount = db.progress.filter((p) => p.userId === student.id && p.completed).length;
      const submissionCount = db.submissions.filter((s) => s.userId === student.id).length;
      return {
        userId: student.id,
        name: student.name,
        doneCount,
        totalMissions,
        progressPercent: totalMissions ? Math.round((doneCount / totalMissions) * 100) : 0,
        submissionCount
      };
    });

    return send(res, 200, { ok: true, rows });
  }

  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`Full Mission Platform running at http://localhost:${PORT}`);
});

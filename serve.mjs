// Локальный сервер предпросмотра + визуальная Админка AXIOMA:
// Запуск: node serve.mjs  (или двойной клик по «Открыть_Админку_AXIOMA.bat»)
// Сайт:    http://127.0.0.1:5174/
// Админка: http://127.0.0.1:5174/admin/
import { createServer } from 'node:http';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { renderSite } from './lib/render.mjs';

const execFileAsync = promisify(execFile);
const ROOT = fileURLToPath(new URL('.', import.meta.url));
const CONTENT_DIR = join(ROOT, 'data', 'content');
const BACKUP_DIR = join(ROOT, 'data', '.backups');
const PORT = Number(process.env.PORT) || 5174;
const ALLOWED_FILES = ['site', 'home', 'services', 'service_details', 'tariffs', 'glossary', 'clients', 'news'];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.mp4': 'video/mp4',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.apk': 'application/vnd.android.package-archive',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

const jsonRes = (res, code, data) => {
  const buf = Buffer.from(JSON.stringify(data), 'utf8');
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': buf.length });
  res.end(buf);
};

const readBody = (req, maxBytes = 15 * 1024 * 1024) => new Promise((resolve, reject) => {
  const chunks = [];
  let total = 0;
  req.on('data', (c) => {
    total += c.length;
    if (total > maxBytes) { reject(new Error('Файл слишком большой (максимум 15 МБ)')); req.destroy(); return; }
    chunks.push(c);
  });
  req.on('end', () => {
    try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
    catch { reject(new Error('Некорректный формат данных')); }
  });
  req.on('error', reject);
});

const isLocalReq = (req) => {
  const host = String(req.headers.host || '');
  const origin = String(req.headers.origin || '');
  const hostOk = /^(127\.0\.0\.1|localhost)(:\d+)?$/i.test(host);
  const originOk = !origin || /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(origin);
  return hostOk && originOk;
};

async function loadAllContent() {
  const out = {};
  for (const name of ALLOWED_FILES) {
    out[name] = JSON.parse(await readFile(join(CONTENT_DIR, `${name}.json`), 'utf8'));
  }
  return out;
}

async function rebuildSite() {
  const t0 = Date.now();
  const content = await loadAllContent();
  const { pages, files } = renderSite(content);
  for (const [file, html] of pages) {
    const out = join(ROOT, file);
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, html, 'utf8');
  }
  for (const [file, text] of Object.entries(files)) {
    const out = join(ROOT, file);
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, text, 'utf8');
  }
  await writeFile(join(ROOT, '.nojekyll'), '', 'utf8');
  return { pages: pages.length, elapsedMs: Date.now() - t0 };
}

async function listImages(dirRel = 'assets/img') {
  const base = join(ROOT, dirRel);
  const list = [];
  async function walk(cur, rel) {
    let entries = [];
    try { entries = await readdir(cur, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const full = join(cur, e.name);
      const nextRel = `${rel}/${e.name}`;
      if (e.isDirectory()) await walk(full, nextRel);
      else if (/\.(png|jpe?g|webp|svg)$/i.test(e.name)) {
        const st = await stat(full);
        list.push({ path: nextRel, name: e.name, folder: rel, size: st.size, mtime: st.mtimeMs });
      }
    }
  }
  await walk(base, dirRel);
  await walk(join(ROOT, 'assets/vitrina'), 'assets/vitrina');
  return list.sort((a, b) => b.mtime - a.mtime);
}

async function createBackup(label = 'Автосохранение') {
  await mkdir(BACKUP_DIR, { recursive: true });
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const id = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}_${Math.random().toString(36).slice(2, 5)}`;
  const dir = join(BACKUP_DIR, id);
  await mkdir(dir, { recursive: true });
  for (const name of ALLOWED_FILES) {
    const raw = await readFile(join(CONTENT_DIR, `${name}.json`), 'utf8');
    await writeFile(join(dir, `${name}.json`), raw, 'utf8');
  }
  await writeFile(join(dir, '_meta.json'), JSON.stringify({ id, label, createdAt: now.toISOString() }, null, 2), 'utf8');
  // Держим максимум 25 последних бэкапов
  const all = (await readdir(BACKUP_DIR)).sort();
  while (all.length > 25) {
    const oldest = all.shift();
    if (oldest) await rm(join(BACKUP_DIR, oldest), { recursive: true, force: true });
  }
  return id;
}

async function listBackups() {
  try {
    const ids = (await readdir(BACKUP_DIR)).sort().reverse();
    const out = [];
    for (const id of ids) {
      try {
        const meta = JSON.parse(await readFile(join(BACKUP_DIR, id, '_meta.json'), 'utf8'));
        out.push(meta);
      } catch {
        out.push({ id, label: 'Резервная копия', createdAt: '' });
      }
    }
    return out;
  } catch {
    return [];
  }
}

async function runGit(args) {
  const { stdout, stderr } = await execFileAsync('git', ['-C', ROOT, ...args], { timeout: 45000, windowsHide: true });
  return { stdout: String(stdout || '').trim(), stderr: String(stderr || '').trim() };
}

async function getGitInfo() {
  try {
    const st = await runGit(['status', '--porcelain']);
    const log = await runGit(['log', '-1', '--format=%h|%ci|%s']);
    const [hash = '', date = '', subject = ''] = log.stdout.split('|');
    const changed = st.stdout ? st.stdout.split(/\r?\n/).filter(Boolean).length : 0;
    return { available: true, changed, hash, date, subject };
  } catch {
    return { available: false, changed: 0, hash: '', date: '', subject: '' };
  }
}

async function handleAdminApi(req, res, pathname) {
  if (!isLocalReq(req)) return jsonRes(res, 403, { ok: false, error: 'Доступ разрешён только с локального компьютера' });

  try {
    if (req.method === 'GET' && pathname === '/api/admin/status') {
      const [git, backups] = await Promise.all([getGitInfo(), listBackups()]);
      return jsonRes(res, 200, { ok: true, mode: 'local', git, backupsCount: backups.length, port: PORT });
    }

    if (req.method === 'GET' && pathname === '/api/admin/content') {
      const [content, images, backups, git] = await Promise.all([loadAllContent(), listImages(), listBackups(), getGitInfo()]);
      return jsonRes(res, 200, { ok: true, mode: 'local', content, images, backups, git });
    }

    if (req.method === 'GET' && pathname === '/api/admin/backups') {
      return jsonRes(res, 200, { ok: true, backups: await listBackups() });
    }

    if (req.method === 'POST' && pathname === '/api/admin/save') {
      const body = await readBody(req);
      const files = body.files || {};
      const keys = Object.keys(files).filter((k) => ALLOWED_FILES.includes(k));
      if (!keys.length) return jsonRes(res, 400, { ok: false, error: 'Нет данных для сохранения' });

      const backupId = await createBackup(String(body.note || 'Сохранение в админке').slice(0, 80));
      for (const k of keys) {
        const formatted = JSON.stringify(files[k], null, 2) + '\n';
        JSON.parse(formatted);
        await writeFile(join(CONTENT_DIR, `${k}.json`), formatted, 'utf8');
      }
      const built = await rebuildSite();
      const [backups, git] = await Promise.all([listBackups(), getGitInfo()]);
      return jsonRes(res, 200, { ok: true, backupId, ...built, backups, git });
    }

    if (req.method === 'POST' && pathname === '/api/admin/restore') {
      const body = await readBody(req);
      const id = String(body.id || '').replace(/[^a-zA-Z0-9_\-]/g, '');
      if (!id) return jsonRes(res, 400, { ok: false, error: 'Не указан бэкап' });
      const srcDir = join(BACKUP_DIR, id);
      await stat(srcDir);
      await createBackup(`Перед откатом к ${id.slice(0, 16)}`);
      for (const name of ALLOWED_FILES) {
        const raw = await readFile(join(srcDir, `${name}.json`), 'utf8');
        await writeFile(join(CONTENT_DIR, `${name}.json`), raw, 'utf8');
      }
      const built = await rebuildSite();
      const [content, backups, git] = await Promise.all([loadAllContent(), listBackups(), getGitInfo()]);
      return jsonRes(res, 200, { ok: true, ...built, content, backups, git });
    }

    if (req.method === 'POST' && pathname === '/api/admin/upload') {
      const body = await readBody(req, 12 * 1024 * 1024);
      const dataUrl = String(body.dataUrl || '');
      const m = /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl);
      if (!m) return jsonRes(res, 400, { ok: false, error: 'Поддерживаются только изображения PNG, JPG, WEBP или SVG' });
      const extMap = { png: '.png', jpeg: '.jpg', jpg: '.jpg', webp: '.webp', 'svg+xml': '.svg' };
      const ext = extMap[m[1]] || '.png';
      const rawName = String(body.filename || 'photo').replace(/\.[^.]+$/, '');
      const safeBase = rawName.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 42) || 'img';
      const folderMap = { img: 'assets/img', clients: 'assets/img/clients', partners: 'assets/img/partners', orig: 'assets/img/orig' };
      const folder = folderMap[body.folder] || 'assets/img';
      const finalName = `${safeBase}-${Date.now().toString(36).slice(-4)}${ext}`;
      const relPath = `${folder}/${finalName}`;
      const fullPath = join(ROOT, relPath);
      await mkdir(dirname(fullPath), { recursive: true });
      const buf = Buffer.from(m[2].replace(/\s+/g, ''), 'base64');
      await writeFile(fullPath, buf);
      return jsonRes(res, 200, { ok: true, path: relPath, size: buf.length, images: await listImages() });
    }

    if (req.method === 'POST' && pathname === '/api/admin/publish') {
      const body = await readBody(req).catch(() => ({}));
      const msg = String(body.message || 'Обновление контента через Админку AXIOMA').replace(/[\r\n"`$]/g, ' ').trim().slice(0, 100);
      await rebuildSite();
      await runGit(['add', '-A']);
      const st = await runGit(['status', '--porcelain']);
      if (!st.stdout) {
        return jsonRes(res, 200, { ok: true, nothingToCommit: true, message: 'Все правки уже опубликованы — новых изменений нет.', git: await getGitInfo() });
      }
      await runGit(['commit', '-m', msg]);
      await runGit(['push', 'origin', 'main']);
      return jsonRes(res, 200, { ok: true, message: 'Сайт успешно опубликован на GitHub Pages! Изменения появятся в интернете через 30–60 секунд.', git: await getGitInfo() });
    }

    return jsonRes(res, 404, { ok: false, error: 'Неизвестный метод API' });
  } catch (err) {
    return jsonRes(res, 500, { ok: false, error: err?.message || 'Ошибка сервера' });
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  const pathname = decodeURIComponent(url.pathname);

  if (pathname.startsWith('/api/admin/')) {
    return handleAdminApi(req, res, pathname);
  }

  const clean = normalize(pathname).replace(/^([/\\])+/, '');
  if (clean.includes('..') || clean.startsWith('.git') || clean.startsWith('data\\.backups') || clean.startsWith('data/.backups')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  let file = join(ROOT, clean);
  try {
    let st = await stat(file);
    if (st.isDirectory()) { file = join(file, 'index.html'); st = await stat(file); }
    const ct = MIME[extname(file).toLowerCase()] || 'application/octet-stream';
    const body = await readFile(file);
    const range = req.headers.range;
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (m) {
        const start = m[1] ? Number(m[1]) : 0;
        const end = m[2] ? Math.min(Number(m[2]), body.length - 1) : body.length - 1;
        res.writeHead(206, {
          'Content-Type': ct,
          'Accept-Ranges': 'bytes',
          'Content-Range': `bytes ${start}-${end}/${body.length}`,
          'Content-Length': end - start + 1,
        });
        res.end(body.subarray(start, end + 1));
        return;
      }
    }
    const headers = { 'Content-Type': ct, 'Accept-Ranges': 'bytes', 'Content-Length': body.length };
    if (clean.endsWith('.html') || clean.startsWith('admin')) headers['Cache-Control'] = 'no-store';
    res.writeHead(200, headers);
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': MIME['.html'] });
    res.end(await readFile(join(ROOT, '404.html')).catch(() => 'Not found'));
  }
}).listen(PORT, '127.0.0.1', () => {
  console.log(`AXIOMA сайт:    http://127.0.0.1:${PORT}/`);
  console.log(`AXIOMA админка: http://127.0.0.1:${PORT}/admin/`);
});

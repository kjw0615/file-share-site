const KEY = process.env.GOOGLE_API_KEY;
const ROOT = process.env.DRIVE_ROOT_ID;
const FOLDER = 'application/vnd.google-apps.folder';

async function drive(path, params) {
  const url = new URL('https://www.googleapis.com/drive/v3/' + path);
  for (const [k, v] of Object.entries({ ...params, key: KEY })) url.searchParams.set(k, v);
  const r = await fetch(url);
  if (!r.ok) throw new Error('drive ' + r.status);
  return r.json();
}
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

// parent 폴더 안에서 이름이 같은 하위 폴더 id 찾기
async function findFolder(parent, name) {
  const d = await drive('files', {
    q: `'${parent}' in parents and name='${esc(name)}' and mimeType='${FOLDER}' and trashed=false`,
    fields: 'files(id)', pageSize: 1,
  });
  return d.files[0]?.id || null;
}

// "shi1" + "a/b" 같은 경로를 폴더 id로 변환 (루트 밖으로는 못 나감)
async function resolve(slug, sub) {
  let id = ROOT;
  for (const part of [slug, ...sub.split('/').filter(Boolean)]) {
    if (part === '.' || part === '..') return null;
    id = await findFolder(id, part);
    if (!id) return null;
  }
  return id;
}

// 파일이 ROOT 아래에 있는지 확인
async function insideRoot(fileId) {
  let id = fileId;
  for (let i = 0; i < 12; i++) {
    const f = await drive('files/' + encodeURIComponent(id), { fields: 'id,parents' });
    const p = f.parents && f.parents[0];
    if (!p) return false;
    if (p === ROOT) return true;
    id = p;
  }
  return false;
}

module.exports = { drive, resolve, insideRoot, FOLDER, configured: () => !!(KEY && ROOT) };

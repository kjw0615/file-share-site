// 공유폴더 안의 모든 파일(하위 폴더 포함)을 files.json 으로 목록화한다.
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = '공유폴더';
const out = [];
(function walk(rel) {
  for (const e of readdirSync(join(ROOT, rel), { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) walk(r);
    else if (e.isFile()) out.push({ path: r, size: statSync(join(ROOT, r)).size });
  }
})('');
out.sort((a, b) => a.path.localeCompare(b.path, 'ko'));
writeFileSync('files.json', JSON.stringify(out, null, 2));
console.log(`files.json: ${out.length}개 파일`);

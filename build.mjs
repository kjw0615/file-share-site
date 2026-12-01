// 공유폴더 안의 파일(폴더 제외)을 files.json 으로 목록화한다.
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = '공유폴더';
const files = readdirSync(DIR, { withFileTypes: true })
  .filter(e => e.isFile() && !e.name.startsWith('.'))
  .map(e => {
    const s = statSync(join(DIR, e.name));
    return { name: e.name, size: s.size, modified: s.mtime.toISOString() };
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'ko'));

writeFileSync('files.json', JSON.stringify(files, null, 2));
console.log(`files.json: ${files.length}개 파일`);

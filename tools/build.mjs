// Chạy sau mỗi lần sửa: npm run build
//   1. Ghi vào index.html danh sách file cần tải trước, để điện thoại tải song song thay vì dò từng lớp import.
//   2. Tạo precache.js: danh sách file để chạy offline và mã phiên bản tính từ nội dung các file.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { appFiles, ROOT } from './files.mjs';

const read = file => readFileSync(join(ROOT, file), 'utf8');
const BLOCK = /(<!-- preload:start -->\n)[\s\S]*?(<!-- preload:end -->)/;
/** Dữ liệu chỉ tải khi mở khung viết. */
const LAZY_DATA = /strokes\.json$/;

/** Mọi module được nạp khi mở app, dò từ file đầu tiên theo các câu import. */
function modulesFrom(entry, found = new Set()) {
  if (found.has(entry)) return found;
  found.add(entry);
  for (const [, path] of read(entry).matchAll(/from '(\.[^']+)'/g)) modulesFrom(posix.normalize(posix.join(dirname(entry), path)), found);
  return found;
}

/** Ưu tiên thấp: vẫn tải song song, nhưng nhường đường truyền cho CSS để màn hình hiện chữ sớm. */
export function createIndex() {
  const files = appFiles();
  const lines = [
    ...files.filter(file => /^(data|i18n)\//.test(file) && !LAZY_DATA.test(file)).map(file => `<link rel="preload" href="${file}" as="fetch" crossorigin fetchpriority="low">`),
    ...[...modulesFrom('src/main.js')].map(file => `<link rel="modulepreload" href="${file}" fetchpriority="low">`),
  ];
  return read('index.html').replace(BLOCK, (_, start, end) => `${start}${lines.join('\n')}\n${end}`);
}

export function createPrecache() {
  const files = appFiles();
  const hash = createHash('sha256');
  for (const file of files) hash.update(file).update(readFileSync(join(ROOT, file)));
  const content = { version: hash.digest('hex').slice(0, 12), files: ['./', ...files] };
  return `// File này được tạo tự động, đừng sửa tay. Chạy: npm run build\nself.PRECACHE = ${JSON.stringify(content, null, 2)};\n`;
}

if (process.argv[1]?.endsWith('build.mjs')) {
  writeFileSync(join(ROOT, 'index.html'), createIndex());
  writeFileSync(join(ROOT, 'precache.js'), createPrecache());
  console.log('index.html, precache.js');
}

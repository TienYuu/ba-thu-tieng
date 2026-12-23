import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { createIndex, createPrecache } from '../tools/build.mjs';
import { filesIn, ROOT } from '../tools/files.mjs';

const read = file => readFileSync(join(ROOT, file), 'utf8');
const withoutComments = code => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const sources = filesIn('src', '.js').map(file => ({ file, code: withoutComments(read(file)) }));
const messages = JSON.parse(read('i18n/vi.json'));
const lookup = key => key.split('.').reduce((node, part) => node?.[part], messages);

test('code không chứa chữ hiển thị hay nội dung bài học', () => {
  const text = /[\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F\u1E00-\u1EFF\u0400-\u04FF\u3400-\u9FFF]/;
  assert.deepEqual(sources.filter(({ code }) => text.test(code)).map(({ file }) => file), []);
});

test('lõi và ngôn ngữ không phụ thuộc giao diện', () => {
  for (const { file, code } of sources.filter(source => /^src\/(core|languages)\//.test(source.file))) {
    assert.doesNotMatch(code, /from '[^']*\/ui\//, file);
    assert.doesNotMatch(code, /\bdocument\.|innerHTML/, file);
  }
  for (const { file, code } of sources.filter(source => source.file.startsWith('src/writing/'))) assert.doesNotMatch(code, /from '[^']*\/ui\//, file);
});

test('mọi khóa chữ giao diện đều có trong i18n', () => {
  for (const { file, code } of sources) {
    for (const [, inside] of code.matchAll(/\bt\(([^)]*)/g)) {
      for (const [, key] of inside.matchAll(/'([a-zA-Z]+(?:\.[a-zA-Z]+)+)'/g)) assert.equal(typeof lookup(key), 'string', `${file}: ${key}`);
      for (const [, prefix] of inside.matchAll(/`([a-zA-Z]+(?:\.[a-zA-Z]+)*)\.\$\{/g)) assert.equal(typeof lookup(prefix), 'object', `${file}: ${prefix}`);
    }
  }
});

test('dữ liệu và chữ giao diện không chứa HTML', () => {
  for (const file of [...filesIn('data', '.json'), ...filesIn('i18n', '.json')]) assert.doesNotMatch(read(file), /<\/?[a-z]+[ >]/i, file);
});

test('danh sách chạy offline khớp với các file hiện có', () => {
  assert.equal(read('index.html'), createIndex(), 'Hãy chạy: npm run build');
  assert.equal(read('precache.js'), createPrecache(), 'Hãy chạy: npm run build');
});

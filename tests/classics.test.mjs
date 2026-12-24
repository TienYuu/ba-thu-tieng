import assert from 'node:assert/strict';
import test from 'node:test';
import './setup.mjs';
import { allLanguages } from '../src/core/catalog.js';

const works = allLanguages().flatMap(({ meta, path, readings }) => readings.list.filter(reading => reading.isClassic).map(work => ({ lang: meta.id, path, readings, work })));

test('mỗi tác phẩm có tác giả, giới thiệu, bản dịch, câu hỏi và nằm trong đúng một mức', () => {
  for (const { lang, path, work } of works) {
    const context = `${lang} ${work.name}`;
    assert.ok(work.author && work.year && work.about && work.summary && work.questions.length >= 3, context);
    assert.ok(work.paragraphs.every(paragraph => paragraph.translation && (lang !== 'zh' || paragraph.pinyin)), context);
    assert.equal(path.lessons.filter(lesson => lesson.readings.some(({ id }) => id === work.id)).length, 1, context);
  }
});

test('chạm từ nào trong tác phẩm Trung và Nga cũng có nghĩa', () => {
  for (const { lang, readings, work } of works) {
    const pieces = work.paragraphs.flatMap(paragraph => paragraph.pieces);
    if (lang !== 'en') assert.deepEqual(pieces.filter(({ text, form }) => !form && /\p{L}/u.test(text)).map(({ text }) => text), [], work.name);
    for (const { form } of pieces) if (form) assert.ok(readings.lookUp(form, work).meaning, `${work.name} ${form}`);
  }
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import './setup.mjs';
import { createQuestion, findItems, getItem, hasItem } from '../src/core/catalog.js';

const ROUNDS = 40; // câu hỏi có phần ngẫu nhiên nên phải tạo nhiều lần

test('mã của các mục cũ vẫn còn, nếu không người học sẽ mất tiến độ', () => {
  const known = JSON.parse(readFileSync(new URL('fixtures/item-ids.json', import.meta.url), 'utf8'));
  assert.deepEqual(known.filter(id => !hasItem(id)), []);
});

test('mọi câu hỏi đều hợp lệ', () => {
  for (const id of findItems()) {
    for (let i = 0; i < ROUNDS; i++) {
      const listen = Boolean(getItem(id).listenable) && i % 2 === 0;
      const question = createQuestion(id, { listen });
      const context = `${id}: ${JSON.stringify(question)}`;
      assert.ok(question.prompt && question.explanation && question.say, context);
      assert.ok(question.text || question.glyph || question.audio, context);
      assert.doesNotMatch(context, /undefined|\[object|\{\w+\}|(ask|explain)\.\w+\./, context);
      if (question.type === 'choice') {
        assert.equal(new Set(question.options).size, question.options.length, context);
        assert.ok(question.options.includes(question.answer) && question.options.length >= 2, context);
        if (!question.audio && getItem(id).kind !== 'pinyin') assert.equal(question.options.length, 4, context);
      }
      if (question.type === 'draw') assert.equal([...question.character].length, 1, context);
      if (question.type === 'type') assert.ok(question.answer, context);
    }
  }
});

test('chữ Hán cần viết đều có dữ liệu nét', () => {
  const strokes = JSON.parse(readFileSync(new URL('../data/zh/strokes.json', import.meta.url), 'utf8'));
  const known = new Set(strokes.map(entry => entry.c));
  for (const id of findItems({ lang: 'zh', skill: 'draw' })) {
    const { data } = getItem(id);
    for (const char of [data.char, ...data.writable]) assert.ok(known.has(char), char);
  }
});

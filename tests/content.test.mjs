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
      if (question.type === 'build') {
        const left = [...question.tiles];
        for (const tile of question.answer.split(' ')) assert.ok(left.includes(tile) && left.splice(left.indexOf(tile), 1), context);
        assert.ok(left.length <= 1 && question.tiles.length >= 3, context);
      }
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

test('chữ Hán cần viết đều có dữ liệu nét, mỗi chữ một dòng', () => {
  const text = readFileSync(new URL('../data/zh/strokes.json', import.meta.url), 'utf8');
  const strokes = JSON.parse(text);
  const known = new Set(strokes.map(entry => entry.c));
  // Khung viết chỉ đọc đúng dòng của chữ cần dùng, nên cách trình bày file là một phần của dữ liệu.
  for (const entry of strokes) assert.deepEqual(JSON.parse(text.split('\n').find(line => line.startsWith(`{"c":"${entry.c}"`)).replace(/,$/, '')), entry);
  for (const id of findItems({ lang: 'zh', skill: 'draw' })) {
    const { data } = getItem(id);
    for (const char of [data.char, ...data.writable]) assert.ok(known.has(char), char);
  }
});

test('chữ Nga cần viết đều có thứ tự nét', () => {
  const { letters } = JSON.parse(readFileSync(new URL('../data/ru/strokes.json', import.meta.url), 'utf8'));
  const known = new Map(letters.map(entry => [entry.char, entry.strokes]));
  for (const id of findItems({ lang: 'ru', skill: 'draw' })) {
    const { lower, upper, startsWords } = getItem(id).data;
    for (const char of startsWords === false ? [lower] : [lower, upper]) {
      const strokes = known.get(char);
      assert.ok(strokes?.length, char);
      for (const stroke of strokes) assert.ok(stroke.length >= 2 && stroke.flat().every(Number.isFinite), char);
    }
  }
});

test('nhận ra viết đúng và sai thứ tự nét', async () => {
  const { followsOrder } = await import('../src/writing/stroke-order.js');
  const { letters } = JSON.parse(readFileSync(new URL('../data/ru/strokes.json', import.meta.url), 'utf8'));
  const missed = [];
  for (const { char, strokes } of letters) {
    assert.ok(followsOrder(strokes, strokes), char);
    // cùng một hình nhưng viết ngược từ cuối về đầu
    const backwards = [...strokes].reverse().map(stroke => [...stroke].reverse());
    if (followsOrder(backwards, strokes)) missed.push(char);
  }
  assert.deepEqual(missed, []);
});

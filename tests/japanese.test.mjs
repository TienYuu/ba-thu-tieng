import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test, { beforeEach } from 'node:test';
import './setup.mjs';
import { createQuestion, findItems, getItem, getLanguage } from '../src/core/catalog.js';
import { dailyPlan } from '../src/core/plan.js';
import { recordAnswer } from '../src/core/progress.js';
import { importState } from '../src/core/store.js';
import { comparable } from '../src/core/util.js';

beforeEach(() => importState('{"c":{}}'));
const japanese = getLanguage('ja');
const formOf = (name, form) => japanese.verbs.find(verb => verb.text === name).forms[form].text;

test('chia động từ: ba nhóm và các ngoại lệ', () => {
  assert.deepEqual(['書く', '飲む', '食べる', '行く', '帰る', 'する', '来る'].map(verb => formOf(verb, 'te')), ['書いて', '飲んで', '食べて', '行って', '帰って', 'して', '来て']);
  assert.deepEqual(['買う', '話す', '見る', '帰る'].map(verb => formOf(verb, 'nai')), ['買わない', '話さない', '見ない', '帰らない']);
  assert.equal(japanese.verbs.find(verb => verb.text === '来る').forms.nai.kana, 'こない');
  for (const verb of japanese.verbs) for (const { text, wrong } of Object.values(verb.forms)) assert.ok(wrong.length >= 3 && !wrong.includes(text), `${verb.text} ${text}`);
});

test('bàn phím kana gõ được mọi câu trả lời, chữ có dấu ghép từ chữ gốc và dấu', () => {
  const keys = new Set([...japanese.keyboard.join('')].map(key => ({ '゛': '\u3099', '゜': '\u309a' })[key] ?? key));
  for (const id of findItems({ lang: 'ja', skill: 'type' })) {
    const { answer } = createQuestion(id);
    for (const char of comparable(answer).normalize('NFD')) assert.ok(keys.has(char), `${id}: ${answer} thiếu ${char}`);
  }
  assert.equal(comparable('コーヒー'), comparable('こーひー'));
});

test('câu nghe kana không có hai đáp án đọc giống nhau', () => {
  const soundOf = Object.fromEntries(japanese.kana.map(entry => [entry.char, entry.sound]));
  for (const { id } of japanese.kana) for (let i = 0; i < 40; i++) {
    const { options } = createQuestion(id, { listen: true });
    assert.equal(new Set(options.map(option => soundOf[option])).size, options.length, id);
  }
});

test('luyện nói: máy viết kanji, kana hay chữ số đều được, sai chỗ nào báo chỗ đó', () => {
  const say = (words, heard) => japanese.checkSpeech(words, [heard]);
  assert.equal(say(['私は', '水を', '飲みます。'], 'わたしは水をのみます').score, 1);
  assert.equal(say(['三', '時に', '帰ります。'], '3時に帰ります').score, 1);
  assert.deepEqual(say(['私は', '水を', '飲みます。'], '私はお茶を飲みます').words.map(word => word.isRight), [true, false, true]);
  assert.ok(!say(['学生', 'です。'], '先生です').isPassed);
});

test('mọi chữ để viết đều có dữ liệu nét, số nét khớp với số đường giữa', () => {
  const strokes = new Map(JSON.parse(readFileSync(new URL('../data/ja/strokes.json', import.meta.url), 'utf8')).map(entry => [entry.c, entry]));
  for (const id of findItems({ lang: 'ja', skill: 'draw' })) {
    const entry = strokes.get(getItem(id).data.char);
    assert.ok(entry?.s.length && entry.s.length === entry.m.length, id);
  }
  assert.deepEqual(['あ', 'ぬ', 'ほ', 'を', 'ネ', '食'].map(char => strokes.get(char).s.length), [3, 2, 4, 3, 4, 9]);
});

test('mỗi từ trong bài đọc và tác phẩm chạm vào đều có nghĩa, chữ Hán nào cũng có furigana', () => {
  for (const reading of japanese.readings.list) for (const { plain, pieces } of reading.paragraphs) {
    assert.equal(pieces.map(piece => piece.text).join(''), plain);
    for (const { text, form, ruby } of pieces) {
      if (/\p{L}/u.test(text)) assert.ok(form, `${reading.id}: ${text}`);
      if (/\p{Script=Han}/u.test(text)) assert.equal(ruby?.replace(/\[.+?\]/g, ''), text, `${reading.id}: ${text}`);
    }
  }
});

test('kế hoạch: học hết kana cơ bản rồi mới tới kanji', () => {
  const kanaStep = () => dailyPlan().steps.find(step => step.key === 'kana').start().ids.map(id => getItem(id).kind);
  assert.ok(kanaStep().every(kind => kind === 'kana'));
  for (const { id } of japanese.kana) recordAnswer(id, true);
  assert.ok(kanaStep().every(kind => kind === 'kanji'));
});

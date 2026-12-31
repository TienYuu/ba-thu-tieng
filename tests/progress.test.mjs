import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';
import './setup.mjs';
import { CONFIG } from '../src/config.js';
import { findItems } from '../src/core/catalog.js';
import { completeStep, dailyPlan, togglePart } from '../src/core/plan.js';
import { dueItems, recordAnswer, stage } from '../src/core/progress.js';
import { QuizSession, WritingSession } from '../src/core/sessions.js';
import { exportState, importState, store } from '../src/core/store.js';
import { today } from '../src/core/util.js';

beforeEach(() => importState('{"c":{}}'));

test('đọc được bản sao lưu của các bản trước và ghi lại không đổi', () => {
  const backup = { c: { zh9: [2, 20811, 3, 2], 'ep-take-off': [6, 20900, 9, 9] }, log: { 20800: [5, 4] }, tests: [{ l: 'all', d: 1, n: 10, ok: 7 }], set: { lv: 0, off: ['ru'] }, day: { d: 20810, done: ['py'] }, bk: 20800, bkz: 0, t0: 20790 };
  assert.equal(importState(JSON.stringify(backup)), 2);
  assert.deepEqual(JSON.parse(exportState()), backup);
});

test('bỏ qua dữ liệu lạ trong file sao lưu, file hỏng không làm mất tiến độ', () => {
  importState('{"c":{"zh1":[99,1,1,1],"khong-co":[1,1,1,1],"zh2":["x",1,1,1]},"tests":[{"l":"<b>","d":1,"n":1,"ok":1}]}');
  assert.deepEqual(Object.keys(store.state.cards), ['zh1']);
  assert.equal(store.state.cards.zh1.box, CONFIG.srs.intervals.length - 1);
  assert.deepEqual(store.state.tests, []);
  assert.throws(() => importState('[]'));
  assert.throws(() => importState('hỏng'));
  assert.equal(stage('zh1'), 'mastered');
});

test('ôn ngắt quãng: đúng thì giãn ra, sai thì quay lại ngày mai', () => {
  recordAnswer('zh1', true, true);
  assert.equal(store.state.cards.zh1.due, today() + 1);
  store.state.cards.zh1.due = today();
  assert.deepEqual(dueItems(), ['zh1']);
  recordAnswer('zh1', true, true);
  assert.deepEqual([store.state.cards.zh1.box, store.state.cards.zh1.due], [2, today() + 3]);
  recordAnswer('zh1', true, true); // chưa đến hạn thì không lên hộp
  assert.equal(store.state.cards.zh1.box, 2);
  recordAnswer('zh1', false, true);
  assert.deepEqual([store.state.cards.zh1.box, store.state.cards.zh1.due], [1, today() + 1]);
});

test('trả lời sai mãi thì quiz vẫn kết thúc', () => {
  const quiz = QuizSession.create(['zh1', 'zh2'], { lang: 'zh', back: 'zh' });
  let answers = 0;
  while (!quiz.finished) {
    quiz.choose(quiz.question.options.findIndex(option => option !== quiz.question.answer));
    quiz.advance();
    answers += 1;
  }
  assert.equal(answers, 2 * (1 + CONFIG.quiz.maxRetries));
  assert.deepEqual([quiz.correct, quiz.missed.length], [0, 2]);
});

test('bỏ qua câu không ghi kết quả, phiên lưu lại thì mở tiếp được', () => {
  const quiz = QuizSession.create(['py0-0', 'py0-1', 'py0-2'], { lang: 'zh', back: 'zh', mode: 'listen', isTest: true });
  quiz.skip();
  assert.equal(quiz.total, 2);
  const restored = QuizSession.restore(JSON.parse(JSON.stringify(quiz)));
  while (!restored.finished) { restored.choose(restored.question.options.indexOf(restored.question.answer)); restored.advance(); }
  assert.deepEqual(store.state.tests.map(({ total, correct }) => [total, correct]), [[2, 2]]);
  assert.equal(Object.keys(store.state.cards).length, 2);
});

test('kế hoạch: đủ các phần, đánh dấu xong, tắt được, và dừng mục mới khi tồn nhiều', () => {
  const keys = () => dailyPlan().steps.map(step => step.key);
  assert.deepEqual(keys(), ['py', 'zh', 'ru', 'en', 'fr', 'kana', 'ja', 'write', 'listen']);
  completeStep('py');
  assert.equal(dailyPlan().steps[0].done, true);
  togglePart('ru');
  assert.ok(!keys().includes('ru'));
  for (const id of findItems({ skill: 'choice' }).slice(0, 100)) store.state.cards[id] = { box: 1, due: today(), seen: 1, correct: 0 };
  const plan = dailyPlan();
  assert.equal(plan.paused, true);
  assert.deepEqual(plan.steps.filter(step => !step.done).map(step => step.key), ['review', 'listen']);
});

test('tập viết ghi kết quả khi sang chữ sau và hoàn thành bước trong kế hoạch', () => {
  const writing = WritingSession.create(['wzh1', 'wzh9'], { back: 'home', step: 'write' });
  writing.result = true;
  assert.equal(writing.advance(), true);
  assert.equal(writing.advance(), false);
  assert.deepEqual(Object.keys(store.state.cards), ['wzh1']);
  assert.ok(store.state.day.done.includes('write'));
});

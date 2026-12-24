import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';
import './setup.mjs';
import { CONFIG } from '../src/config.js';
import { createQuestion, findItems, getItem, getLanguage } from '../src/core/catalog.js';
import { ExamSession, selectExam } from '../src/core/exam.js';
import { dueItems, isSeen, recordAnswer, weakItems } from '../src/core/progress.js';
import { emptyState } from '../src/core/schema.js';
import { QuizSession } from '../src/core/sessions.js';
import { store } from '../src/core/store.js';
import { today } from '../src/core/util.js';
import { describe, sectionOf } from '../src/languages/describe.js';

beforeEach(() => { store.state = emptyState(today()); });

const newExam = () => ExamSession.create(selectExam(getLanguage('en').examSources, CONFIG.exam.questions), { lang: 'en', minutes: CONFIG.exam.minutes });

test('đề thi: đủ câu, không trùng, đủ mọi phần, đề sau ưu tiên câu chưa gặp', () => {
  const first = newExam();
  const ids = first.entries.map(entry => entry.id);
  assert.equal(new Set(ids).size, CONFIG.exam.questions);
  assert.equal(new Set(first.entries.map(entry => entry.source)).size, getLanguage('en').examSources.length);
  first.answers = first.questions.map(question => question.options.indexOf(question.answer));
  first.submit();
  assert.equal(newExam().entries.filter(entry => ids.includes(entry.id)).length, 0);
});

test('đề thi: chấm khi nộp, câu trống tính sai nhưng không vào lịch ôn, lưu lại thì làm tiếp được', () => {
  const exam = newExam();
  exam.choose(exam.questions[0].options.indexOf(exam.questions[0].answer));
  exam.goTo(1);
  exam.choose(exam.questions[1].options.findIndex(option => option !== exam.questions[1].answer));
  const restored = new ExamSession(JSON.parse(JSON.stringify(exam)));
  restored.submit();
  restored.submit();
  assert.equal(restored.correct, 1);
  assert.equal(Object.keys(store.state.cards).length, 2);
  assert.deepEqual(store.state.tests.map(({ total, correct }) => [total, correct]), [[CONFIG.exam.questions, 1]]);
  assert.equal(restored.bySource().reduce((sum, entry) => sum + entry.total, 0), CONFIG.exam.questions);
});

test('ghép câu: xếp đúng thì đúng, đảo hai ô thì sai', () => {
  const [id] = findItems({ lang: 'zh', skill: 'build' });
  for (const isRight of [true, false]) {
    const quiz = QuizSession.create([id], { lang: 'zh', back: 'zh', mode: 'build', isTest: true });
    const { tiles, answer } = quiz.question;
    const order = answer.split(' ').map(tile => tiles.indexOf(tile));
    if (!isRight) order.reverse();
    order.forEach(tile => quiz.toggleTile(tile));
    assert.equal(quiz.builtText === answer, isRight);
    quiz.pending = isRight;
    quiz.advance();
    assert.equal(quiz.correct, Number(isRight));
  }
});

test('sổ câu sai: mục sai nhiều đứng đầu, trả lời đúng thêm thì rời sổ, bài đọc không vào lịch ôn', () => {
  const [good, bad, worse] = findItems({ lang: 'zh', group: 'word', skill: 'choice' });
  const [reading] = findItems({ lang: 'zh', skill: 'read' });
  recordAnswer(good, true, true);
  recordAnswer(bad, false, true);
  recordAnswer(bad, true, false);
  recordAnswer(worse, false, true);
  recordAnswer(reading, false, true);
  assert.deepEqual(weakItems(), [worse, bad]);
  for (let i = 0; i < 2; i++) recordAnswer(bad, true, false);
  assert.deepEqual(weakItems(), [worse]);
  store.state.cards[reading].due = today();
  assert.ok(isSeen(reading) && !dueItems().includes(reading));
});

test('mục nào cũng có tên và phần để hiện trong sổ câu sai', () => {
  for (const id of findItems()) {
    const item = getItem(id);
    if (item.skill === 'read') continue;
    const { title, detail } = describe(item);
    assert.ok(title && detail && sectionOf(item, getLanguage(item.lang).meta), id);
  }
});

test('bài đọc: mọi từ Trung và Nga đều tra được nghĩa, chỗ trống khớp với câu hỏi', () => {
  for (const lang of ['zh', 'ru', 'en']) {
    const { list, lookUp } = getLanguage(lang).readings;
    for (const reading of list) {
      const pieces = reading.paragraphs.flatMap(paragraph => paragraph.pieces);
      for (const { form } of pieces) if (form) assert.ok(lookUp(form, reading).text && lookUp(form, reading).meaning, form);
      if (lang !== 'en') assert.deepEqual(pieces.filter(({ text, form }) => !form && /\p{L}/u.test(text)), [], reading.name);
      const gaps = pieces.map(({ gap }) => gap).filter(Boolean);
      if (gaps.length) assert.deepEqual(gaps, reading.questions.map((_, i) => i + 1), reading.name);
    }
  }
});

test('bảng chữ cái Nga đọc tên chữ, chỉ câu điền chữ thiếu đọc cả từ', () => {
  for (const { data: letter, id } of getLanguage('ru').items.filter(item => item.kind === 'letter')) {
    const heard = createQuestion(id, { listen: true });
    assert.equal(heard.say, letter.name);
    if (heard.type !== 'draw') assert.deepEqual([heard.audio, heard.answer], [letter.name, `${letter.upper} ${letter.lower}`]);
    const asked = createQuestion(id);
    assert.equal(asked.say, asked.text?.includes('_') ? letter.example : letter.name);
  }
});

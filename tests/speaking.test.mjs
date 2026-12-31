import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';
import './setup.mjs';
import { createQuestion, findItems, getItem, getLanguage } from '../src/core/catalog.js';
import { dueItems, isSeen, recordAnswer } from '../src/core/progress.js';
import { emptyState } from '../src/core/schema.js';
import { QuizSession } from '../src/core/sessions.js';
import { store } from '../src/core/store.js';
import { today } from '../src/core/util.js';
import { splitWords } from '../src/languages/speaking.js';

const engine = { react: () => {}, last: null };
globalThis.SpeechRecognition = class {
  start() { engine.last = this; engine.react(this); }
  stop() { this.onend(); }
  abort() { this.onerror({ error: 'aborted' }); this.onend(); }
};
const { cancelListening, listen } = await import('../src/core/listen.js');
const result = (...texts) => texts.map(transcript => ({ transcript }));

beforeEach(() => { store.state = emptyState(today()); });
const check = (lang, sentence, ...heard) => getLanguage(lang).checkSpeech(splitWords(sentence), heard);
const missed = outcome => outcome.words.filter(word => !word.isRight).map(word => word.text);

test('nói đúng thì đạt, dù máy viết khác: số, viết tắt, chữ hoa, dấu câu, ё, trọng âm', () => {
  for (const [lang, sentence, heard] of [
    ['en', 'I’ll be there at seven thirty.', 'I will be there at 7:30'],
    ['en', 'She paid twenty-five dollars.', 'she paid 25 dollars'],
    ['en', 'It costs two thousand five hundred.', 'it costs 2,500'],
    ['en', 'It’s nineteen ninety.', 'it is 1990'],
    ['ru', 'Мне двадцать пять лет.', 'мне 25 лет'],
    ['ru', 'Самолёт взлетел.', 'самолет взлетел'],
    ['zh', '他十八岁。', '她18岁'],
    ['zh', '这个一百二十块。', '这个120块'],
    ['zh', '一共一百零五块。', '一共105块'],
    ['zh', '二零二六年我在这里。', '2026年我在这里'],
  ]) {
    const outcome = check(lang, sentence, heard);
    assert.deepEqual([outcome.score, outcome.isPassed], [1, true], `${sentence} / ${heard}: ${JSON.stringify(outcome)}`);
  }
});

test('chỉ ra đúng từ nói sai hoặc bỏ sót, lấy cách hiểu khớp nhất', () => {
  assert.deepEqual(missed(check('en', 'We need to leave now.', 'we need to live now')), ['leave']);
  assert.deepEqual(missed(check('ru', 'Я люблю чёрный чай.', 'я люблю чай')), ['чёрный']);
  assert.deepEqual(missed(check('zh', '我想买水。', '我想卖水')), ['买']);
  assert.equal(check('en', 'We need to leave now.', 'we need to live now', 'we need to leave now').score, 1);
  assert.equal(check('en', 'Good morning', 'good evening').isPassed, false);
  assert.equal(check('en', 'We need to leave now.', 'completely different words').score, 0);
});

test('câu mẫu nào đọc đúng nguyên văn cũng đạt tuyệt đối', () => {
  for (const id of findItems({ skill: 'speak' })) {
    const { words, answer } = createQuestion(id);
    const { score } = getLanguage(getItem(id).lang).checkSpeech(words, [answer.toLowerCase()]);
    assert.equal(score, 1, id);
    assert.equal(words.join(getLanguage(getItem(id).lang).meta.isUnspaced ? '' : ' '), answer);
  }
});

test('nói lại nhiều lần, chỉ cần một lần đạt; quen rồi thì giấu câu mẫu và không vào lịch ôn chung', () => {
  const [id] = findItems({ lang: 'en', skill: 'speak' });
  const session = QuizSession.create([id], { lang: 'en', back: 'en', mode: 'speak' });
  assert.equal(session.question.fromMemory, false);
  session.advance();
  assert.equal(session.finished, false);
  session.addSpeech({ isPassed: true });
  session.addSpeech({ isPassed: false });
  session.advance();
  assert.deepEqual([session.finished, session.correct, isSeen(id)], [true, 1, true]);
  store.state.cards[id].due = today();
  assert.deepEqual(dueItems(), []);
  recordAnswer(id, true, true);
  assert.equal(createQuestion(id).fromMemory, true);
});

test('nghe micro: lấy mọi cách hiểu, báo lỗi quyền, mạng, im lặng và khi bị ngắt', async () => {
  const heard = [];
  engine.react = mic => { mic.onresult({ results: [result('hello')] }); mic.onresult({ results: [result('hello there', 'hello dear')] }); mic.onend(); };
  assert.deepEqual(await listen('en-US', { onPartial: text => heard.push(text) }), { status: 'ok', texts: ['hello there', 'hello dear'] });
  assert.deepEqual([heard, engine.last.lang], [['hello', 'hello there'], 'en-US']);
  for (const [error, status] of [['not-allowed', 'blocked'], ['network', 'network'], ['no-speech', 'silent']]) {
    engine.react = mic => { mic.onerror({ error }); mic.onend(); };
    assert.equal((await listen('en-US')).status, status);
  }
  engine.react = () => {};
  const waiting = listen('en-US');
  cancelListening();
  assert.equal((await waiting).status, 'stopped');
});

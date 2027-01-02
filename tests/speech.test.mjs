import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';
import { CONFIG } from '../src/config.js';

const synth = { voices: [], speaking: false, pending: false, cancelled: 0, last: null, react: () => {}, getVoices() { return this.voices; }, cancel() { this.cancelled += 1; }, speak(entry) { this.last = entry; this.react(entry); } };
globalThis.speechSynthesis = synth;
globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
const { speak, speakLines, stopPlaying } = await import('../src/core/speech.js');
const russian = { lang: 'ru_RU' };

beforeEach(() => Object.assign(synth, { voices: [russian], speaking: false, cancelled: 0, react: entry => entry.onstart() }));

test('đọc bằng giọng đúng ngôn ngữ, bỏ dấu trọng âm, chỉ dừng khi đang đọc', async () => {
  assert.equal(await speak('вода\u0301', 'ru-RU'), 'ok');
  assert.deepEqual([synth.last.voice, synth.last.text, synth.cancelled], [russian, 'вода', 0]);
  synth.speaking = true;
  await speak('дом', 'ru-RU');
  assert.equal(synth.cancelled, 1);
});

test('báo khi máy thiếu giọng, báo lỗi, hoặc có tên giọng mà im lặng', async t => {
  synth.react = entry => entry.onerror({ error: 'voice-unavailable' });
  assert.equal(await speak('дом', 'ru-RU'), 'no-voice');
  synth.react = entry => entry.onerror({ error: 'interrupted' });
  assert.equal(await speak('дом', 'ru-RU'), 'ok');
  t.mock.timers.enable({ apis: ['setTimeout'] });
  synth.react = () => {};
  const silent = speak('дом', 'ru-RU');
  t.mock.timers.tick(CONFIG.speech.startTimeout);
  assert.equal(await silent, 'no-voice');
  synth.voices = [{ lang: 'en-US' }];
  assert.equal(await speak('дом', 'ru-RU'), 'no-voice');
});

test('bài nghe đọc lần lượt từng câu, mỗi vai một cao độ', async () => {
  const heard = [];
  const shown = [];
  synth.react = entry => { heard.push([entry.text, entry.pitch]); entry.onstart(); entry.onend(); };
  const lines = [{ text: 'раз', who: 0 }, { text: 'два', who: 1 }];
  assert.equal(await speakLines(lines, 'ru-RU', { onLine: i => shown.push(i) }), 'done');
  assert.deepEqual(heard, [['раз', CONFIG.speech.pitches[0]], ['два', CONFIG.speech.pitches[1]]]);
  assert.deepEqual(shown, [0, 1]);
});

test('bài nghe thôi đọc khi bấm dừng, khi có tiếng khác chen vào, và báo khi thiếu giọng', async () => {
  const lines = [{ text: 'раз' }, { text: 'два' }];
  const stopped = speakLines(lines, 'ru-RU');
  stopPlaying();
  assert.equal(await stopped, 'stopped');
  const interrupted = speakLines(lines, 'ru-RU');
  await speak('дом', 'ru-RU');
  assert.equal(await interrupted, 'stopped');
  assert.equal(synth.last.text, 'дом');
  synth.react = entry => entry.onerror({ error: 'voice-unavailable' });
  assert.equal(await speakLines(lines, 'ru-RU'), 'no-voice');
});

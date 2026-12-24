import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';
import { CONFIG } from '../src/config.js';

const synth = { voices: [], speaking: false, pending: false, cancelled: 0, last: null, react: () => {}, getVoices() { return this.voices; }, cancel() { this.cancelled += 1; }, speak(entry) { this.last = entry; this.react(entry); } };
globalThis.speechSynthesis = synth;
globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
const { speak } = await import('../src/core/speech.js');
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

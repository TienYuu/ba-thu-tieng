import { CONFIG } from '../config.js';
import { stripStress } from './util.js';

const synth = globalThis.speechSynthesis;
synth?.getVoices(); // một số trình duyệt chỉ nạp danh sách giọng sau lần gọi đầu

/** Lỗi do chính app dừng câu cũ để đọc câu mới, không phải do máy. */
const STOPPED = ['interrupted', 'canceled'];
let utterance = null; // giữ lại, nếu không trình duyệt có thể dọn mất khi đang đọc
let turn = 0; // tăng mỗi khi có tiếng mới hoặc bấm dừng, để bài nghe đang đọc dở biết mà thôi
let release = () => {};

/**
 * Đọc bằng giọng có sẵn trên máy. Trả về 'ok', 'unsupported' hoặc 'no-voice'.
 * Có máy kê tên giọng nhưng chưa tải dữ liệu nên im lặng, vì vậy phải chờ tới khi máy thật sự bắt đầu đọc.
 */
export function speak(text, locale, options) {
  turn += 1;
  release();
  return utter(text, locale, options);
}

/** pitch: cao độ giọng. onEnd(kết quả): gọi khi đọc xong, bị dừng hoặc gặp lỗi. */
async function utter(text, locale, { slow = false, pitch, onEnd } = {}) {
  if (!synth) return 'unsupported';
  const voices = synth.getVoices();
  const voice = voices.find(v => v.lang.replace('_', '-') === locale) ?? voices.find(v => v.lang.startsWith(locale.slice(0, 2)));
  if (voices.length && !voice) return 'no-voice';
  // Trên Android, gọi cancel() khi không có gì đang đọc có thể làm mất câu kế tiếp.
  if (synth.speaking || synth.pending) synth.cancel();
  return new Promise(resolve => {
    const mine = new SpeechSynthesisUtterance(/\u0301/.test(text) ? stripStress(text) : text);
    utterance = mine;
    mine.lang = locale;
    if (voice) mine.voice = voice;
    mine.rate = slow ? CONFIG.speech.slowRate : CONFIG.speech.rate;
    if (pitch) mine.pitch = pitch;
    mine.onend = () => onEnd?.('ok');
    mine.onstart = () => resolve('ok');
    mine.onerror = ({ error }) => {
      const result = STOPPED.includes(error) ? 'ok' : 'no-voice';
      resolve(result);
      onEnd?.(result);
    };
    setTimeout(() => resolve(utterance === mine ? 'no-voice' : 'ok'), CONFIG.speech.startTimeout);
    synth.speak(mine);
  });
}

/**
 * Đọc lần lượt nhiều câu: lines là [{ text, who? }], mỗi vai một cao độ giọng. onLine(i) được gọi trước mỗi câu.
 * Trả về 'done', 'stopped' (bấm dừng hoặc có tiếng khác chen vào), 'unsupported' hoặc 'no-voice'.
 */
export async function speakLines(lines, locale, { slow = false, onLine = () => {} } = {}) {
  stopPlaying();
  const mine = turn;
  for (const [i, { text, who = 0 }] of lines.entries()) {
    onLine(i);
    const ended = new Promise(resolve => { release = resolve; });
    const started = utter(text, locale, { slow, pitch: CONFIG.speech.pitches[who], onEnd: release });
    for (const step of [Promise.race([started, ended]), ended]) { // bấm dừng thì không chờ máy bắt đầu đọc
      const result = await step;
      if (turn !== mine) return 'stopped';
      if (result !== 'ok') return result;
    }
  }
  return 'done';
}
/** Dừng bài nghe đang đọc. */
export function stopPlaying() {
  turn += 1;
  release();
  if (synth?.speaking || synth?.pending) synth.cancel();
}

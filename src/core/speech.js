import { CONFIG } from '../config.js';
import { stripStress } from './util.js';

const synth = globalThis.speechSynthesis;
synth?.getVoices(); // một số trình duyệt chỉ nạp danh sách giọng sau lần gọi đầu

/** Lỗi do chính app dừng câu cũ để đọc câu mới, không phải do máy. */
const STOPPED = ['interrupted', 'canceled'];
let utterance = null; // giữ lại, nếu không trình duyệt có thể dọn mất khi đang đọc

/**
 * Đọc bằng giọng có sẵn trên máy. Trả về 'ok', 'unsupported' hoặc 'no-voice'.
 * Có máy kê tên giọng nhưng chưa tải dữ liệu nên im lặng, vì vậy phải chờ tới khi máy thật sự bắt đầu đọc.
 */
export async function speak(text, locale, { slow = false } = {}) {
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
    mine.onstart = () => resolve('ok');
    mine.onerror = ({ error }) => resolve(STOPPED.includes(error) ? 'ok' : 'no-voice');
    setTimeout(() => resolve(utterance === mine ? 'no-voice' : 'ok'), CONFIG.speech.startTimeout);
    synth.speak(mine);
  });
}

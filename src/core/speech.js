import { CONFIG } from '../config.js';
import { stripStress } from './util.js';

const synth = globalThis.speechSynthesis;
synth?.getVoices(); // một số trình duyệt chỉ nạp danh sách giọng sau lần gọi đầu

/** Đọc bằng giọng có sẵn trên máy. Trả về 'ok', 'unsupported' hoặc 'no-voice'. */
export function speak(text, locale, { slow = false } = {}) {
  if (!synth) return 'unsupported';
  const voices = synth.getVoices();
  const voice = voices.find(v => v.lang.replace('_', '-') === locale) ?? voices.find(v => v.lang.startsWith(locale.slice(0, 2)));
  if (voices.length && !voice) return 'no-voice';
  const utterance = new SpeechSynthesisUtterance(/\u0301/.test(text) ? stripStress(text) : text);
  utterance.lang = locale;
  if (voice) utterance.voice = voice;
  utterance.rate = slow ? CONFIG.speech.slowRate : CONFIG.speech.rate;
  synth.cancel();
  synth.speak(utterance);
  return 'ok';
}

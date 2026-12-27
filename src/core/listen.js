import { CONFIG } from '../config.js';

const engine = () => globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;
/** Trình duyệt có bộ nhận giọng nói hay không. Firefox chưa có. */
export const canListen = () => Boolean(engine());

/** Lỗi của trình duyệt đổi thành kết quả để giao diện giải thích. Lỗi lạ thì coi như không nghe được gì. */
const PROBLEMS = {
  'not-allowed': 'blocked', 'service-not-allowed': 'blocked', 'audio-capture': 'no-mic',
  network: 'network', 'language-not-supported': 'no-language', aborted: 'stopped',
};
let active = null;

/** Người học bấm dừng: chấm phần đã nghe được. */
export const finishListening = () => active?.stop();
/** Bỏ dở, ví dụ khi rời trang. */
export const cancelListening = () => active?.abort();

/**
 * Nghe người học nói một câu. Trả về { status, texts }:
 *   status: 'ok' | 'silent' | 'blocked' | 'no-mic' | 'network' | 'no-language' | 'stopped' | 'unsupported'
 *   texts: các cách hiểu câu vừa nghe, cách máy tin nhất đứng đầu
 * onPartial(text) được gọi liên tục trong lúc nói.
 */
export function listen(locale, { onPartial = () => {} } = {}) {
  const Recognition = engine();
  if (!Recognition) return Promise.resolve({ status: 'unsupported', texts: [] });
  cancelListening();
  globalThis.speechSynthesis?.cancel(); // không để micro nghe thấy giọng đọc mẫu
  return new Promise(resolve => {
    const recognition = new Recognition();
    let texts = [];
    let problem = null;
    const timer = setTimeout(() => recognition.stop(), CONFIG.speaking.maxSeconds * 1000);
    Object.assign(recognition, { lang: locale, interimResults: true, continuous: false, maxAlternatives: CONFIG.speaking.alternatives });
    recognition.onresult = ({ results }) => {
      const parts = [...results].map(result => [...result].map(({ transcript }) => transcript));
      const count = Math.max(...parts.map(part => part.length));
      texts = Array.from({ length: count }, (_, i) => parts.map(part => part[i] ?? part[0]).join(' ').trim()).filter(Boolean);
      onPartial(texts[0] ?? '');
    };
    recognition.onerror = ({ error }) => { problem = PROBLEMS[error] ?? null; };
    recognition.onend = () => {
      clearTimeout(timer);
      if (active === recognition) active = null;
      resolve(problem ? { status: problem, texts: [] } : { status: texts.length ? 'ok' : 'silent', texts });
    };
    active = recognition;
    try {
      recognition.start();
    } catch {
      problem = 'stopped';
      recognition.onend();
    }
  });
}

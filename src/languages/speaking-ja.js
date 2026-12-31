import { CONFIG } from '../config.js';

const DIGITS = /\d+/g;
/** 0 tới 9, rồi 10, 100, 1000 viết bằng chữ Hán. */
const ONES = ['', '\u4e00', '\u4e8c', '\u4e09', '\u56db', '\u4e94', '\u516d', '\u4e03', '\u516b', '\u4e5d'];
const PLACES = ['', '\u5341', '\u767e', '\u5343'];
const MYRIAD = '\u4e07';
const HAN = /\p{Script=Han}/u;
const SOUND = /[\p{L}\p{N}\u30fc]/u;

function numeral(digits) {
  const value = Number(digits);
  if (!value || value >= 1e8) return digits;
  const small = part => [...String(part)].map((digit, i, all) => {
    const place = all.length - 1 - i;
    return digit === '0' ? '' : (digit === '1' && place ? '' : ONES[digit]) + PLACES[place];
  }).join('');
  return (value >= 1e4 ? small(Math.floor(value / 1e4)) + MYRIAD : '') + (value % 1e4 ? small(value % 1e4) : '');
}
const toHiragana = text => text.replace(/[\u30a1-\u30f6]/g, char => String.fromCharCode(char.charCodeAt(0) - 0x60));
/** Máy hay viết số bằng chữ số, đưa hết về chữ Hán. */
const normal = text => text.normalize('NFKC').toLowerCase().replace(DIGITS, numeral);

/**
 * Chấm câu nói tiếng Nhật. Một từ có thể viết bằng kanji hoặc kana, nên so cả mặt chữ lẫn cách đọc, khớp một trong hai là đúng.
 *   readings: { mặt chữ có kanji: [cách đọc kana] }
 * Trả về cùng dạng với createSpeechCheck.
 */
export function createJapaneseSpeechCheck(readings) {
  const forms = new Map(Object.entries(readings).map(([text, sounds]) => [normal(text), sounds[0]]));
  const longest = Math.max(...[...forms.keys()].map(form => form.length));

  /** Câu thành từng âm kana { key, from: vị trí trong câu }. Chữ Hán không có trong bảng thì giữ nguyên. */
  function soundsOf(text) {
    const out = [];
    for (let i = 0; i < text.length;) {
      let size = HAN.test(text[i]) ? Math.min(longest, text.length - i) : 0;
      while (size && !forms.has(text.slice(i, i + size))) size -= 1;
      const sound = size ? forms.get(text.slice(i, i + size)) : text[i];
      for (const key of toHiragana(sound)) if (SOUND.test(key)) out.push({ key, from: i });
      i += size || 1;
    }
    return out;
  }
  const charsOf = text => [...text].map((key, from) => ({ key: toHiragana(key), from })).filter(({ key }) => SOUND.test(key));

  /** Vị trí trong câu mẫu của các mảnh không khớp (dãy con chung dài nhất). */
  function missedIn(target, heard) {
    const table = Array.from({ length: target.length + 1 }, () => new Array(heard.length + 1).fill(0));
    for (let i = target.length - 1; i >= 0; i--) {
      for (let j = heard.length - 1; j >= 0; j--) table[i][j] = target[i].key === heard[j].key ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
    const missed = new Set();
    for (let i = 0, j = 0; i < target.length;) {
      if (j < heard.length && target[i].key === heard[j].key) { i += 1; j += 1; } else if (j >= heard.length || table[i + 1][j] >= table[i][j + 1]) { missed.add(target[i].from); i += 1; } else j += 1;
    }
    return missed;
  }

  return function check(words, texts) {
    const parts = words.map(normal);
    const text = parts.join('');
    const starts = parts.map((_, i) => parts.slice(0, i).join('').length);
    const results = texts.map(heard => {
      const said = normal(heard);
      const attempts = [missedIn(soundsOf(text), soundsOf(said)), missedIn(charsOf(text), charsOf(said))];
      const checked = words.map((word, i) => ({ text: word, isRight: attempts.some(missed => ![...missed].some(at => at >= starts[i] && at < starts[i] + parts[i].length)) }));
      const spoken = checked.filter((_, i) => SOUND.test(parts[i]));
      const score = spoken.length ? spoken.filter(word => word.isRight).length / spoken.length : 0;
      return { heard, words: checked, score, isPassed: score >= (spoken.length > CONFIG.speaking.shortSentence ? CONFIG.speaking.pass : 1) };
    });
    return results.reduce((best, result) => (result.score > best.score ? result : best));
  };
}

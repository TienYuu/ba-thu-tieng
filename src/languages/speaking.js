import { CONFIG } from '../config.js';
import { hasItem } from '../core/catalog.js';
import { t } from '../core/i18n.js';
import { score } from '../core/progress.js';
import { stripStress } from '../core/util.js';

const PREFIX = 'sp-';
const speechIdOf = wordId => PREFIX + wordId;
/** Các câu để nói của một loạt từ. */
export const speechFor = wordIds => wordIds.map(speechIdOf).filter(hasItem);

const WORDS = /[\p{L}\p{M}\p{N}]+/gu;
const APOSTROPHES = /[\u2018\u2019\u02bc]/g;
const HAN = /\p{Script=Han}/u;
const DIGITS = /^\d+$/;

/**
 * Chấm câu nói bằng cách so chữ máy nghe được với câu mẫu.
 *   meta.numbers:      { chữ: giá trị }, giá trị "x100" là nhân lên 100. Máy hay viết số bằng chữ số.
 *   meta.contractions: { "n't": " not" } mở rộng dạng viết tắt
 *   sounds:            { "tā": "他她它" } chữ Hán đồng âm được coi là như nhau, với tiếng Pháp là danh sách từ đồng âm
 */
export function createSpeechCheck(meta, sounds = {}) {
  const numbers = new Map(Object.entries(meta.numbers ?? {}));
  const contractions = Object.entries(meta.contractions ?? {});
  const readings = new Map();
  for (const [sound, chars] of Object.entries(sounds)) for (const char of chars) readings.set(char, [...(readings.get(char) ?? []), sound]);

  const normal = text => contractions.reduce((result, [short, full]) => result.replaceAll(short, full), stripStress(text).replace(/\u0451/g, '\u0435').replace(APOSTROPHES, "'"));

  /** Tách thành các mảnh { key, from }, chữ Hán thì mỗi chữ một mảnh. from là vị trí của từ hiển thị. */
  function keysOf(word, from) {
    const parts = normal(word).match(WORDS) ?? [];
    return parts.flatMap(part => (HAN.test(part) ? part.match(/\p{Script=Han}|[^\p{Script=Han}]+/gu) : [part])).map(key => ({ key, from: [from] }));
  }
  /** Gộp các chữ chỉ số đứng liền nhau thành chữ số: "twenty five" và "25" cùng thành 25. */
  function joinNumbers(keys) {
    const out = [];
    let run = null; // { digits: phần đã xong, value: phần đang cộng, from }
    const close = () => {
      if (run) out.push({ key: `${run.digits}${run.value}`, from: [...new Set(run.from)] });
      run = null;
    };
    for (const { key, from } of keys) {
      const value = DIGITS.test(key) ? key : numbers.get(key);
      if (value === undefined) { close(); out.push({ key, from }); continue; }
      run ??= { digits: '', value: null, from: [] };
      run.from.push(...from);
      if (Number(value) === 0 && run.value >= 100) continue; // số không ở giữa, như trong 105 của tiếng Trung
      if (String(value).startsWith('x')) {
        const factor = Number(value.slice(1));
        const inner = run.value === null ? 1 : run.value % factor || 1;
        run.value = run.value === null ? factor : run.value - (run.value % factor) + inner * factor;
      } else if (run.value === null) run.value = Number(value);
      else if (run.value && Number(value) && run.value % 10 ** String(value).length === 0) run.value += Number(value);
      else { run.digits += run.value; run.value = Number(value); }
    }
    close();
    return out;
  }
  const isSame = (a, b) => a === b || Boolean(readings.get(a)?.some(sound => readings.get(b)?.includes(sound)));

  /** Các mảnh của câu mẫu khớp với câu nghe được, giữ đúng thứ tự (dãy con chung dài nhất). */
  function matched(target, heard) {
    const table = Array.from({ length: target.length + 1 }, () => new Array(heard.length + 1).fill(0));
    for (let i = target.length - 1; i >= 0; i--) {
      for (let j = heard.length - 1; j >= 0; j--) table[i][j] = isSame(target[i].key, heard[j].key) ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
    const found = new Set();
    for (let i = 0, j = 0; i < target.length && j < heard.length;) {
      if (isSame(target[i].key, heard[j].key)) { found.add(i); i += 1; j += 1; } else if (table[i + 1][j] >= table[i][j + 1]) i += 1; else j += 1;
    }
    return found;
  }

  /**
   * words: câu mẫu tách theo từ hiển thị, texts: các cách máy hiểu câu nói.
   * Trả về cách khớp nhất: { heard, words: [{ text, isRight }], score: 0 tới 1, isPassed }.
   */
  return function check(words, texts) {
    const target = joinNumbers(words.flatMap(keysOf));
    const results = texts.map(heard => {
      const found = matched(target, joinNumbers(heard.split(/\s+/).flatMap(keysOf)));
      const missed = new Set(target.flatMap(({ from }, i) => (found.has(i) ? [] : from)));
      const score = target.length ? found.size / target.length : 0;
      return { heard, words: words.map((text, i) => ({ text, isRight: !missed.has(i) })), score, isPassed: score >= (target.length > CONFIG.speaking.shortSentence ? CONFIG.speaking.pass : 1) };
    });
    return results.reduce((best, result) => (result.score > best.score ? result : best));
  };
}

/** Tách câu mẫu thành các từ để tô màu, dấu câu đi liền với từ trước. Tiếng Trung tách theo chữ. */
export const splitWords = text => (HAN.test(text) ? text.match(/\p{Script=Han}[^\p{Script=Han}\p{L}\p{N}]*|[^\p{Script=Han}]+/gu) : text.split(' '));

/**
 * Bài nói lấy từ câu ví dụ của một bộ từ. Lúc đầu nhìn câu rồi đọc to, khi đã quen thì chỉ thấy nghĩa và phải tự nói.
 * split: cách tách câu mẫu thành từ, tiếng Nhật đã tách sẵn trong dữ liệu.
 * Không nằm trong lịch ôn chung (isReviewable: false), vì không phải lúc nào cũng nói to được.
 */
export function createSpeaking(vocabulary, { split = word => splitWords(word.example.plain) } = {}) {
  const items = vocabulary.words.map(word => ({ id: speechIdOf(word.id), baseId: word.id, group: vocabulary.group, kind: 'speech', skill: 'speak', isReviewable: false, data: word }));
  function question({ id, data: word }) {
    const fromMemory = (score(id)?.box ?? 0) > 1;
    return {
      type: 'speak', prompt: t(fromMemory ? 'ask.speech.recall' : 'ask.speech.read'), text: fromMemory ? word.translation : word.example.plain,
      ...(!fromMemory && { hint: word.examplePinyin ?? word.translation }), answer: word.example.plain, fromMemory, say: word.example.plain,
      words: split(word), explanation: vocabulary.explain(word),
    };
  }
  return { items, question };
}

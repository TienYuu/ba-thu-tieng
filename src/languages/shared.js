import { CONFIG } from '../config.js';
import { shuffle, unique } from '../core/util.js';

/**
 * Câu hỏi là dữ liệu thuần, giao diện quyết định cách vẽ:
 *   type: 'choice' | 'draw' | 'type' | 'build' (tiles: các ô, answer: các ô đúng nối bằng dấu cách)
 *         | 'speak' (words: câu mẫu tách theo từ, fromMemory: đang giấu câu mẫu)
 *   prompt, text, hint, glyph: phần đề bài
 *   audio: chữ cần đọc, có nghĩa là câu nghe
 *   say: chữ đọc khi bấm Nghe sau khi trả lời
 *   layout: 'list' | 'pair' | 'glyph' | 'han'
 *   explanation: chữ có đánh dấu, xem ui/markup.js
 */
export function choice(answer, candidates, rest) {
  const wrong = unique(candidates).filter(option => option !== answer).slice(0, CONFIG.quiz.options - 1);
  return { type: 'choice', layout: 'list', answer, options: shuffle([answer, ...wrong]), ...rest };
}
export const fixedChoice = (answer, options, rest) => ({ type: 'choice', layout: 'list', answer, options, ...rest });

/** Phương án sai: ưu tiên mục cùng nhóm, sau đó tới các mục còn lại. */
export function distractors(records, record, field, groupOf) {
  const rest = records.filter(other => other !== record);
  const near = rest.filter(other => groupOf(other) === groupOf(record));
  const far = rest.filter(other => groupOf(other) !== groupOf(record));
  return [...shuffle(near), ...shuffle(far)].map(other => other[field]);
}

export const BLANK = '___';
/** Tách câu ví dụ có cụm đánh dấu trong { }. */
export function parseExample(example) {
  const form = example.match(/\{(.+?)\}/)[1];
  return { form, plain: example.replace(/[{}]/g, ''), gap: example.replace(/\{.+?\}/, BLANK), marked: example.replace('{', '**').replace('}', '**') };
}
export const fillBlank = (sentence, answer) => sentence.replace(BLANK, answer);
export const blankAfter = subject => `${subject} ${BLANK}`;

/** Đánh dấu chữ phụ, giao diện hiện nhạt hơn. */
export const dim = text => `~${text}~`;
export const lines = (...parts) => parts.filter(Boolean).join('\n');

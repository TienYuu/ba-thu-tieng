import { t } from '../core/i18n.js';
import { unique } from '../core/util.js';
import { choice } from './shared.js';

const TILE = '|';
const GAP = /(\[\d+\])/;
const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Bài đọc: { readings: [{ id, name, summary, part?, paragraphs: [{ text, translation?, pinyin? }], questions }], glossary }.
 * glossary: dạng trong bài thành { word: mã từ vựng } hoặc { base?, pinyin?, meaning }.
 * Câu hỏi cần có bài đọc bên cạnh nên không nằm trong lịch ôn (isReviewable: false).
 */
export function createReadings(file, words = []) {
  const { readings, glossary } = file;
  const byId = new Map(words.map(word => [word.id, word]));
  const forms = Object.keys(glossary).sort((a, b) => b.length - a.length).map(escapeRegExp);
  const pattern = new RegExp(`(?<!\\p{L})(${forms.join('|')})(?!\\p{L})`, 'giu');

  const entryOf = text => (Object.hasOwn(glossary, text.toLowerCase()) ? text.toLowerCase() : null);
  /** Tách đoạn văn thành các mảnh: { text, form } với form là khóa trong glossary, hoặc { gap } là chỗ trống. */
  const pieces = text => text.split(GAP).flatMap(part => {
    if (GAP.test(part)) return [{ gap: Number(part.slice(1, -1)) }];
    const parts = part.includes(TILE) ? part.split(TILE) : part.split(pattern);
    return parts.filter(Boolean).map(piece => ({ text: piece, form: entryOf(piece) }));
  });
  function lookUp(form) {
    const { word, ...own } = glossary[form];
    const source = byId.get(word);
    return source ? { text: source.text, pinyin: source.pinyin, meaning: source.meaning, wordId: word } : { text: own.base ?? form, ...own };
  }

  const items = readings.flatMap(reading => reading.questions.map((question, i) => (
    { id: question.id, group: 'reading', kind: 'reading', skill: 'read', isReviewable: false, data: { ...question, number: i + 1, source: reading.name } })));
  const question = ({ data }) => choice(data.answer, data.distractors, {
    prompt: data.prompt ?? t('ask.gap', data), text: data.source, say: data.answer, explanation: data.explanation,
  });

  const list = readings.map(reading => ({
    ...reading,
    paragraphs: reading.paragraphs.map(paragraph => ({ ...paragraph, plain: paragraph.text.replaceAll(TILE, ''), pieces: pieces(paragraph.text) })),
  }));
  /** Mã các từ vựng của app có trong bài, để biết người học đã học bao nhiêu từ. */
  const wordIdsIn = reading => unique(reading.paragraphs.flatMap(paragraph => paragraph.pieces.map(piece => piece.form && glossary[piece.form].word).filter(Boolean)));
  return { list, items, question, lookUp, wordIdsIn };
}

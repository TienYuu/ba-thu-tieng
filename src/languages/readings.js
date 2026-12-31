import { t } from '../core/i18n.js';
import { unique } from '../core/util.js';
import { choice } from './shared.js';

const TILE = '|';
const GAP = /(\[\d+\])/;
const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Bài đọc: { readings: [{ id, name, summary, part?, paragraphs: [{ text, translation?, pinyin?, furigana? }], questions }], glossary }.
 * furigana: như text, sau mỗi cụm kanji có cách đọc trong [ ].
 * glossary: dạng trong bài thành { word: mã từ vựng } hoặc { base?, pinyin?, meaning }.
 * classics: { works: [{ ...như một bài đọc, author, year, about, isRetold?, glossary }] }, mỗi tác phẩm có chú giải riêng.
 * Câu hỏi cần có bài đọc bên cạnh nên không nằm trong lịch ôn (isReviewable: false).
 */
export function createReadings(file, classics, words = []) {
  const readings = [...file.readings, ...classics.works.map(work => ({ ...work, isClassic: true }))]
    .map(reading => ({ ...reading, glossary: { ...file.glossary, ...reading.glossary } }));
  const byId = new Map(words.map(word => [word.id, word]));

  function patternOf(glossary) {
    const forms = Object.keys(glossary).sort((a, b) => b.length - a.length).map(escapeRegExp);
    return new RegExp(`(?<!\\p{L})(${forms.join('|')})(?!\\p{L})`, 'giu');
  }
  const entryOf = (text, glossary) => (Object.hasOwn(glossary, text.toLowerCase()) ? text.toLowerCase() : null);
  /** Tách đoạn văn thành các mảnh: { text, form } với form là khóa trong glossary, hoặc { gap } là chỗ trống. */
  const pieces = (text, glossary, pattern) => text.split(GAP).flatMap(part => {
    if (GAP.test(part)) return [{ gap: Number(part.slice(1, -1)) }];
    const parts = part.includes(TILE) ? part.split(TILE) : part.split(pattern);
    return parts.filter(Boolean).map(piece => ({ text: piece, form: entryOf(piece, glossary) }));
  });
  function lookUp(form, { glossary }) {
    const { word, ...own } = glossary[form];
    const source = byId.get(word);
    return source ? { text: source.text, pinyin: source.pinyin, meaning: source.meaning, wordId: word } : { text: own.base ?? form, ...own };
  }

  const items = readings.flatMap(reading => reading.questions.map((question, i) => (
    { id: question.id, group: 'reading', kind: 'reading', skill: 'read', isReviewable: false, data: { ...question, number: i + 1, source: reading.name } })));
  const question = ({ data }) => choice(data.answer, data.distractors, {
    prompt: data.prompt ?? t('ask.gap', data), text: data.source, say: data.answer, explanation: data.explanation,
  });

  const list = readings.map(reading => {
    const pattern = patternOf(reading.glossary);
    const withRuby = ({ text, furigana }) => {
      const rubies = furigana?.split(TILE);
      return pieces(text, reading.glossary, pattern).map((piece, i) => (rubies && rubies[i] !== piece.text ? { ...piece, ruby: rubies[i] } : piece));
    };
    return { ...reading, paragraphs: reading.paragraphs.map(paragraph => ({ ...paragraph, plain: paragraph.text.replaceAll(TILE, ''), pieces: withRuby(paragraph) })) };
  });
  /** Mã các từ vựng của app có trong bài, để biết người học đã học bao nhiêu từ. */
  const wordIdsIn = reading => unique(reading.paragraphs.flatMap(paragraph => paragraph.pieces.map(piece => piece.form && reading.glossary[piece.form].word).filter(Boolean)));
  return { list, items, question, lookUp, wordIdsIn };
}

import { CONFIG } from '../config.js';
import { t } from '../core/i18n.js';
import { chance, pick, shuffle, stripStress, unique } from '../core/util.js';
import { choice, dim, lines, parseExample } from './shared.js';

const TWINS = 2; // số phương án sai giống mặt chữ được đưa lên trước

/**
 * Bộ từ hoặc cụm từ, dùng chung cho mọi ngôn ngữ.
 *   file:        { topics: [{ name, words }] }
 *   confusable:  { groups: [[từ, từ]] } các từ gần nghĩa, không dùng làm phương án sai của nhau
 *   tokens:      cách tách từ để tìm phương án giống mặt chữ
 *   texts:       nhánh i18n chứa lời hỏi
 *   listenTo:    'word' hoặc 'sentence'
 *   layout:      cách xếp các phương án là từ
 *   voiceOf:     chữ đưa cho máy đọc, tiếng Nhật dùng kana để máy không đọc nhầm kanji
 *   soundsLike:  (từ, từ khác) => cách đọc của từ kia có dễ nhầm không, để ưu tiên làm phương án sai của câu hỏi cách đọc
 *   canDictate, showInflected, soundOf: xem bên dưới
 */
export function createVocabulary({ kind, group, file, confusable, tokens, texts, listenTo = 'word', layout = 'pair', canDictate = false, showInflected = false, soundOf = null, voiceOf = word => word.text, soundsLike = () => true }) {
  const words = file.topics.flatMap((topic, index) => topic.words.map(word => ({ ...word, topic: index, example: parseExample(word.example) })));
  const keyOf = word => stripStress(word.text);
  const similar = new Map();
  for (const names of confusable.groups) {
    for (const name of names) similar.set(name, new Set([...(similar.get(name) ?? []), ...names]));
  }

  function rivals(word) {
    const own = tokens(word);
    const pool = shuffle(words.filter(other => other !== word
      && !similar.get(keyOf(word))?.has(keyOf(other))
      && (!soundOf || soundOf(other) !== soundOf(word))));
    const twins = pool.filter(other => tokens(other).some(token => own.includes(token))).slice(0, TWINS);
    return unique([...twins, ...pool.filter(other => other.topic === word.topic), ...pool]);
  }

  const explain = word => lines(
    word.pinyin ? t('explain.hanWord', word) : t('explain.word', word),
    word.example.marked, word.examplePinyin, dim(word.translation), word.note,
  );

  const ask = key => t(`${texts}.${key}`);
  function soundRivals(word) {
    const others = rivals(word).filter(other => other.pinyin);
    return [...others.filter(other => soundsLike(word, other)), ...others.filter(other => !soundsLike(word, other))].map(other => other.pinyin);
  }
  const askMeaning = (word, rest) => choice(word.meaning, rivals(word).map(other => other.meaning), rest);
  const askText = (word, rest) => choice(word.text, rivals(word).map(other => other.text), { layout, ...rest });

  const reading = {
    meaning: (word, base) => askMeaning(word, { ...base, prompt: ask('meaning'), text: word.text }),
    text: (word, base) => askText(word, { ...base, prompt: ask('text'), text: word.meaning }),
    pinyin: (word, base) => choice(word.pinyin, soundRivals(word), { ...base, layout: 'pair', prompt: ask('pinyin'), text: word.text }),
    blank: (word, base) => {
      const rest = { ...base, prompt: ask('blank'), text: word.example.gap, hint: word.translation };
      return showInflected ? askText(word, rest)
        : choice(word.example.form, rivals(word).map(keyOf), { layout, ...rest });
    },
  };
  /** Chỉ điền chỗ trống khi dạng trong câu trùng dạng từ điển, trừ khi showInflected. */
  const fitsBlank = word => showInflected || word.example.form.toLowerCase() === keyOf(word);

  function listening(word, base) {
    if (listenTo === 'sentence') {
      return choice(word.translation, rivals(word).map(other => other.translation), { ...base, audio: word.example.plain, prompt: ask('listenSentence') });
    }
    const heard = { ...base, audio: voiceOf(word), say: voiceOf(word) };
    if (canDictate && chance(CONFIG.quiz.dictationShare)) return { ...heard, type: 'type', answer: word.text, prompt: ask('dictation') };
    return pick([
      () => askText(word, { ...heard, prompt: ask('listenText') }),
      () => askMeaning(word, { ...heard, prompt: ask('listenMeaning') }),
    ])();
  }

  function question({ data: word }, { listen }) {
    const base = { say: word.example.plain, explanation: explain(word) };
    if (listen) return listening(word, base);
    const styles = ['meaning', 'text', ...(word.pinyin ? ['pinyin'] : []), ...(fitsBlank(word) ? ['blank'] : [])];
    return reading[pick(styles)](word, base);
  }

  const items = words.map(data => ({ id: data.id, group, kind, data, skill: 'choice', listenable: true }));
  return { kind, group, explain, topics: file.topics.map(topic => topic.name), words, items, question };
}

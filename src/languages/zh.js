import { CONFIG } from '../config.js';
import { t } from '../core/i18n.js';
import { loadLanguageData } from '../core/loader.js';
import { unseen } from '../core/progress.js';
import { chance, pick } from '../core/util.js';
import { createDialogues } from './dialogues.js';
import { askBlank, blankItems } from './grammar.js';
import { createListenings } from './listening.js';
import { createPath } from './path.js';
import { createReadings } from './readings.js';
import { createSentences, sentencesFor } from './sentences.js';
import { choice, distractors, fixedChoice } from './shared.js';
import { createSpeaking, createSpeechCheck } from './speaking.js';
import { grammarFor } from './practice.js';
import { createVocabulary } from './vocabulary.js';

const FILES = { meta: 'language.json', radicals: 'radicals.json', pinyin: 'pinyin.json', words: 'words.json', grammar: 'grammar.json', dialogues: 'dialogues.json', readings: 'readings.json', classics: 'classics.json', listening: 'listening.json', confusable: 'confusable.json', sounds: 'sounds.json', levels: 'levels.json' };

export async function createChinese() {
  const data = await loadLanguageData('zh', FILES);
  const radicals = data.radicals.radicals;
  const levels = data.meta.groups.filter(group => radicals.some(radical => radical.level === group.id));
  const radicalsByLevel = levels.flatMap(group => radicals.filter(radical => radical.level === group.id));
  const sets = data.pinyin.sets;
  const { topics } = data.grammar;
  const words = createVocabulary({
    kind: 'word', group: 'word', file: data.words, confusable: data.confusable, texts: 'ask.word',
    tokens: word => [...word.text], soundOf: word => word.pinyin, layout: 'han', showInflected: true,
  });
  const sentences = createSentences(words);
  const speaking = createSpeaking(words);
  const dialogues = createDialogues(data.dialogues);
  const readings = createReadings(data.readings, data.classics, words.words);
  const listenings = createListenings(data.listening);

  const items = [
    ...radicals.map(radical => ({ id: radical.id, group: radical.level, kind: 'radical', data: radical, skill: 'choice' })),
    ...radicals.map(radical => ({ id: `w${radical.id}`, baseId: radical.id, group: radical.level, kind: 'radical', data: radical, skill: 'draw' })),
    ...sets.flatMap(set => set.items.map(syllable => ({ id: syllable.id, group: 'pinyin', kind: 'pinyin', data: { ...syllable, set }, skill: 'choice', listenable: true }))),
    ...words.items,
    ...blankItems(topics, () => 'grammar'),
    ...sentences.items, ...speaking.items, ...dialogues.items, ...readings.items, ...listenings.items,
  ];
  const path = createPath(data.levels, { meta: data.meta, items, topics, dialogues, readings, listenings });

  const explainRadical = radical => t('explain.radical', radical)
    + (radical.examples ? ` ${t('explain.examples', { list: radical.examples.map(example => `${example.char} ${example.meaning}`).join(', ') })}` : '');

  function askRadical({ data: radical, skill }) {
    const base = { say: radical.char, explanation: explainRadical(radical) };
    if (skill === 'draw') return { ...base, type: 'draw', character: radical.char, prompt: t('ask.radical.draw', radical), text: radical.meaning };
    const others = field => distractors(radicals, radical, field, other => other.level);
    return pick([
      () => choice(radical.meaning, others('meaning'), { ...base, glyph: radical.char, prompt: t('ask.radical.meaning') }),
      () => choice(radical.char, others('char'), { ...base, text: t('ask.radical.byMeaning', radical), prompt: t('ask.radical.char'), layout: 'glyph' }),
      () => choice(radical.pinyin, others('pinyin'), { ...base, glyph: radical.char, prompt: t('ask.radical.pinyin'), layout: 'pair' }),
      () => choice(radical.hanviet, others('hanviet'), { ...base, glyph: radical.char, prompt: t('ask.radical.hanviet'), layout: 'pair' }),
    ])();
  }

  function askPinyin({ data: { set, ...syllable } }) {
    const base = { say: syllable.char, layout: 'pair', explanation: [t('explain.pinyin', syllable), set.note].filter(Boolean).join(' ') };
    const comparesTones = set.compares === 'tone';
    if (comparesTones && chance(CONFIG.quiz.toneReadingShare)) {
      const toneName = number => t('pinyin.tone', { number });
      return fixedChoice(toneName(syllable.tone), data.pinyin.tones.map(tone => toneName(tone.number)), { ...base, text: syllable.pinyin, prompt: t('ask.pinyin.whichTone') });
    }
    return fixedChoice(syllable.pinyin, set.items.map(item => item.pinyin), { ...base, audio: syllable.char, prompt: t(comparesTones ? 'ask.pinyin.hearTone' : 'ask.pinyin.hearSound') });
  }

  const askers = { radical: askRadical, pinyin: askPinyin, word: words.question, blank: askBlank('han'), sentence: sentences.question, speech: speaking.question, reply: dialogues.question, reading: readings.question, listening: listenings.question };

  const nextPinyinSet = () => sets.find(set => unseen(set.items.map(item => item.id)).length);
  /** Trộn bộ thủ và từ vựng theo tỷ lệ, thiếu bên nào thì bù bên kia. */
  function newItems(count) {
    const newRadicals = unseen(radicalsByLevel.map(radical => radical.id));
    const newWords = unseen(path.inOrder(words.items.map(item => item.id)));
    const fromRadicals = newRadicals.slice(0, Math.max(Math.ceil(count * CONFIG.plan.radicalShare), count - newWords.length));
    return [...fromRadicals, ...newWords.slice(0, count - fromRadicals.length)];
  }

  return {
    meta: data.meta,
    items: path.tag(items),
    path,
    question: (item, options) => askers[item.kind](item, options),
    writingOrder: radicalsByLevel.map(radical => `w${radical.id}`),
    planSteps(count) {
      const set = nextPinyinSet();
      const ids = newItems(count);
      const extra = grammarFor(path, topics, words.items);
      return [
        { key: 'py', name: t('pinyin.title'), detail: set?.name, ids: set ? set.items.map(item => item.id) : [] },
        { key: 'zh', name: data.meta.name, detail: t(extra.length ? 'plan.withGrammar' : 'plan.zhDetail', { count: ids.length, extra: extra.length }), ids, extra: [...extra, ...sentencesFor(ids)] },
      ];
    },
    vocabularies: { words }, checkSpeech: createSpeechCheck(data.meta, data.sounds),
    dialogues, readings, listenings, topics, radicals, levels, pinyin: data.pinyin, nextPinyinSet,
    radicalById: id => radicals.find(radical => radical.id === id),
  };
}

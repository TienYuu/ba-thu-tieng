import { CONFIG } from '../config.js';
import { t } from '../core/i18n.js';
import { loadLanguageData } from '../core/loader.js';
import { unseen } from '../core/progress.js';
import { pick, shuffle, unique } from '../core/util.js';
import { createDialogues } from './dialogues.js';
import { askBlank, blankItems } from './grammar.js';
import { createListenings } from './listening.js';
import { createPath } from './path.js';
import { grammarFor } from './practice.js';
import { createReadings } from './readings.js';
import { createSentences, sentencesFor } from './sentences.js';
import { choice, distractors, lines } from './shared.js';
import { createJapaneseSpeechCheck } from './speaking-ja.js';
import { createSpeaking } from './speaking.js';
import { createVocabulary } from './vocabulary.js';

const FILES = { meta: 'language.json', kana: 'kana.json', kanji: 'kanji.json', words: 'words.json', verbs: 'verbs.json', topics: 'topics.json', dialogues: 'dialogues.json', readings: 'readings.json', classics: 'classics.json', listening: 'listening.json', confusable: 'confusable.json', sounds: 'sounds.json', levels: 'levels.json' };
/** Tên thể đứng giữa câu nên viết thường. */
const formName = ({ name }) => name[0].toLowerCase() + name.slice(1);
const soundOf = word => word.pinyin ?? word.text;

const TAIL = /[\u3040-\u309f]*$/;
/** Cùng đuôi kana (taberu, miru) hoặc cùng độ dài, nếu không thì chỉ nhìn đuôi đã loại được phương án sai. */
function soundsLike(word, other) {
  const tail = word.text.match(TAIL)[0];
  return tail ? other.pinyin.endsWith(tail.at(-1)) : other.text.match(TAIL)[0] === '' && Math.abs(other.pinyin.length - word.pinyin.length) <= 1;
}

/** Câu mẫu tách theo các ô ghép câu, dấu câu và ngoặc đi cùng từ đứng cạnh. */
function wordsOf({ tiles, example }) {
  let from = 0;
  return tiles.map((tile, i) => {
    const next = i + 1 < tiles.length ? example.plain.indexOf(tiles[i + 1], example.plain.indexOf(tile, from) + tile.length) : example.plain.length;
    const word = example.plain.slice(from, next);
    from = next;
    return word;
  });
}

export async function createJapanese() {
  const data = await loadLanguageData('ja', FILES);
  const kanaSets = data.kana.sets;
  const { kanji } = data.kanji;
  const { forms, verbs } = data.verbs;
  const { topics } = data.topics;
  const kana = kanaSets.flatMap(set => set.items.map(item => ({ ...item, group: set.group, set: set.id, isBasic: set.isBasic })));
  const words = createVocabulary({
    kind: 'word', group: 'word', file: data.words, confusable: data.confusable, texts: 'ask.jaWord', layout: 'han',
    tokens: word => [...word.text], soundOf, voiceOf: soundOf, soundsLike,
  });
  const sentences = createSentences(words);
  const speaking = createSpeaking(words, { split: wordsOf });
  const dialogues = createDialogues(data.dialogues);
  const readings = createReadings(data.readings, data.classics, words.words);
  const listenings = createListenings(data.listening);

  /** Chữ để viết tay: mỗi chữ có một mục đọc và một mục viết. */
  const drawn = (list, kind, groupOf) => list.map(entry => ({ id: `w${entry.id}`, baseId: entry.id, group: groupOf(entry), kind, data: entry, skill: 'draw' }));
  const items = [
    ...kana.map(entry => ({ id: entry.id, group: entry.group, kind: 'kana', data: entry, skill: 'choice', listenable: true })),
    ...drawn(kana.filter(entry => entry.isBasic), 'kana', entry => entry.group),
    ...kanji.map(entry => ({ id: entry.id, group: 'kanji', kind: 'kanji', data: entry, skill: 'choice' })),
    ...drawn(kanji, 'kanji', () => 'kanji'),
    ...forms.flatMap(form => verbs.flatMap(verb => [
      { id: `jv-${form.id}-${verb.id}`, group: 'verb', kind: 'verbForm', data: { verb, form }, skill: 'choice' },
      { id: `jf-${form.id}-${verb.id}`, baseId: `jv-${form.id}-${verb.id}`, group: 'verb', kind: 'verbForm', data: { verb, form }, skill: 'type' },
    ])),
    ...words.items,
    ...words.words.map(word => ({ id: word.id.replace('jw-', 'jtw-'), baseId: word.id, group: 'word', kind: 'typedWord', data: word, skill: 'type' })),
    ...blankItems(topics, () => 'grammar'),
    ...sentences.items, ...speaking.items, ...dialogues.items, ...readings.items, ...listenings.items,
  ];
  const formItems = form => verbs.map(verb => `jv-${form.id}-${verb.id}`);
  const path = createPath(data.levels, { meta: data.meta, items, topics, tenses: forms, tenseItems: formItems, dialogues, readings, listenings });

  function askKana({ data: entry, skill }, { listen } = {}) {
    const base = { say: entry.say, layout: 'pair', explanation: t('explain.kana', entry) };
    const script = t(`ja.scripts.${entry.group}`);
    if (skill === 'draw') return { ...base, type: 'draw', character: entry.char, prompt: t('ask.kana.draw', { script }), text: entry.sound };
    const near = kana.filter(other => other.group === entry.group && other.sound !== entry.sound);
    const twins = data.kana.alike.filter(group => group.includes(entry.char)).flatMap(group => [...group]);
    const ranked = [...shuffle(near.filter(other => twins.includes(other.char))).slice(0, 2), ...shuffle(near.filter(other => other.set === entry.set)), ...shuffle(near)];
    const rivals = ranked.filter((other, at) => ranked.findIndex(one => one.sound === other.sound) === at);
    const chars = rivals.map(other => other.char);
    if (listen) return choice(entry.char, chars, { ...base, layout: 'glyph', audio: entry.say, prompt: t('ask.kana.listen') });
    return pick([
      () => choice(entry.sound, unique(rivals.map(other => other.sound)), { ...base, glyph: entry.char, prompt: t('ask.kana.sound') }),
      () => choice(entry.char, chars, { ...base, layout: 'glyph', text: entry.sound, prompt: t('ask.kana.char', { script }) }),
      () => choice(entry.pair, rivals.map(other => other.pair), { ...base, layout: 'glyph', glyph: entry.char, prompt: t(`ask.kana.pair.${entry.group}`) }),
    ])();
  }

  function askKanji({ data: entry, skill }) {
    const base = { say: words.words.find(word => word.id === entry.examples[0])?.pinyin ?? entry.char, explanation: explainKanji(entry) };
    if (skill === 'draw') return { ...base, type: 'draw', character: entry.char, prompt: t('ask.kanji.draw', entry), text: entry.meaning };
    const others = field => distractors(kanji, entry, field, other => other.level);
    return pick([
      () => choice(entry.meaning, others('meaning'), { ...base, glyph: entry.char, prompt: t('ask.kanji.meaning') }),
      () => choice(entry.char, others('char'), { ...base, layout: 'glyph', text: t('ask.kanji.byMeaning', entry), prompt: t('ask.kanji.char') }),
      () => choice(entry.reading, others('reading'), { ...base, glyph: entry.char, layout: 'pair', prompt: t('ask.kanji.reading') }),
      () => choice(entry.hanviet, others('hanviet'), { ...base, glyph: entry.char, layout: 'pair', prompt: t('ask.kanji.hanviet') }),
    ])();
  }
  const examplesOf = entry => entry.examples.map(id => words.words.find(word => word.id === id));
  const explainKanji = entry => lines(t('explain.kanji', entry), entry.examples.length && t('explain.examples', { list: examplesOf(entry).map(word => `${word.text} (${word.pinyin}) ${word.meaning}`).join(', ') }));

  function askVerbForm({ data: { verb, form }, skill }) {
    const { text, kana: sound, wrong } = verb.forms[form.id];
    const base = { say: sound, text: verb.text, explanation: t('explain.verbForm', { text, sound, form: formName(form), meaning: verb.meaning, rule: t(`explain.verbGroup.${verb.group}`) }) };
    const names = { form: formName(form), meaning: verb.meaning };
    return skill === 'type' ? { ...base, type: 'type', answer: sound, prompt: t('ask.verbForm.type', names) }
      : choice(text, shuffle(wrong), { ...base, layout: 'han', prompt: t('ask.verbForm.choose', names) });
  }
  const askTypedWord = ({ data: word }) => ({
    type: 'type', answer: soundOf(word), text: word.pinyin ? word.text : word.meaning, ...(word.pinyin && { hint: word.meaning }),
    prompt: t(word.pinyin ? 'ask.jaWord.typeReading' : 'ask.jaWord.type'), say: soundOf(word), explanation: words.explain(word),
  });

  const askers = { kana: askKana, kanji: askKanji, verbForm: askVerbForm, typedWord: askTypedWord, word: words.question, blank: askBlank('pair'), sentence: sentences.question, speech: speaking.question, reply: dialogues.question, reading: readings.question, listening: listenings.question };

  const nextKanaSet = () => kanaSets.find(set => unseen(set.items.map(item => item.id)).length);
  const nextKanji = count => unseen(path.inOrder(kanji.map(entry => entry.id))).slice(0, count);
  /** Chữ mới trong ngày: hết kana mới sang kanji. Người bắt đầu từ mức cao hơn nhập môn thì học thẳng kanji. */
  function characterStep(count) {
    const set = path.start() === path.levels[0] ? nextKanaSet() : null;
    if (set) return { key: 'kana', name: t('ja.kana.name'), detail: set.name, ids: unseen(set.items.map(item => item.id)) };
    const ids = nextKanji(count);
    return { key: 'kana', name: t('ja.kanji.name'), detail: t('plan.newKanji', { count: ids.length }), ids };
  }

  return {
    meta: data.meta,
    items: path.tag(items),
    path,
    question: (item, options) => askers[item.kind](item, options),
    writingOrder: [...kana.filter(entry => entry.isBasic), ...kanji].map(entry => `w${entry.id}`),
    planSteps(count) {
      const ids = unseen(path.inOrder(words.items.map(item => item.id))).slice(0, count);
      const extra = grammarFor(path, topics, words.items);
      return [
        characterStep(Math.ceil(count * CONFIG.plan.radicalShare)),
        { key: 'ja', name: data.meta.name, detail: t(extra.length ? 'plan.withGrammar' : 'plan.newWords', { count: ids.length, extra: extra.length }), ids, extra: [...extra, ...sentencesFor(ids)] },
      ];
    },
    vocabularies: { words }, checkSpeech: createJapaneseSpeechCheck(data.sounds.readings),
    dialogues, readings, listenings, topics, kana, kanaSets, kanji, forms, verbs, formItems, examplesOf, nextKanaSet, nextKanji,
    keyboard: data.meta.keyboard,
  };
}

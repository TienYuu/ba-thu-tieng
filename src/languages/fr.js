import { t } from '../core/i18n.js';
import { loadLanguageData } from '../core/loader.js';
import { unseen } from '../core/progress.js';
import { pick, pickIndex, shuffle, unique } from '../core/util.js';
import { createDialogues } from './dialogues.js';
import { askBlank, blankItems } from './grammar.js';
import { grammarFor } from './practice.js';
import { createListenings } from './listening.js';
import { createPath } from './path.js';
import { createReadings } from './readings.js';
import { createSentences, sentencesFor } from './sentences.js';
import { BLANK, choice, distractors, lines } from './shared.js';
import { createSpeaking, createSpeechCheck } from './speaking.js';
import { createVocabulary } from './vocabulary.js';

const FILES = { meta: 'language.json', sounds: 'sounds.json', homophones: 'homophones.json', verbs: 'verbs.json', words: 'words.json', topics: 'topics.json', dialogues: 'dialogues.json', readings: 'readings.json', classics: 'classics.json', listening: 'listening.json', confusable: 'confusable.json', levels: 'levels.json' };
const ARTICLES = /^(une?|les?|la)$/;
/** Sau khi tách dấu: é thành e. */
const VOWEL = /^[aeiouh\u0153]/;
/** Chủ ngữ dùng với động từ đi với être, để phân từ hợp giống và số rõ ràng: [chủ ngữ, ngôi, đuôi]. */
const AGREEING = [['il', 2, ''], ['elle', 2, 'e'], ['ils', 5, 's'], ['elles', 5, 'es']];

export async function createFrench() {
  const data = await loadLanguageData('fr', FILES);
  const { sounds, groups: soundGroups } = data.sounds;
  const { verbs, tenses, pronouns } = data.verbs;
  const { topics } = data.topics;
  const words = createVocabulary({
    kind: 'word', group: 'word', file: data.words, confusable: data.confusable, texts: 'ask.word',
    tokens: word => word.text.split(/[ \u2019]/).filter(part => !ARTICLES.test(part)).map(part => part.slice(0, 2)), canDictate: true,
  });
  const sentences = createSentences(words, { properNouns: data.meta.properNouns, addsBaseForm: true });
  const speaking = createSpeaking(words);
  const dialogues = createDialogues(data.dialogues);
  const readings = createReadings(data.readings, data.classics, words.words);
  const listenings = createListenings(data.listening);

  const items = [
    ...sounds.map(sound => ({ id: sound.id, group: 'sound', kind: 'sound', data: sound, skill: 'choice', listenable: true })),
    ...tenses.flatMap(tense => verbs.flatMap(verb => [
      { id: `fv-${tense.id}-${verb.id}`, group: tense.id, kind: 'verb', data: { verb, tense }, skill: 'choice' },
      { id: `ff-${tense.id}-${verb.id}`, baseId: `fv-${tense.id}-${verb.id}`, group: tense.id, kind: 'verb', data: { verb, tense }, skill: 'type' },
    ])),
    ...words.items,
    ...words.words.map(word => ({ id: word.id.replace('fw-', 'ftw-'), baseId: word.id, group: 'word', kind: 'typedWord', data: word, skill: 'type' })),
    ...blankItems(topics, () => 'grammar'),
    ...sentences.items, ...speaking.items, ...dialogues.items, ...readings.items, ...listenings.items,
  ];
  const tenseItems = tense => items.filter(item => item.group === tense.id && item.skill === 'choice').map(item => item.id);
  const path = createPath(data.levels, { meta: data.meta, items, topics, tenses, tenseItems, dialogues, readings, listenings });

  function askSound({ data: sound }, { listen }) {
    const base = { say: sound.example, explanation: lines(t('explain.sound', sound), sound.note) };
    if (listen) return choice(sound.example, sound.near, { ...base, layout: 'pair', audio: sound.example, prompt: t('ask.sound.listen') });
    const others = field => distractors(sounds, sound, field, other => other.group);
    return pick([
      () => choice(sound.sound, others('sound'), { ...base, text: sound.spelling, hint: t('ask.sound.example', sound), prompt: t('ask.sound.sound') }),
      () => choice(sound.spelling, others('spelling'), { ...base, layout: 'pair', text: sound.sound, prompt: t('ask.sound.spelling') }),
    ])();
  }
  const askTypedWord = ({ data: word }) => ({ type: 'type', answer: word.text, text: word.meaning, prompt: t('ask.sound.type'), say: word.text, explanation: t('explain.word', word) });

  const helper = (name, key = 'present') => verbs.find(verb => verb.infinitive === name)[key];
  const simple = forms => forms.map((form, i) => [pronouns[i], form]);
  /** Thì ghép: trợ động từ ở thì `key` + phân từ. */
  const compound = (verb, key) => (verb.auxiliary === 'avoir'
    ? simple(helper('avoir', key).map(form => `${form} ${verb.participle}`))
    : AGREEING.map(([subject, person, ending]) => [subject, `${helper('\u00eatre', key)[person]} ${verb.participle}${ending}`]));
  /** Bảng chia đủ sáu ngôi: [[chủ ngữ, dạng]]. */
  const table = {
    present: verb => simple(verb.present),
    futurproche: verb => helper('aller').map((form, i) => [pronouns[i], `${form} ${verb.infinitive}`]),
    passecompose: verb => compound(verb, 'present'),
    imparfait: verb => simple(verb.imperfect),
    futursimple: verb => simple(verb.future),
    conditionnel: verb => simple(verb.conditional),
    subjonctif: verb => simple(verb.subjunctive).map(([subject, form]) => [`${subject.startsWith('i') ? 'qu\u2019' : 'que '}${subject}`, form]),
    plusqueparfait: verb => compound(verb, 'imperfect'),
  };
  /** Ghép chủ ngữ với động từ, je thành j' trước nguyên âm. */
  const joined = (subject, form) => (subject.endsWith('je') && VOWEL.test(form.normalize('NFD')) ? `${subject.slice(0, -1)}\u2019${form}` : `${subject} ${form}`);

  function wrongForms(verb, tense, answer, index) {
    const forms = table[tense.id](verb).map(([, form]) => form);
    const key = { passecompose: 'present', plusqueparfait: 'imperfect' }[tense.id];
    if (!key) return shuffle([...forms, ...(unique(forms).length < 4 ? [verb.infinitive] : [])]);
    const person = verb.auxiliary === 'avoir' ? index : AGREEING[index][1];
    const other = helper(verb.auxiliary === 'avoir' ? '\u00eatre' : 'avoir', key)[person];
    return [`${other} ${verb.participle}`, ...shuffle(forms.filter(form => form !== answer))];
  }
  function askVerb({ data: { verb, tense }, skill }) {
    const all = table[tense.id](verb);
    const index = pickIndex(all);
    const [subject, answer] = all[index];
    const base = {
      text: joined(subject, answer).slice(0, -answer.length) + BLANK, prompt: t('ask.verb', { ...verb, tense: tense.name }),
      say: joined(subject, answer), explanation: t('explain.frenchVerb', { text: joined(subject, answer), reason: t(`explain.frenchTense.${tense.id}`, verb) }),
    };
    return skill === 'type' ? { ...base, type: 'type', answer } : choice(answer, wrongForms(verb, tense, answer, index), base);
  }

  const askers = { sound: askSound, typedWord: askTypedWord, verb: askVerb, word: words.question, blank: askBlank('pair'), sentence: sentences.question, speech: speaking.question, reply: dialogues.question, reading: readings.question, listening: listenings.question };

  return {
    meta: data.meta,
    items: path.tag(items),
    path,
    question: (item, options) => askers[item.kind](item, options),
    planSteps(count) {
      const ids = unseen(path.inOrder([...sounds, ...words.items].map(item => item.id))).slice(0, count);
      const extra = grammarFor(path, topics, words.items);
      const isSound = sounds.some(sound => sound.id === ids[0]);
      return [{ key: 'fr', name: data.meta.name, detail: t(isSound ? 'plan.frSounds' : extra.length ? 'plan.withGrammar' : 'plan.newWords', { count: ids.length, extra: extra.length }), ids, extra: [...extra, ...sentencesFor(ids)] }];
    },
    vocabularies: { words }, checkSpeech: createSpeechCheck(data.meta, data.homophones),
    dialogues, readings, listenings, topics, sounds, soundGroups, tenses, verbs, joined,
    conjugate: (verb, tense) => table[tense.id](verb),
    keyboard: data.meta.keyboard,
  };
}

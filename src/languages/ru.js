import { t } from '../core/i18n.js';
import { loadLanguageData } from '../core/loader.js';
import { unseen } from '../core/progress.js';
import { pick, pickIndex, shuffle, stripStress } from '../core/util.js';
import { createDialogues } from './dialogues.js';
import { askBlank, blankItems } from './grammar.js';
import { grammarFor } from './practice.js';
import { createListenings } from './listening.js';
import { createPath } from './path.js';
import { createReadings } from './readings.js';
import { createSentences, sentencesFor } from './sentences.js';
import { blankAfter, choice, distractors } from './shared.js';
import { createSpeaking, createSpeechCheck } from './speaking.js';
import { createVocabulary } from './vocabulary.js';

const FILES = { meta: 'language.json', letters: 'letters.json', grammar: 'grammar.json', verbs: 'verbs.json', words: 'words.json', topics: 'topics.json', dialogues: 'dialogues.json', readings: 'readings.json', classics: 'classics.json', listening: 'listening.json', confusable: 'confusable.json', keyboard: 'keyboard.json', levels: 'levels.json' };

export async function createRussian() {
  const data = await loadLanguageData('ru', FILES);
  const { letters } = data.letters;
  const { verbs } = data.verbs;
  const { topics } = data.topics;
  const { pronouns, futureBe, pastEndings, pastSubjects, tenses } = data.grammar;
  const lettersByGroup = [...letters].sort((a, b) => a.group - b.group);
  const words = createVocabulary({
    kind: 'word', group: 'word', file: data.words, confusable: data.confusable, texts: 'ask.word',
    tokens: word => [stripStress(word.text)[0]], canDictate: true,
  });
  const sentences = createSentences(words, { properNouns: data.meta.properNouns, addsBaseForm: true });
  const speaking = createSpeaking(words);
  const dialogues = createDialogues(data.dialogues);
  const readings = createReadings(data.readings, data.classics, words.words);
  const listenings = createListenings(data.listening);

  /** Từ để gõ: từ ví dụ của bảng chữ cái, rồi tới động từ nguyên thể. */
  const starterWords = [
    ...letters.map(letter => ({ id: `rt${letter.upper}`, baseId: letter.id, text: letter.example, meaning: letter.meaning })),
    ...verbs.map(verb => ({ id: `rt-v${verb.id}`, baseId: `rv-present-${verb.id}`, text: verb.infinitive, meaning: verb.meaning })),
  ];
  const typedWord = (word, id, baseId, group) => ({ id, baseId, group, kind: 'typedWord', data: word, skill: 'type' });

  const items = [
    ...letters.map(letter => ({ id: letter.id, group: 'letter', kind: 'letter', data: letter, skill: 'choice', listenable: true })),
    ...letters.map(letter => ({ id: `w${letter.id}`, baseId: letter.id, group: 'letter', kind: 'letter', data: letter, skill: 'draw' })),
    ...starterWords.map(word => typedWord(word, word.id, word.baseId, 'letter')),
    ...tenses.flatMap(tense => verbs.flatMap(verb => [
      { id: `rv-${tense.id}-${verb.id}`, group: tense.id, kind: 'verb', data: { verb, tense }, skill: 'choice' },
      { id: `rf-${tense.id}-${verb.id}`, baseId: `rv-${tense.id}-${verb.id}`, group: tense.id, kind: 'verb', data: { verb, tense }, skill: 'type' },
    ])),
    ...words.items,
    ...words.words.map(word => typedWord(word, word.id.replace('rw-', 'rtw-'), word.id, 'word')),
    ...blankItems(topics, () => 'grammar'),
    ...sentences.items, ...speaking.items, ...dialogues.items, ...readings.items, ...listenings.items,
  ];
  const tenseItems = tense => items.filter(item => item.group === tense.id && item.skill === 'choice').map(item => item.id);
  const path = createPath(data.levels, { meta: data.meta, items, topics, tenses, tenseItems, dialogues, readings, listenings });

  const explainLetter = letter => [t('explain.letter', { ...letter, char: `${letter.upper} ${letter.lower}` }), letter.note].filter(Boolean).join(' ');
  const pairOf = letter => `${letter.upper} ${letter.lower}`;

  /** Bỏ một chữ cái khỏi từ ví dụ, phương án sai cùng là nguyên âm hoặc cùng là phụ âm. */
  function askMissingLetter(letter, base) {
    const word = stripStress(letter.example);
    const at = word.indexOf(letter.lower);
    const pool = shuffle(letters.filter(other => Boolean(other.vowel) === Boolean(letter.vowel)).map(other => other.lower));
    return choice(letter.lower, pool, { ...base, say: letter.example, layout: 'glyph', text: `${word.slice(0, at)}_${word.slice(at + 1)}`, prompt: t('ask.letter.missing', letter) });
  }

  function askLetter({ data: letter, skill }, { listen }) {
    const base = { say: letter.name, explanation: explainLetter(letter) };
    if (skill === 'draw') {
      const explanation = [t('explain.handwriting', { char: letter.lower }), letter.handwriting].filter(Boolean).join(' ');
      return { ...base, type: 'draw', character: letter.lower, glyph: letter.lower, prompt: t('ask.letter.draw'), explanation };
    }
    const others = field => distractors(letters, letter, field, other => other.group);
    if (listen) return choice(pairOf(letter), distractorPairs(letter), { ...base, layout: 'glyph', audio: letter.name, prompt: t('ask.letter.listen') });
    return pick([
      () => choice(letter.sound, others('sound'), { ...base, glyph: pairOf(letter), prompt: t('ask.letter.sound') }),
      () => choice(pairOf(letter), distractorPairs(letter), { ...base, layout: 'glyph', text: t('ask.letter.bySound', letter), prompt: t('ask.letter.char') }),
      () => askMissingLetter(letter, base),
    ])();
  }
  const distractorPairs = letter => distractors(letters.map(other => ({ ...other, pair: pairOf(other) })), letter, 'pair', other => other.group).filter(pair => pair !== pairOf(letter));

  const askTypedWord = ({ data: word }) => ({ type: 'type', answer: word.text, text: word.meaning, prompt: t('ask.word.type'), say: word.text, explanation: t('explain.word', word) });

  /** Mỗi thì cho ra chủ ngữ, dạng đúng, các dạng sai và lời giải thích. */
  const conjugate = {
    present(verb) {
      const i = pickIndex(pronouns);
      return { subject: pronouns[i], answer: verb.present[i], wrong: shuffle(verb.present), reason: t('explain.conjugation', { number: verb.conjugation }) };
    },
    past(verb) {
      const { subject, ending, reason } = pick(pastSubjects);
      return { subject, answer: verb.pastStem + ending, wrong: pastEndings.map(other => verb.pastStem + other.ending), reason: t('explain.past', { reason, ending }) };
    },
    future(verb) {
      const i = pickIndex(pronouns);
      const wrongPersons = shuffle(futureBe.filter((_, k) => k !== i)).slice(0, 2).map(be => `${be} ${verb.infinitive}`);
      return { subject: pronouns[i], answer: `${futureBe[i]} ${verb.infinitive}`, wrong: [...wrongPersons, `${futureBe[i]} ${verb.present[i]}`], reason: t('explain.future') };
    },
  };

  function askVerb({ data: { verb, tense }, skill }) {
    const { subject, answer, wrong, reason } = conjugate[tense.id](verb);
    const base = {
      text: blankAfter(subject), prompt: t('ask.verb', { ...verb, tense: tense.name.toLowerCase() }),
      say: `${subject} ${answer}`, explanation: t('explain.verb', { subject, answer, reason }),
    };
    return skill === 'type' ? { ...base, type: 'type', answer } : choice(answer, wrong, base);
  }

  const askers = { letter: askLetter, typedWord: askTypedWord, verb: askVerb, word: words.question, blank: askBlank('pair'), sentence: sentences.question, speech: speaking.question, reply: dialogues.question, reading: readings.question, listening: listenings.question };
  const newItems = count => unseen(path.inOrder([...lettersByGroup.map(letter => letter.id), ...words.items.map(item => item.id)])).slice(0, count);

  return {
    meta: data.meta,
    items: path.tag(items),
    path,
    question: (item, options) => askers[item.kind](item, options),
    writingOrder: lettersByGroup.map(letter => `w${letter.id}`),
    planSteps(count) {
      const ids = newItems(count);
      const isLetter = letters.some(letter => letter.id === ids[0]);
      const extra = grammarFor(path, topics, words.items);
      return [{ key: 'ru', name: data.meta.name, detail: t(isLetter ? 'plan.ruLetters' : extra.length ? 'plan.withGrammar' : 'plan.ruWords', { count: ids.length, extra: extra.length }), ids, extra: [...extra, ...sentencesFor(ids)] }];
    },
    vocabularies: { words }, checkSpeech: createSpeechCheck(data.meta),
    dialogues, readings, listenings, topics, letters, letterGroups: data.letters.groups, starterWords, tenses, verbs, pronouns, futureBe, pastEndings,
    keyboard: data.keyboard.rows,
  };
}

import { CONFIG } from '../config.js';
import { t } from '../core/i18n.js';
import { loadLanguageData } from '../core/loader.js';
import { unseen } from '../core/progress.js';
import { sample } from '../core/util.js';
import { createDialogues } from './dialogues.js';
import { askBlank, blankItems } from './grammar.js';
import { createListenings } from './listening.js';
import { createPath } from './path.js';
import { createReadings } from './readings.js';
import { createSentences } from './sentences.js';
import { choice, distractors } from './shared.js';
import { createSpeaking, createSpeechCheck } from './speaking.js';
import { createVocabulary } from './vocabulary.js';

const FILES = { meta: 'language.json', tenses: 'tenses.json', grammar: 'grammar.json', phrasalVerbs: 'phrasal-verbs.json', idioms: 'idioms.json', business: 'business.json', dialogues: 'dialogues.json', readings: 'readings.json', classics: 'classics.json', listening: 'listening.json', confusable: 'confusable.json', levels: 'levels.json' };

export async function createEnglish() {
  const data = await loadLanguageData('en', FILES);
  const { tenses, pairs } = data.tenses;
  const { topics } = data.grammar;
  const common = new Set(data.meta.commonWords);
  const vocabulary = (kind, file, texts = 'ask.phrase') => createVocabulary({
    kind, group: kind, file, confusable: data.confusable, texts, listenTo: 'sentence', layout: 'list', showInflected: true,
    tokens: phrase => phrase.text.split(' ').filter(word => word.length > 1 && !common.has(word)),
  });
  const phrasalVerbs = vocabulary('phrasal-verb', data.phrasalVerbs);
  const idioms = vocabulary('idiom', data.idioms);
  const business = vocabulary('business', data.business, 'ask.word');
  const vocabularies = { business, phrasalVerbs, idioms };
  const sentences = Object.values(vocabularies).map(entry => createSentences(entry, { properNouns: data.meta.properNouns }));
  const speaking = Object.values(vocabularies).map(createSpeaking);
  const dialogues = createDialogues(data.dialogues);
  const readings = createReadings(data.readings, data.classics);
  const listenings = createListenings(data.listening);

  const items = [
    ...tenses.flatMap(tense => [{ id: tense.id, group: tense.group, kind: 'tenseUse', data: tense, skill: 'choice' }, ...blankItems([tense], () => tense.group)]),
    ...blankItems(topics, () => 'grammar'),
    ...Object.values(vocabularies).flatMap(vocabulary => vocabulary.items),
    ...sentences.flatMap(entry => entry.items), ...speaking.flatMap(entry => entry.items), ...dialogues.items, ...readings.items, ...listenings.items,
  ];
  const tenseItems = tense => [tense.id, ...tense.questions.map(question => question.id)];
  const path = createPath(data.levels, { meta: data.meta, items, topics, tenses, tenseItems, dialogues, readings, listenings });
  const wordIds = Object.values(vocabularies).flatMap(vocabulary => vocabulary.items.map(item => item.id));

  const askers = {
    tenseUse: ({ data: tense }) => choice(tense.name, distractors(tenses, tense, 'name', other => other.group), {
      prompt: t('ask.tense.use'), text: tense.use, say: tense.example, explanation: t('explain.tense', { ...tense, form: tense.forms.affirmative }),
    }),
    blank: askBlank('list'),
    'phrasal-verb': phrasalVerbs.question,
    idiom: idioms.question,
    business: business.question,
    sentence: sentences[0].question,
    speech: speaking[0].question,
    reply: dialogues.question,
    reading: readings.question, listening: listenings.question,
  };

  /** Học hết mức này mới sang mức sau. Trong một mức, lần lượt lấy từ mỗi bộ theo CONFIG.plan.englishMix, bộ nào hết thì bỏ qua. */
  function newItems(count) {
    const out = [];
    for (const level of path.sequence()) {
      const waiting = Object.fromEntries(Object.entries(vocabularies).map(([name, { items: own }]) => [name, unseen(path.inOrder(own.map(item => item.id).filter(id => path.levelOf(id) === level.id)))]));
      for (let turn = 0; out.length < count && Object.values(waiting).some(ids => ids.length); turn++) {
        const ids = waiting[CONFIG.plan.englishMix[turn % CONFIG.plan.englishMix.length]];
        if (ids.length) out.push(ids.shift());
      }
    }
    return out;
  }
  function grammarPractice(count) {
    const all = path.withinReach(items.filter(item => item.kind === 'blank').map(item => item.id), wordIds);
    const fresh = unseen(all);
    return sample(fresh.length ? fresh : all, count);
  }

  return {
    meta: data.meta,
    items: path.tag(items),
    path,
    question: (item, options) => askers[item.kind](item, options),
    planSteps(count) {
      const ids = newItems(count);
      const extra = grammarPractice(CONFIG.plan.grammarQuestions);
      return [{ key: 'en', name: data.meta.name, detail: t('plan.enDetail', { count: ids.length, extra: extra.length }), ids, extra }];
    },
    vocabularies, dialogues, readings, listenings, checkSpeech: createSpeechCheck(data.meta),
    /** Các phần của đề Part 5, bỏ chủ điểm nhập môn (examWeight 0). Các thì gộp thành một phần. */
    get examSources() { return [
      ...topics.filter(topic => topic.examWeight !== 0).map(topic => ({ id: topic.id, name: topic.name, weight: topic.examWeight, ids: topic.questions.map(question => question.id), page: `en-grammar-${topic.id}` })),
      { id: 'tenses', name: t('en.sections.tenses'), weight: data.meta.tensesExamWeight, ids: tenses.flatMap(tense => tense.questions.map(question => question.id)), page: 'en' },
    ]; },
    tenses, pairs, topics,
    tenseGroups: data.meta.groups.filter(group => tenses.some(tense => tense.group === group.id)),
  };
}

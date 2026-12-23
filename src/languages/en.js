import { CONFIG } from '../config.js';
import { t } from '../core/i18n.js';
import { loadLanguageData } from '../core/loader.js';
import { unseen } from '../core/progress.js';
import { sample, shuffle } from '../core/util.js';
import { choice, distractors, fillBlank } from './shared.js';
import { createVocabulary } from './vocabulary.js';

const FILES = { meta: 'language.json', tenses: 'tenses.json', grammar: 'grammar.json', phrasalVerbs: 'phrasal-verbs.json', idioms: 'idioms.json', confusable: 'confusable.json' };

export async function createEnglish() {
  const data = await loadLanguageData('en', FILES);
  const { tenses, pairs } = data.tenses;
  const { topics } = data.grammar;
  const common = new Set(data.meta.commonWords);
  const vocabulary = (kind, file) => createVocabulary({
    kind, group: kind, file, confusable: data.confusable, texts: 'ask.phrase', listenTo: 'sentence', layout: 'list', showInflected: true,
    tokens: phrase => phrase.text.split(' ').filter(word => word.length > 1 && !common.has(word)),
  });
  const phrasalVerbs = vocabulary('phrasal-verb', data.phrasalVerbs);
  const idioms = vocabulary('idiom', data.idioms);

  const blanks = (source, group) => source.questions.map(question => ({ id: question.id, group, kind: 'blank', data: { ...question, source: source.name }, skill: 'choice' }));
  const items = [
    ...tenses.flatMap(tense => [{ id: tense.id, group: tense.group, kind: 'tenseUse', data: tense, skill: 'choice' }, ...blanks(tense, tense.group)]),
    ...topics.flatMap(topic => blanks(topic, 'grammar')),
    ...phrasalVerbs.items,
    ...idioms.items,
  ];

  const askers = {
    tenseUse: ({ data: tense }) => choice(tense.name, distractors(tenses, tense, 'name', other => other.group), {
      prompt: t('ask.tense.use'), text: tense.use, say: tense.example, explanation: t('explain.tense', { ...tense, form: tense.forms.affirmative }),
    }),
    blank: ({ data: question }) => choice(question.answer, shuffle(question.distractors), {
      prompt: t('ask.blank'), text: question.sentence, say: fillBlank(question.sentence, question.answer), explanation: t('explain.blank', question),
    }),
    'phrasal-verb': phrasalVerbs.question,
    idiom: idioms.question,
  };

  /** Xen idiom vào giữa các phrasal verb, hết bên nào thì lấy bên kia. */
  function newItems(count) {
    const verbs = unseen(phrasalVerbs.items.map(item => item.id));
    const sayings = unseen(idioms.items.map(item => item.id));
    const out = [];
    while (out.length < count && (verbs.length || sayings.length)) {
      const isIdiomTurn = (out.length + 1) % CONFIG.plan.idiomEvery === 0;
      out.push(((isIdiomTurn && sayings.length) || !verbs.length ? sayings : verbs).shift());
    }
    return out;
  }
  function grammarPractice(count) {
    const all = items.filter(item => item.kind === 'blank').map(item => item.id);
    const fresh = unseen(all);
    return sample(fresh.length ? fresh : all, count);
  }

  return {
    meta: data.meta,
    items,
    question: (item, options) => askers[item.kind](item, options),
    planSteps(count) {
      const ids = newItems(count);
      const extra = grammarPractice(CONFIG.plan.grammarQuestions);
      return [{ key: 'en', name: data.meta.name, detail: t('plan.enDetail', { count: ids.length, extra: extra.length }), ids, extra }];
    },
    vocabularies: { phrasalVerbs, idioms },
    tenses, pairs, topics,
    tenseGroups: data.meta.groups.filter(group => tenses.some(tense => tense.group === group.id)),
  };
}

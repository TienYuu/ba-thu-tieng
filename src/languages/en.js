import { CONFIG } from '../config.js';
import { t } from '../core/i18n.js';
import { loadLanguageData } from '../core/loader.js';
import { unseen } from '../core/progress.js';
import { sample } from '../core/util.js';
import { askBlank, blankItems } from './grammar.js';
import { choice, distractors } from './shared.js';
import { createVocabulary } from './vocabulary.js';

const FILES = { meta: 'language.json', tenses: 'tenses.json', grammar: 'grammar.json', phrasalVerbs: 'phrasal-verbs.json', idioms: 'idioms.json', business: 'business.json', confusable: 'confusable.json' };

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

  const items = [
    ...tenses.flatMap(tense => [{ id: tense.id, group: tense.group, kind: 'tenseUse', data: tense, skill: 'choice' }, ...blankItems([tense], () => tense.group)]),
    ...blankItems(topics, () => 'grammar'),
    ...Object.values(vocabularies).flatMap(vocabulary => vocabulary.items),
  ];

  const askers = {
    tenseUse: ({ data: tense }) => choice(tense.name, distractors(tenses, tense, 'name', other => other.group), {
      prompt: t('ask.tense.use'), text: tense.use, say: tense.example, explanation: t('explain.tense', { ...tense, form: tense.forms.affirmative }),
    }),
    blank: askBlank('list'),
    'phrasal-verb': phrasalVerbs.question,
    idiom: idioms.question,
    business: business.question,
  };

  /** Lần lượt lấy từ mỗi bộ theo CONFIG.plan.englishMix, bộ nào hết thì bỏ qua. */
  function newItems(count) {
    const waiting = Object.fromEntries(Object.entries(vocabularies).map(([name, { items: own }]) => [name, unseen(own.map(item => item.id))]));
    const out = [];
    for (let turn = 0; out.length < count && Object.values(waiting).some(ids => ids.length); turn++) {
      const ids = waiting[CONFIG.plan.englishMix[turn % CONFIG.plan.englishMix.length]];
      if (ids.length) out.push(ids.shift());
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
    vocabularies,
    tenses, pairs, topics,
    tenseGroups: data.meta.groups.filter(group => tenses.some(tense => tense.group === group.id)),
  };
}

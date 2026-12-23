import { CONFIG } from '../../config.js';
import { t } from '../../core/i18n.js';
import { sample, shuffle } from '../../core/util.js';
import { accuracyText, bullets, button, facts, header, listenButton, page, row, sectionTabs } from '../components.js';
import { escape, rich } from '../markup.js';
import { startQuiz } from '../launch.js';
import { currentHash } from '../navigation.js';
import { tab } from '../ui-state.js';
import { exampleHtml, vocabularyPage, wordCard } from './vocabulary.js';

const SECTIONS = ['tenses', 'phrasalVerbs', 'idioms', 'grammar'];
const TOPIC_PREFIX = 'grammar-';

export function createEnglishScreen(language) {
  const { meta, tenses, tenseGroups, pairs, topics, vocabularies } = language;
  const lang = meta.id;
  const phrasalVerbs = vocabularyPage(language, 'phrasalVerbs');
  const idioms = vocabularyPage(language, 'idioms');
  const section = () => tab('en.section', SECTIONS[0]);
  const questionIds = source => source.questions.map(question => question.id);
  const topicQuizSize = CONFIG.batch.questionsPerTopic * topics.length;

  const pages = {
    tenses: {
      subtitle: () => t('en.tenses.subtitle'),
      body: () => `${button(t('en.tenses.diagnose'), { act: 'en.diagnose' }, { style: 'lang' })}
        ${tenseGroups.map(group => `<h2>${escape(group.name)}</h2><div>${tenses.filter(tense => tense.group === group.id).map(tense => row({ data: { go: `${lang}-${tense.id}` }, title: tense.name, detail: tense.vietnamese, side: accuracyText([tense.id, ...questionIds(tense)]) })).join('')}</div>`).join('')}
        <h2>${t('en.tenses.pairs')}</h2>${pairs.map(pair => `<div><h3>${escape(pair.title)}</h3><table>${pair.examples.map(example => `<tr><td>${escape(example.text)}</td><td class="dim">${escape(example.meaning)}</td></tr>`).join('')}</table></div>`).join('')}`,
    },
    phrasalVerbs: { subtitle: () => t('en.vocabulary.phrasalVerbs.subtitle', { count: vocabularies.phrasalVerbs.words.length }), body: phrasalVerbs.render },
    idioms: { subtitle: () => t('en.vocabulary.idioms.subtitle', { count: vocabularies.idioms.words.length }), body: idioms.render },
    grammar: {
      subtitle: () => t('en.grammar.subtitle', { count: topics.length }),
      body: () => `${button(t('en.grammar.mixed', { count: topicQuizSize }), { act: 'en.quizGrammar' }, { style: 'lang' })}
        <div>${topics.map(topic => row({ data: { go: `${lang}-${TOPIC_PREFIX}${topic.id}` }, title: topic.name, detail: topic.summary, side: accuracyText(questionIds(topic)) })).join('')}</div>`,
    },
  };

  const tensePage = tense => header({ lang, title: tense.name, subtitle: tense.vietnamese, back: lang })
    + page(`<div class="card ${lang}"><p class="display title">${escape(tense.forms.affirmative)}</p><p>${escape(tense.example)}</p>${listenButton(tense.example, lang)}</div>
      ${facts([['use', tense.use], ['negative', tense.forms.negative], ['question', tense.forms.question], ['signals', tense.signals], ['pitfall', tense.pitfall]].map(([key, value]) => [t(`en.tenses.${key}`), escape(value)]))}
      ${button(t('common.quizTense'), { act: 'en.quizTense', value: tense.id }, { style: 'lang' })}`, lang);
  const topicPage = topic => header({ lang, title: topic.name, subtitle: topic.summary, back: lang })
    + page(bullets(topic.points.map(rich)) + button(t('en.grammar.quiz', { count: topic.questions.length }), { act: 'en.quizTopic', value: topic.id }, { style: 'lang' }), lang);

  const phraseDetail = phrase => wordCard(phrase, lang) + facts([[t('common.example'), exampleHtml(phrase, lang)], [t('common.note'), escape(phrase.note)]]);

  return {
    render(param) {
      const tense = tenses.find(entry => entry.id === param);
      if (tense) return tensePage(tense);
      const topic = topics.find(entry => TOPIC_PREFIX + entry.id === param);
      if (topic) return topicPage(topic);
      return header({ lang, title: meta.name, subtitle: pages[section()].subtitle(), back: 'home', tabs: sectionTabs('en.section', SECTIONS.map(value => ({ value, label: t(`en.sections.${value}`) })), section()) })
        + page(pages[section()].body(), lang);
    },
    detail: item => phraseDetail(item.data),
    actions: {
      ...phrasalVerbs.actions,
      ...idioms.actions,
      'en.diagnose': () => startQuiz(shuffle(tenses.flatMap(tense => sample(questionIds(tense), CONFIG.batch.questionsPerTense))), { lang, back: lang, isTest: true }),
      'en.quizTense': ({ value }) => { const tense = tenses.find(entry => entry.id === value); startQuiz(shuffle([tense.id, ...questionIds(tense)]), { lang, back: currentHash() }); },
      'en.quizGrammar': () => startQuiz(shuffle(topics.flatMap(topic => sample(questionIds(topic), CONFIG.batch.questionsPerTopic))), { lang, back: lang, isTest: true }),
      'en.quizTopic': ({ value }) => startQuiz(shuffle(questionIds(topics.find(topic => topic.id === value))), { lang, back: currentHash(), isTest: true }),
    },
    inputs: { ...phrasalVerbs.inputs, ...idioms.inputs },
  };
}

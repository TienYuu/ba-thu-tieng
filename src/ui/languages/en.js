import { CONFIG } from '../../config.js';
import { t } from '../../core/i18n.js';
import { sample, shuffle } from '../../core/util.js';
import { accuracyText, bullets, button, facts, header, listenButton, page, row, sectionTabs } from '../components.js';
import { escape, rich } from '../markup.js';
import { startQuiz } from '../launch.js';
import { currentHash } from '../navigation.js';
import { backOf, tab, ui } from '../ui-state.js';
import { classicsPage } from './classics.js';
import { dialoguePages } from './dialogue.js';
import { grammarPages } from './grammar.js';
import { listeningPages } from './listening.js';
import { pathPages } from './path.js';
import { isPlain, readingPages } from './reading.js';
import { speakingPanel } from './speaking.js';
import { exampleHtml, vocabularyPage, wordCard } from './vocabulary.js';

const SECTIONS = ['path', 'tenses', 'grammar', 'business', 'phrasalVerbs', 'idioms', 'practice', 'listening', 'classics'];

export function createEnglishScreen(language) {
  const { meta, tenses, tenseGroups, pairs, vocabularies } = language;
  const lang = meta.id;
  const phrasalVerbs = vocabularyPage(language, 'phrasalVerbs');
  const idioms = vocabularyPage(language, 'idioms');
  const business = vocabularyPage(language, 'business');
  const grammar = grammarPages(language);
  const dialogues = dialoguePages(language);
  const readings = readingPages(language);
  const listenings = listeningPages(language);
  const path = pathPages(language, { dialogues, readings, listenings });
  const speaking = speakingPanel(language, path);
  const classics = classicsPage(language, readings);
  /** Bài đọc của từng phần trong đề TOEIC. */
  const readingParts = [...new Set(language.readings.list.filter(isPlain).map(reading => reading.part))];
  const section = () => tab('en.section', SECTIONS[0]);
  const questionIds = source => source.questions.map(question => question.id);

  const pages = {
    path: { subtitle: path.subtitle, body: path.render },
    tenses: {
      subtitle: () => t('en.tenses.subtitle'),
      body: () => `${button(t('en.tenses.diagnose'), { act: 'en.diagnose' }, { style: 'lang' })}
        ${tenseGroups.map(group => `<h2>${escape(group.name)}</h2><div>${tenses.filter(tense => tense.group === group.id).map(tense => row({ data: { go: `${lang}-${tense.id}` }, title: tense.name, detail: tense.vietnamese, side: accuracyText([tense.id, ...questionIds(tense)]) })).join('')}</div>`).join('')}
        <h2>${t('en.tenses.pairs')}</h2>${pairs.map(pair => `<div><h3>${escape(pair.title)}</h3><table>${pair.examples.map(example => `<tr><td>${escape(example.text)}</td><td class="dim">${escape(example.meaning)}</td></tr>`).join('')}</table></div>`).join('')}`,
    },
    phrasalVerbs: { subtitle: () => t('en.vocabulary.phrasalVerbs.subtitle', { count: vocabularies.phrasalVerbs.words.length }), body: phrasalVerbs.render },
    idioms: { subtitle: () => t('en.vocabulary.idioms.subtitle', { count: vocabularies.idioms.words.length }), body: idioms.render },
    business: { subtitle: () => t('en.vocabulary.business.subtitle', { count: vocabularies.business.words.length }), body: business.render },
    practice: {
      subtitle: () => t('en.practice.subtitle'),
      body: () => `${speaking.render()}<div class="note"><h2>${t('exam.title')}</h2><p>${t('exam.about', CONFIG.exam)}</p>${ui.exam && !ui.exam.finished ? button(t('exam.resume'), { act: 'resumeExam' }, { style: 'lang' }) : button(t('exam.start'), { act: 'startExam', value: lang }, { style: 'lang' })}</div>
        <h2>${t('practice.dialogues')}</h2>${dialogues.render()}
        ${readingParts.map(part => `<h2>${t('en.practice.part', { part })}</h2><p class="dim">${t(`en.practice.parts.part${part}`)}</p>${readings.render(reading => reading.part === part)}`).join('')}`,
    },
    listening: { subtitle: listenings.subtitle, body: listenings.renderLevels },
    classics: { subtitle: classics.subtitle, body: classics.render },
    grammar: { subtitle: () => t('en.grammar.subtitle', { count: language.topics.length }), body: grammar.render },
  };

  const tensePage = tense => header({ lang, title: tense.name, subtitle: tense.vietnamese, back: backOf(lang) })
    + page(`<div class="card ${lang}"><p class="display title">${escape(tense.forms.affirmative)}</p><p>${escape(tense.example)}</p>${listenButton(tense.example, lang)}</div>
      ${facts([['use', tense.use], ['negative', tense.forms.negative], ['question', tense.forms.question], ['signals', tense.signals], ['pitfall', tense.pitfall]].map(([key, value]) => [t(`en.tenses.${key}`), escape(value)]))}
      ${button(t('common.quizTense'), { act: 'en.quizTense', value: tense.id }, { style: 'lang' })}`, lang);
  const phraseDetail = phrase => wordCard(phrase, lang) + facts([[t('common.example'), exampleHtml(phrase, lang)], [t('common.note'), escape(phrase.note)]]);

  return {
    render(param) {
      const tense = tenses.find(entry => entry.id === param);
      if (tense) return tensePage(tense);
      return path.route(param) ?? grammar.route(param) ?? dialogues.route(param) ?? readings.route(param) ?? listenings.route(param) ?? header({ lang, title: meta.name, subtitle: pages[section()].subtitle(), back: 'home', tabs: sectionTabs('en.section', SECTIONS.map(value => ({ value, label: t(`en.sections.${value}`) })), section()) })
        + page(pages[section()].body(), lang);
    },
    detail: item => (item.data.example?.marked && item.kind !== 'sentence' ? phraseDetail(item.data) : undefined),
    actions: {
      ...phrasalVerbs.actions,
      ...idioms.actions,
      ...business.actions,
      ...grammar.actions,
      ...dialogues.actions,
      ...readings.actions,
      ...listenings.actions,
      ...path.actions,
      ...speaking.actions,
      'en.diagnose': () => startQuiz(shuffle(tenses.flatMap(tense => sample(questionIds(tense), CONFIG.batch.questionsPerTense))), { lang, back: lang, isTest: true }),
      'en.quizTense': ({ value }) => { const tense = tenses.find(entry => entry.id === value); startQuiz(shuffle([tense.id, ...questionIds(tense)]), { lang, back: currentHash() }); },
    },
    inputs: { ...phrasalVerbs.inputs, ...idioms.inputs, ...business.inputs },
  };
}

import { CONFIG } from '../../config.js';
import { findItems, getItem } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { countSeen, isSeen, unseen } from '../../core/progress.js';
import { sample } from '../../core/util.js';
import { bullets, button, facts, header, link, listenButton, page, row, sectionTabs } from '../components.js';
import { escape, rich } from '../markup.js';
import { startCards, startQuiz } from '../launch.js';
import { currentHash } from '../navigation.js';
import { backOf, tab } from '../ui-state.js';
import { classicsPage } from './classics.js';
import { grammarPages } from './grammar.js';
import { pathPages } from './path.js';
import { practicePages } from './practice.js';
import { speakingPanel } from './speaking.js';
import { exampleHtml, vocabularyPage, wordCard } from './vocabulary.js';

const SECTIONS = ['path', 'sounds', 'tenses', 'words', 'grammar', 'practice', 'listening', 'classics'];

export function createFrenchScreen(language) {
  const { meta, sounds, soundGroups, tenses, verbs, conjugate, joined } = language;
  const lang = meta.id;
  const words = vocabularyPage(language, 'words');
  const grammar = grammarPages(language);
  const practice = practicePages(language);
  const path = pathPages(language, practice);
  const speaking = speakingPanel(language, path);
  const classics = classicsPage(language, practice.readings);
  const section = () => tab('fr.section', SECTIONS[0]);
  const soundsIn = group => sounds.filter(sound => sound.group === group).map(sound => sound.id);
  const counts = { sounds: sounds.length, tenses: tenses.length, verbs: verbs.length, words: language.vocabularies.words.words.length, topics: language.topics.length };
  const own = { path, practice, listening: practice.listenings, classics };
  const subtitle = () => own[section()]?.subtitle() ?? t(`fr.subtitles.${section()}`, counts);

  const pages = {
    path: path.render,
    sounds: () => `<p>${t('fr.sounds.intro')}</p>${button(t('fr.sounds.quiz', { count: CONFIG.batch.groupQuiz }), { act: 'fr.quizSounds' }, { style: 'lang' })}${soundGroups.map((name, group) => {
      const waiting = unseen(soundsIn(group)).length;
      return `<div class="row between"><h3>${escape(name)}</h3>${link(waiting ? t('fr.sounds.learn', { count: waiting }) : t('fr.sounds.review'), { act: 'fr.learnSounds', value: group })}</div>
        <div>${sounds.filter(sound => sound.group === group).map(sound => row({ data: { act: 'showItem', value: sound.id }, title: sound.spelling, detail: sound.sound, side: sound.example })).join('')}</div>`;
    }).join('')}`,
    tenses: () => `<div>${tenses.map(tense => { const ids = findItems({ lang, group: tense.id, skill: 'choice' }); return row({ data: { go: `${lang}-${tense.id}` }, title: tense.name, detail: tense.summary, side: `${countSeen(ids)}/${ids.length}` }); }).join('')}</div>`,
    words: () => words.render() + button(t('fr.typing'), { act: 'fr.typeWords' }, { style: 'outline' }),
    grammar: grammar.render,
    practice: () => speaking.render() + practice.render(),
    listening: practice.listenings.renderLevels,
    classics: classics.render,
  };

  function tensePage(tense) {
    const table = verb => `<table>${conjugate(verb, tense).map(([subject, form]) => `<tr><td>${escape(joined(subject, form).slice(0, -form.length))}<b>${escape(form)}</b></td></tr>`).join('')}</table>`;
    return header({ lang, title: tense.name, subtitle: tense.summary, back: backOf(lang) }) + page(`${bullets(tense.points.map(rich))}
      ${button(t('common.quizTense'), { act: 'fr.quizTense', value: tense.id }, { style: 'lang' })}${button(t('fr.tenses.type'), { act: 'fr.typeTense', value: tense.id }, { style: 'outline' })}
      <h2>${t('fr.tenses.verbs', { count: verbs.length })}</h2>${verbs.map((verb, i) => `<details${i ? '' : ' open'}><summary>${verb.infinitive}, ${escape(verb.meaning)}</summary>${table(verb)}</details>`).join('')}`, lang);
  }

  const details = {
    sound: sound => `<div class="card ${lang}"><p class="display title">${escape(sound.spelling)}</p><p class="strong">${escape(sound.sound)}</p>${sound.ipa ? `<p>${t('fr.sounds.ipa', sound)}</p>` : ''}${listenButton(sound.example, lang, t('common.listenExample'))}</div>
      ${facts([[t('common.example'), `<span lang="${lang}">${escape(sound.example)}</span><br>${escape(sound.meaning)}`], [t('common.note'), escape(sound.note)]])}`,
    word: word => wordCard(word, lang) + facts([[t('common.example'), exampleHtml(word, lang)], [t('common.note'), escape(word.note)]]),
  };
  const practiced = ids => { const known = ids.filter(isSeen); return known.length >= CONFIG.batch.minPracticed ? known : ids; };

  return {
    render(param) {
      const tense = tenses.find(entry => entry.id === param);
      if (tense) return tensePage(tense);
      return path.route(param) ?? grammar.route(param) ?? practice.route(param) ?? header({ lang, title: meta.name, subtitle: subtitle(), back: 'home', tabs: sectionTabs('fr.section', SECTIONS.map(value => ({ value, label: t(`fr.sections.${value}`) })), section()) })
        + page(pages[section()](), lang);
    },
    detail: item => details[item.kind]?.(item.data),
    actions: {
      ...words.actions,
      ...grammar.actions,
      ...practice.actions,
      ...path.actions,
      ...speaking.actions,
      'fr.learnSounds': ({ value }) => { const ids = soundsIn(Number(value)); const waiting = unseen(ids); startCards(waiting.length ? waiting : ids, { lang, back: lang }); },
      'fr.quizSounds': () => startQuiz(sample(sounds.map(sound => sound.id), CONFIG.batch.groupQuiz), { lang, back: lang, isTest: true, mode: 'listen' }),
      'fr.typeWords': () => startQuiz(sample(findItems({ lang, group: 'word', skill: 'type' }).filter(id => isSeen(getItem(id).baseId)), CONFIG.batch.writingQuiz), { lang, back: lang }),
      'fr.quizTense': ({ value }) => startQuiz(sample(findItems({ lang, group: value, skill: 'choice' }), CONFIG.batch.groupQuiz), { lang, back: currentHash(), isTest: true }),
      'fr.typeTense': ({ value }) => startQuiz(sample(practiced(findItems({ lang, group: value, skill: 'type' })), CONFIG.batch.writingQuiz), { lang, back: currentHash(), isTest: true }),
    },
    inputs: words.inputs,
  };
}

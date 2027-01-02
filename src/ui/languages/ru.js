import { CONFIG } from '../../config.js';
import { findItems } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { countSeen, isSeen, score, unseen } from '../../core/progress.js';
import { sample, shuffle } from '../../core/util.js';
import { createInkPad } from '../../writing/ink-pad.js';
import { bullets, button, cell, facts, header, link, listenButton, page, row, sectionTabs } from '../components.js';
import { escape, rich } from '../markup.js';
import { startCards, startQuiz, startWriting } from '../launch.js';
import { currentHash } from '../navigation.js';
import { backOf, tab } from '../ui-state.js';
import { grammarPages } from './grammar.js';
import { pathPages } from './path.js';
import { classicsPage } from './classics.js';
import { practicePages } from './practice.js';
import { speakingPanel } from './speaking.js';
import { exampleHtml, vocabularyPage, wordCard } from './vocabulary.js';

const SECTIONS = ['path', 'letters', 'writing', 'typing', 'tenses', 'words', 'grammar', 'practice', 'listening', 'classics'];

export function createRussianScreen(language) {
  const { meta, letters, letterGroups, starterWords, tenses, verbs, pronouns, futureBe, pastEndings } = language;
  const lang = meta.id;
  const words = vocabularyPage(language, 'words');
  const grammar = grammarPages(language);
  const practice = practicePages(language);
  const path = pathPages(language, practice);
  const speaking = speakingPanel(language, path);
  const classics = classicsPage(language, practice.readings);
  const section = () => tab('ru.section', SECTIONS[0]);
  const drawn = findItems({ lang, skill: 'draw' });
  const starterIds = starterWords.map(word => word.id);
  const lettersIn = group => letters.filter(letter => letter.group === group);
  const pair = letter => `${letter.upper} ${letter.lower}`;
  /** Phần đầu của cách đọc, đủ ngắn để đặt trong ô. */
  const shortSound = letter => letter.sound.split(/[,(]/)[0];

  const pages = {
    path: path.render,
    letters: () => letterGroups.map((name, group) => {
      const waiting = unseen(lettersIn(group).map(letter => letter.id)).length;
      return `<div class="row between"><h3>${escape(name)}</h3>${link(waiting ? t('ru.letters.learn', { count: waiting }) : t('ru.letters.review'), { act: 'ru.learnLetters', value: group })}</div>
        <div class="grid">${lettersIn(group).map(letter => cell({ id: letter.id, data: { act: 'showItem', value: letter.id }, main: pair(letter), sub: escape(shortSound(letter)) })).join('')}</div>`;
    }).join('') + button(t('ru.letters.quiz', { count: letters.length }), { act: 'ru.quizLetters' }, { style: 'outline' }),

    writing() {
      const waiting = unseen(drawn).length;
      const count = Math.min(CONFIG.batch.writing, waiting || CONFIG.batch.writing);
      return `<p>${t('ru.writing.intro')}</p>${button(t(waiting ? 'ru.writing.learn' : 'ru.writing.again', { count }), { act: 'ru.write' }, { style: 'lang' })}${button(t('ru.writing.quiz'), { act: 'ru.writeQuiz' }, { style: 'outline' })}
        <div class="grid">${letters.map(letter => cell({ id: `w${letter.id}`, data: { act: 'writeItem', value: `w${letter.id}` }, main: letter.lower, sub: pair(letter), className: 'hand', label: t('ru.writing.label', { char: letter.lower }) })).join('')}</div>`;
    },

    typing: () => `<p>${t('ru.typing.intro')}</p>${button(t(unseen(starterIds).length ? 'ru.typing.learn' : 'ru.typing.again', { count: CONFIG.batch.typing }), { act: 'ru.typeStarters' }, { style: 'lang' })}
      <table>${starterWords.map(word => { const card = score(word.id); return `<tr><td><b>${word.text}</b></td><td>${escape(word.meaning)}</td><td class="dim">${card ? t('ru.typing.score', card) : ''}</td></tr>`; }).join('')}</table>`,

    tenses: () => `<div>${tenses.map(tense => { const ids = findItems({ lang, group: tense.id, skill: 'choice' }); return row({ data: { go: `${lang}-${tense.id}` }, title: tense.name, detail: tense.summary, side: `${countSeen(ids)}/${ids.length}` }); }).join('')}</div>`,

    grammar: grammar.render,
    practice: () => speaking.render() + practice.render(),
    listening: practice.listenings.renderLevels,
    classics: classics.render,

    words: () => words.render() + button(t('ru.typing.learnedWords'), { act: 'ru.typeWords' }, { style: 'outline' }),
  };

  /** Bảng chia của một động từ: [[chủ ngữ, HTML]]. */
  const conjugation = {
    present: verb => verb.present.map((form, i) => [pronouns[i], `<b>${form}</b>`]),
    past: verb => pastEndings.map(({ subject, ending }) => [subject, `<b>${verb.pastStem}${ending}</b>`]),
    future: verb => futureBe.map((be, i) => [pronouns[i], `<b>${be}</b> ${verb.infinitive}`]),
  };
  function tensePage(tense) {
    const table = verb => `<table>${conjugation[tense.id](verb).map(([subject, form]) => `<tr><td>${subject}</td><td>${form}</td></tr>`).join('')}</table>`;
    return header({ lang, title: tense.name, subtitle: tense.summary, back: backOf(lang) }) + page(`${bullets(tense.points.map(rich))}
      ${button(t('common.quizTense'), { act: 'ru.quizTense', value: tense.id }, { style: 'lang' })}${button(t('ru.typing.tense'), { act: 'ru.typeTense', value: tense.id }, { style: 'outline' })}
      <h2>${t('ru.tenses.verbs', { count: verbs.length })}</h2>${verbs.map((verb, i) => `<details${i ? '' : ' open'}><summary>${verb.infinitive}, ${escape(verb.meaning)}</summary>${table(verb)}</details>`).join('')}`, lang);
  }

  const details = {
    letter: letter => `<div class="card ${lang}"><div class="huge">${pair(letter)}</div><p class="strong">${escape(letter.sound)}</p><p>${t('ru.letters.about', letter)}</p>${listenButton(letter.name, lang, t('ru.letters.listen'))}${listenButton(letter.example, lang, t('common.listenExample'))}</div>
      ${facts([[t('common.example'), `<span class="large">${letter.example}</span><br>${escape(letter.meaning)}`], [t('common.note'), escape(letter.note)]])}`,
    word: word => wordCard(word, lang) + facts([[t('common.example'), exampleHtml(word, lang)], [t('common.note'), escape(word.note)]]),
  };

  const writing = {
    stages: ({ data }) => [
      { mode: 'watch', upper: false, label: t('writing.stages.watch') },
      { mode: 'trace', upper: false, label: t('writing.stages.lower') },
      ...(data.startsWords === false ? [] : [{ mode: 'trace', upper: true, label: t('writing.stages.upper') }]),
      { mode: 'recall', upper: false, label: t('writing.stages.recall') },
    ],
    character: ({ data }, stage) => (stage.upper ? data.upper : data.lower),
    forms: () => [],
    tip: ({ data }, stage) => (stage.upper ? '' : data.handwriting ?? ''),
    title: ({ data }, stage) => t('ru.writing.title', { char: stage.upper ? data.upper : data.lower, sound: data.sound }),
  };
  const practiced = ids => { const known = ids.filter(isSeen); return known.length >= CONFIG.batch.minPracticed ? known : ids; };

  return {
    render(param) {
      const tense = tenses.find(entry => entry.id === param);
      if (tense) return tensePage(tense);
      return path.route(param) ?? grammar.route(param) ?? practice.route(param) ?? header({ lang, title: meta.name, subtitle: section() === 'practice' ? practice.subtitle() : section() === 'classics' ? classics.subtitle() : section() === 'path' ? path.subtitle() : t(`ru.subtitles.${section()}`, { letters: letters.length, words: language.vocabularies.words.words.length, topics: language.topics.length }), back: 'home', tabs: sectionTabs('ru.section', SECTIONS.map(value => ({ value, label: t(`ru.sections.${value}`) })), section()) })
        + page(pages[section()](), lang);
    },
    detail: item => details[item.kind]?.(item.data),
    writing,
    pad: { create: createInkPad, isAutomatic: false, options: { alphabet: letters.map(letter => letter.lower) } },
    actions: {
      ...words.actions,
      ...grammar.actions,
      ...practice.actions,
      ...path.actions,
      ...speaking.actions,
      'ru.learnLetters': ({ value }) => { const ids = lettersIn(Number(value)).map(letter => letter.id); const waiting = unseen(ids); startCards(waiting.length ? waiting : ids, { lang, back: lang }); },
      'ru.quizLetters': () => startQuiz(sample(letters.map(letter => letter.id), CONFIG.batch.groupQuiz), { lang, back: lang, isTest: true }),
      'ru.write': () => { const waiting = unseen(drawn); startWriting((waiting.length ? waiting : shuffle(drawn)).slice(0, CONFIG.batch.writing), { back: lang }); },
      'ru.writeQuiz': () => startQuiz(sample(practiced(drawn), CONFIG.batch.writingQuiz), { lang, back: lang, isTest: true }),
      'ru.typeStarters': () => { const waiting = unseen(starterIds); startQuiz(shuffle((waiting.length ? waiting : shuffle(starterIds)).slice(0, CONFIG.batch.typing)), { lang, back: lang }); },
      'ru.typeWords': () => startQuiz(sample(findItems({ lang, group: 'word', skill: 'type' }).filter(id => isSeen(id.replace('rtw-', 'rw-'))), CONFIG.batch.writingQuiz), { lang, back: lang }),
      'ru.quizTense': ({ value }) => startQuiz(sample(findItems({ lang, group: value, skill: 'choice' }), CONFIG.batch.groupQuiz), { lang, back: currentHash(), isTest: true }),
      'ru.typeTense': ({ value }) => startQuiz(sample(practiced(findItems({ lang, group: value, skill: 'type' })), CONFIG.batch.writingQuiz), { lang, back: currentHash(), isTest: true }),
    },
    inputs: words.inputs,
  };
}

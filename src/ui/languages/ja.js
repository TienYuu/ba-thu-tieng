import { CONFIG } from '../../config.js';
import { findItems, getItem } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { countSeen, isSeen, unseen } from '../../core/progress.js';
import { sample, shuffle } from '../../core/util.js';
import { createHanziPad } from '../../writing/hanzi-pad.js';
import { bullets, button, cell, chipRow, facts, header, link, listenButton, page, row, sayData, sectionTabs } from '../components.js';
import { escape, rich } from '../markup.js';
import { startCards, startQuiz, startWriting } from '../launch.js';
import { currentHash } from '../navigation.js';
import { backOf, tab } from '../ui-state.js';
import { classicsPage } from './classics.js';
import { grammarPages } from './grammar.js';
import { pathPages } from './path.js';
import { practicePages } from './practice.js';
import { speakingPanel } from './speaking.js';
import { exampleHtml, vocabularyPage } from './vocabulary.js';

const SECTIONS = ['path', 'kana', 'kanji', 'writing', 'verbs', 'words', 'grammar', 'practice', 'listening', 'classics'];
const SCRIPTS = ['hiragana', 'katakana'];

export function createJapaneseScreen(language) {
  const { meta, kana, kanaSets, kanji, forms, verbs, formItems, examplesOf } = language;
  const lang = meta.id;
  const words = vocabularyPage(language, 'words');
  const grammar = grammarPages(language);
  const practice = practicePages(language);
  const path = pathPages(language, practice);
  const speaking = speakingPanel(language, path);
  const classics = classicsPage(language, practice.readings);
  const section = () => tab('ja.section', SECTIONS[0]);
  const script = () => tab('ja.script', SCRIPTS[0]);
  /** Tập viết có thêm nhóm kanji bên cạnh hai bảng kana. */
  const drawGroup = () => tab('ja.draw', SCRIPTS[0]);
  const kanjiLevels = language.path.levels.filter(level => kanji.some(entry => entry.level === level.id));
  const kanjiLevel = () => tab('ja.level', kanjiLevels[0].id);
  const inLevel = () => kanji.filter(entry => entry.level === kanjiLevel());

  const counts = { kanji: kanji.length, forms: forms.length, verbs: verbs.length, words: language.vocabularies.words.words.length, topics: language.topics.length };
  const own = { path, practice, listening: practice.listenings, classics };
  const subtitle = () => own[section()]?.subtitle() ?? t(`ja.subtitles.${section()}`, counts);
  const scriptName = group => meta.groups.find(entry => entry.id === group).name;
  const scriptChips = (key, groups, current) => chipRow(key, groups.map(value => ({ value, label: scriptName(value) })), current);
  const levelChips = () => chipRow('ja.level', kanjiLevels.map(({ id, name }) => ({ value: id, label: name })), kanjiLevel());
  const reading = text => `<span class="reading">${escape(text)}</span>`;

  function kanaPage() {
    const sets = kanaSets.filter(set => set.group === script());
    const next = sets.find(set => unseen(set.items.map(item => item.id)).length);
    return `<p>${t('ja.kana.intro')}</p>${scriptChips('ja.script', SCRIPTS, script())}
      ${next ? button(t('ja.kana.learn', next), { act: 'ja.learnKana', value: next.id }, { style: 'lang' }) : ''}${button(t('ja.kana.quiz'), { act: 'ja.quizKana' }, { style: 'outline' })}
      ${sets.map(set => `<div class="stack small"><h3>${escape(set.name)}</h3><div class="grid kana">${set.items.map(item => cell({ id: item.id, data: sayData(item.say, lang), main: item.char, sub: reading(item.sound), lang, label: t('common.listenTo', { text: item.sound }) })).join('')}</div>${set.note ? `<p class="dim">${escape(set.note)}</p>` : ''}</div>`).join('')}
      <p class="dim">${t('common.legend')}</p>`;
  }

  function kanjiPage() {
    const batch = Math.min(CONFIG.batch.radicals, unseen(inLevel().map(entry => entry.id)).length);
    return `${levelChips()}${button(batch ? t('ja.kanji.learn', { count: batch }) : t('common.allLearned'), { act: 'ja.learnKanji' }, { style: 'lang', disabled: !batch })}${button(t('common.quizPart'), { act: 'ja.quizKanji' }, { style: 'outline' })}
      <div class="grid">${inLevel().map(entry => cell({ id: entry.id, data: { act: 'showItem', value: entry.id }, main: entry.char, sub: escape(entry.hanviet), lang })).join('')}</div><p class="dim">${t('common.legend')}</p>`;
  }

  const drawList = () => (drawGroup() === 'kanji' ? inLevel() : kana.filter(entry => entry.group === drawGroup() && entry.isBasic));
  const drawIds = () => drawList().map(entry => `w${entry.id}`);
  function writingPage() {
    const batch = Math.min(CONFIG.batch.writing, unseen(drawIds()).length);
    return `${scriptChips('ja.draw', [...SCRIPTS, 'kanji'], drawGroup())}${drawGroup() === 'kanji' ? levelChips() : ''}
      ${button(batch ? t('ja.writing.learn', { count: batch }) : t('ja.writing.again', { count: CONFIG.batch.writing }), { act: 'ja.write' }, { style: 'lang' })}${button(t('ja.writing.quiz'), { act: 'ja.writeQuiz' }, { style: 'outline' })}
      <div class="grid${drawGroup() === 'kanji' ? '' : ' kana'}">${drawList().map(entry => cell({ id: `w${entry.id}`, data: { act: 'writeItem', value: `w${entry.id}` }, main: entry.char, sub: entry.sound ? reading(entry.sound) : escape(entry.hanviet), lang, label: t('ja.writing.label', entry) })).join('')}</div><p class="dim">${t('common.legend')}</p>`;
  }

  const pages = {
    path: path.render,
    kana: kanaPage,
    kanji: kanjiPage,
    writing: writingPage,
    verbs: () => `<div>${forms.map(form => { const ids = formItems(form); return row({ data: { go: `${lang}-${form.id}` }, title: form.name, detail: form.summary, side: `${countSeen(ids)}/${ids.length}` }); }).join('')}</div>`,
    words: () => words.render() + button(t('ja.typing'), { act: 'ja.typeWords' }, { style: 'outline' }),
    grammar: grammar.render,
    practice: () => speaking.render() + practice.render(),
    listening: practice.listenings.renderLevels,
    classics: classics.render,
  };

  function formPage(form) {
    const line = verb => {
      const { text, kana: sound } = verb.forms[form.id];
      return `<tr><td lang="${lang}">${escape(verb.text)}<br><span class="dim">${escape(verb.meaning)}, ${t(`ja.verbs.group.${verb.group}`)}</span></td><td lang="${lang}"><b>${escape(text)}</b><br><span class="dim">${escape(sound)}</span></td><td>${link(t('common.listen'), sayData(sound, lang))}</td></tr>`;
    };
    return header({ lang, title: form.name, subtitle: form.summary, back: backOf(lang) }) + page(`${bullets(form.points.map(rich))}
      ${button(t('ja.verbs.quiz'), { act: 'ja.quizForm', value: form.id }, { style: 'lang' })}${button(t('ja.verbs.type'), { act: 'ja.typeForm', value: form.id }, { style: 'outline' })}
      <h2>${t('ja.verbs.models', { count: verbs.length })}</h2><table>${verbs.map(line).join('')}</table>`, lang);
  }

  const details = {
    kana: entry => `<div class="card ${lang}"><div class="huge" lang="${lang}">${entry.char}</div><p class="display title">${entry.sound}</p>${listenButton(entry.say, lang)}</div>
      ${facts([[t('ja.kana.pair'), `<span class="large" lang="${lang}">${entry.pair}</span>`], [t('common.example'), entry.example && `<span class="large" lang="${lang}">${escape(entry.example)}</span><br>${escape(entry.meaning)}<br>${link(t('common.listenExample'), sayData(entry.example, lang))}`]])}`,
    kanji: entry => `<div class="card ${lang}"><div class="huge" lang="${lang}">${entry.char}</div><p class="strong">${escape(entry.hanviet)}</p><p class="strong">${escape(entry.meaning)}</p></div>
      ${facts([[t('ja.kanji.on'), escape(entry.on ?? '')], [t('ja.kanji.kun'), escape(entry.kun ?? '')],
        [t('ja.kanji.words'), examplesOf(entry).map(word => `<span class="large" lang="${lang}">${escape(word.text)}</span> ${escape(word.pinyin)}, ${escape(word.meaning)}`).join('<br>')]])}`,
    word: word => `<div class="card ${lang}"><div class="word" lang="${lang}">${escape(word.text)}</div>${word.pinyin ? `<p class="strong">${escape(word.pinyin)}</p>` : ''}<p class="strong">${escape(word.meaning)}</p>${listenButton(word.pinyin ?? word.text, lang)}</div>
      ${facts([[t('ja.words.hanviet'), escape(word.hanviet ?? '')], [t('common.example'), exampleHtml(word, lang)], [t('common.note'), escape(word.note ?? '')]])}`,
  };
  const practiced = ids => { const known = ids.filter(isSeen); return known.length >= CONFIG.batch.minPracticed ? known : ids; };

  const writing = {
    stages: () => ['watch', 'trace', 'recall'].map(mode => ({ mode, label: t(`writing.stages.${mode}`) })),
    character: ({ data }) => data.char,
    forms: ({ data }) => [data.char],
    tip: () => '',
    title: ({ kind, data }, stage) => (kind === 'kanji' ? t('ja.writing.kanjiTitle', data) : stage.mode === 'recall' ? t('ja.writing.kanaRecall', { sound: data.sound, script: scriptName(data.group) }) : t('ja.writing.kanaTitle', data)),
  };

  return {
    render(param) {
      const form = forms.find(entry => entry.id === param);
      if (form) return formPage(form);
      return path.route(param) ?? grammar.route(param) ?? practice.route(param) ?? header({ lang, title: meta.name, subtitle: subtitle(), back: 'home', tabs: sectionTabs('ja.section', SECTIONS.map(value => ({ value, label: t(`ja.sections.${value}`) })), section()) })
        + page(pages[section()](), lang);
    },
    detail: item => details[item.kind]?.(item.data),
    writing,
    pad: { create: createHanziPad, isAutomatic: true, options: { strokesOf: lang } },
    actions: {
      ...words.actions,
      ...grammar.actions,
      ...practice.actions,
      ...path.actions,
      ...speaking.actions,
      'ja.learnKana': ({ value }) => startCards(unseen(kanaSets.find(set => set.id === value).items.map(item => item.id)), { lang, back: lang }),
      'ja.quizKana': () => startQuiz(sample(practiced(findItems({ lang, group: script(), skill: 'choice' })), CONFIG.batch.groupQuiz), { lang, back: lang, isTest: true, mode: 'listen' }),
      'ja.learnKanji': () => startCards(unseen(inLevel().map(entry => entry.id)).slice(0, CONFIG.batch.radicals), { lang, back: lang }),
      'ja.quizKanji': () => startQuiz(sample(inLevel().map(entry => entry.id), CONFIG.batch.groupQuiz), { lang, back: lang, isTest: true }),
      'ja.write': () => { const waiting = unseen(drawIds()); startWriting((waiting.length ? waiting : shuffle(drawIds())).slice(0, CONFIG.batch.writing), { back: lang }); },
      'ja.writeQuiz': () => startQuiz(sample(practiced(drawIds()), CONFIG.batch.writingQuiz), { lang, back: lang, isTest: true }),
      'ja.typeWords': () => startQuiz(sample(practiced(findItems({ lang, group: 'word', skill: 'type' }).filter(id => isSeen(getItem(id).baseId))), CONFIG.batch.writingQuiz), { lang, back: lang }),
      'ja.quizForm': ({ value }) => startQuiz(sample(formItems({ id: value }), CONFIG.batch.groupQuiz), { lang, back: currentHash(), isTest: true }),
      'ja.typeForm': ({ value }) => startQuiz(sample(practiced(verbs.map(verb => `jf-${value}-${verb.id}`)), CONFIG.batch.writingQuiz), { lang, back: currentHash(), isTest: true }),
    },
    inputs: words.inputs,
  };
}

import { CONFIG } from '../../config.js';
import { findItems } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { countSeen, isSeen, unseen } from '../../core/progress.js';
import { sample, searchable, shuffle, unique } from '../../core/util.js';
import { createHanziPad } from '../../writing/hanzi-pad.js';
import { button, cell, chipRow, facts, header, listenButton, page, sayData, searchField, sectionTabs } from '../components.js';
import { dataset, escape } from '../markup.js';
import { startCards, startQuiz, startWriting } from '../launch.js';
import { currentHash } from '../navigation.js';
import { tab } from '../ui-state.js';
import { grammarPages } from './grammar.js';
import { pathPages } from './path.js';
import { classicsPage } from './classics.js';
import { practicePages } from './practice.js';
import { speakingPanel } from './speaking.js';
import { exampleHtml, vocabularyPage } from './vocabulary.js';

const SECTIONS = ['path', 'radicals', 'writing', 'pinyin', 'words', 'grammar', 'practice', 'listening', 'classics'];
/** Đường nét biểu diễn cao độ của bốn thanh. */
const CONTOURS = { 1: 'M8 8H52', 2: 'M8 24L52 7', 3: 'M8 24Q24 46 34 36T52 16', 4: 'M8 7L52 38' };
const contour = tone => `<svg viewBox="0 0 60 44" width="60" height="44" aria-hidden="true"><path d="M4 6H56M4 22H56M4 38H56" stroke="currentColor" opacity=".18"/><path d="${CONTOURS[tone]}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function createChineseScreen(language) {
  const { meta, radicals, levels, pinyin, nextPinyinSet, radicalById } = language;
  const lang = meta.id;
  const words = vocabularyPage(language, 'words');
  const grammar = grammarPages(language);
  const practice = practicePages(language);
  const path = pathPages(language, practice);
  const speaking = speakingPanel(language, path);
  const classics = classicsPage(language, practice.readings);
  const section = () => tab('zh.section', SECTIONS[0]);
  const level = () => tab('zh.level', levels[0].id);
  const isWriting = () => section() === 'writing';
  const levelItems = skill => findItems({ lang, group: level(), skill });
  const count = skill => ({ seen: countSeen(findItems({ lang, group: levels.map(entry => entry.id), skill })), total: radicals.length });

  /* ----- Bộ thủ ----- */
  const radicalCells = list => list.map(radical => {
    const id = isWriting() ? `w${radical.id}` : radical.id;
    return cell({ id, data: { act: isWriting() ? 'writeItem' : 'showItem', value: id }, main: radical.char, sub: escape(radical.hanviet), lang });
  }).join('') || `<p>${t('zh.radicals.notFound')}</p>`;
  const inLevel = () => radicals.filter(radical => radical.level === level());
  let haystacks = null;
  function search(query) {
    haystacks ??= radicals.map(radical => searchable(` ${radical.hanviet} ${radical.pinyin} ${radical.meaning}`));
    const needle = ` ${searchable(query)}`;
    return radicals.filter((radical, i) => [radical.char, radical.traditional, ...(radical.variants ?? [])].includes(query) || haystacks[i].includes(needle));
  }

  function radicalsPage() {
    const waiting = unseen(levelItems(isWriting() ? 'draw' : 'choice')).length;
    const batch = Math.min(isWriting() ? CONFIG.batch.writing : CONFIG.batch.radicals, waiting);
    const buttons = isWriting()
      ? button(batch ? t('zh.writing.learn', { count: batch }) : t('zh.writing.again', { count: CONFIG.batch.writing }), { act: 'zh.write' }, { style: 'lang' }) + button(t('zh.writing.quiz'), { act: 'zh.writeQuiz' }, { style: 'outline' })
      : button(batch ? t('zh.radicals.learn', { count: batch }) : t('common.allLearned'), { act: 'zh.learnRadicals' }, { style: 'lang', disabled: !batch }) + button(t('common.quizPart'), { act: 'zh.quizRadicals' }, { style: 'outline' });
    return `${chipRow('zh.level', levels.map(({ id, name }) => ({ value: id, label: `${name} (${radicals.filter(radical => radical.level === id).length})` })), level())}${buttons}
      ${searchField('zh.search', t('zh.radicals.search'), t('zh.radicals.placeholder'))}
      <div class="grid" id="zh.cells">${radicalCells(inLevel())}</div><p class="dim">${isWriting() ? `${t('zh.writing.tapHint')} ` : ''}${t('common.legend')}</p>`;
  }

  /* ----- Pinyin ----- */
  function pinyinPage() {
    const next = nextPinyinSet();
    const syllables = set => set.items.map(item => cell({ id: item.id, data: sayData(item.char, lang), main: item.char, sub: `<span class="reading">${item.pinyin}</span>`, lang, label: t('common.listenTo', { text: item.pinyin }) })).join('');
    return `<div class="tones">${pinyin.tones.map(tone => `<div>${contour(tone.number)}<b>${t('pinyin.tone', tone)}</b><span>${escape(tone.description)}</span></div>`).join('')}</div><p>${escape(pinyin.note)}</p>
      ${next ? button(t('pinyin.learn', next), { act: 'zh.learnPinyin' }, { style: 'lang' }) : ''}${button(t('pinyin.quiz'), { act: 'zh.quizPinyin' }, { style: 'outline' })}<p class="dim">${t('pinyin.tapHint')}</p>
      ${pinyin.sets.map(set => `<div class="stack small"><h3>${escape(set.name)}</h3><div class="grid">${syllables(set)}</div>${set.note ? `<p class="dim">${escape(set.note)}</p>` : ''}</div>`).join('')}`;
  }

  const pages = {
    path: { subtitle: path.subtitle, body: path.render },
    radicals: { subtitle: () => t('zh.radicals.subtitle', count('choice')), body: radicalsPage },
    writing: { subtitle: () => t('zh.writing.subtitle', count('draw')), body: radicalsPage },
    pinyin: { subtitle: () => t('pinyin.subtitle'), body: pinyinPage },
    words: { subtitle: () => t('zh.vocabulary.words.subtitle', { count: language.vocabularies.words.words.length }), body: words.render },
    grammar: { subtitle: () => t('grammar.subtitle', { count: language.topics.length }), body: grammar.render },
    practice: { subtitle: practice.subtitle, body: () => speaking.render() + practice.render() },
    listening: { subtitle: practice.listenings.subtitle, body: practice.listenings.renderLevels },
    classics: { subtitle: classics.subtitle, body: classics.render },
  };

  /* ----- Thẻ chi tiết ----- */
  const details = {
    radical: radical => `<div class="card ${lang}"><div class="huge" lang="${lang}">${radical.char}</div><p class="strong">${t('zh.radicals.title', radical)}</p><p class="strong">${escape(radical.meaning)}</p>${listenButton(radical.char, lang)}</div>
      ${facts([[t('zh.radicals.traditional'), radical.traditional], [t('zh.radicals.variants'), radical.variants && `<span class="large">${radical.variants.join('  ')}</span>`], [t('zh.radicals.number'), String(radical.number)],
        [t('zh.radicals.foundIn'), radical.examples?.map(example => `<span class="large" lang="${lang}">${example.char}</span> ${escape(example.meaning)}`).join('<br>')]])}`,
    pinyin: ({ set, ...syllable }) => `<div class="card ${lang}"><div class="huge" lang="${lang}">${syllable.char}</div>${contour(syllable.tone)}<p class="display title">${syllable.pinyin}</p><p class="strong">${t('pinyin.toneMeaning', syllable)}</p>${listenButton(syllable.char, lang)}</div>
      <p>${escape(set.name)}: ${set.items.map(item => item.pinyin).join(', ')}.</p>${set.note ? `<p>${escape(set.note)}</p>` : ''}`,
    word(word) {
      const parts = [...word.text].map((char, i) => ({ char, radical: word.radicals[i] && radicalById(word.radicals[i]) })).filter(part => part.radical);
      return `<div class="card ${lang}"><div class="word" lang="${lang}">${word.text}</div><p class="strong">${escape(word.pinyin)}</p><p class="strong">${escape(word.meaning)}</p>${listenButton(word.text, lang)}</div>
        ${facts([[t('zh.vocabulary.words.hanviet'), escape(word.hanviet)], [t('common.example'), exampleHtml(word, lang)],
          [t('zh.radicals.name'), `<div class="chips">${parts.map(({ char, radical }) => `<button${dataset({ act: 'showItem', value: radical.id })}>${char}: ${radical.char} ${escape(radical.hanviet)}</button>`).join('')}</div>`]])}`;
    },
  };

  /* ----- Tập viết ----- */
  const formsOf = radical => unique([radical.char, ...radical.writable]);
  const writing = {
    stages: () => ['watch', 'trace', 'recall'].map(mode => ({ mode, label: t(`writing.stages.${mode}`) })),
    character: ({ data }) => data.char,
    forms: ({ data }) => formsOf(data),
    tip: () => '',
    title({ data: radical }, stage, form) {
      const example = stage.mode !== 'recall' && radical.examples?.find(entry => entry.char === form);
      return example ? t('zh.writing.exampleTitle', { ...example, hanviet: radical.hanviet }) : t('zh.writing.title', radical);
    },
  };

  return {
    render: param => path.route(param) ?? grammar.route(param) ?? practice.route(param) ?? header({ lang, title: meta.name, subtitle: pages[section()].subtitle(), back: 'home', tabs: sectionTabs('zh.section', SECTIONS.map(value => ({ value, label: t(`zh.sections.${value}`) })), section()) })
      + page(pages[section()].body(), lang),
    detail: item => details[item.kind]?.(item.data),
    writing,
    pad: { create: createHanziPad, isAutomatic: true, options: {} },
    actions: {
      ...words.actions,
      ...grammar.actions,
      ...practice.actions,
      ...path.actions,
      ...speaking.actions,
      'zh.learnRadicals': () => startCards(unseen(levelItems('choice')).slice(0, CONFIG.batch.radicals), { lang, back: lang }),
      'zh.quizRadicals': () => startQuiz(sample(levelItems('choice'), CONFIG.batch.groupQuiz), { lang, back: currentHash(), isTest: true }),
      'zh.write': () => { const waiting = unseen(levelItems('draw')); startWriting((waiting.length ? waiting : shuffle(levelItems('draw'))).slice(0, CONFIG.batch.writing), { back: lang }); },
      'zh.writeQuiz': () => { const known = levelItems('draw').filter(isSeen); startQuiz(sample(known.length >= CONFIG.batch.minPracticed ? known : levelItems('draw'), CONFIG.batch.writingQuiz), { lang, back: lang, isTest: true }); },
      'zh.learnPinyin': () => startCards(nextPinyinSet().items.map(item => item.id), { lang, back: lang }),
      'zh.quizPinyin': () => startQuiz(sample(findItems({ lang, group: 'pinyin' }), CONFIG.batch.pinyinQuiz), { lang, back: lang, isTest: true, mode: 'listen' }),
    },
    inputs: {
      ...words.inputs,
      'zh.search': value => { document.getElementById('zh.cells').innerHTML = radicalCells(value.trim() ? search(value.trim()) : inLevel()); },
    },
  };
}

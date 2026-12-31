import { createQuestion } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { accuracy, countSeen, recordAnswer } from '../../core/progress.js';
import { accuracyText, button, header, iconButton, listenIcon, page, row, segments } from '../components.js';
import { buzz } from '../feedback.js';
import { dataset, escape, rich } from '../markup.js';
import { refresh } from '../navigation.js';
import { backOf, ui } from '../ui-state.js';

/** Bài đọc thường, không phải tác phẩm kinh điển. */
export const isPlain = reading => !reading.isClassic;

const PREFIX = 'reading-';
const APOSTROPHE = '\u2019';
const CLOSING_MARKS = /^[.,:;!?\u2026\u3001\u3002\u300d\uff0c\uff01\uff1a\uff1f]+/;
const HELP = ['none', 'pinyin', 'furigana', 'translation'];
const RUBY = /([^[\]\u3040-\u30ff]+)\[(.+?)\]/g;
/** Chữ có furigana: cách đọc trong [ ] đứng trên cụm kanji ngay trước nó. */
const rubyHtml = text => escape(text).replace(RUBY, '<ruby>$1<rt>$2</rt></ruby>');

/** Bài đọc: chạm vào từ để xem nghĩa, trả lời câu hỏi ngay dưới bài. */
export function readingPages(language) {
  const { list, lookUp, wordIdsIn } = language.readings;
  const { id: lang } = language.meta;
  const find = id => list.find(reading => reading.id === id);
  const questionIds = reading => reading.questions.map(question => question.id);
  let current = null;

  /** state: { questions, chosen: [], help } */
  const stateOf = reading => (ui.lessons[`${lang}.${PREFIX}${reading.id}`] ??= { questions: questionIds(reading).map(id => createQuestion(id)), chosen: reading.questions.map(() => null), help: reading.paragraphs.some(paragraph => paragraph.furigana) ? 'furigana' : HELP[0] });

  function piece({ text, form, gap, ruby }, state) {
    if (gap) {
      const isAnswered = state.chosen[gap - 1] !== null;
      return `<button class="gap"${dataset({ act: `${lang}.goToQuestion`, value: gap })}>${isAnswered ? escape(state.questions[gap - 1].answer) : t('reading.gap', { number: gap })}</button>`;
    }
    return form ? `<button class="gloss"${dataset({ act: `${lang}.gloss`, value: form })}>${ruby && state.help !== 'none' ? rubyHtml(ruby) : escape(text)}</button>` : escape(text);
  }
  /** Dấu câu ngay sau một từ được giữ cùng dòng với từ đó. */
  /** Từ rút gọn như j' hay l' trong tiếng Pháp, phải đi liền với từ sau. */
  const isElided = (pieces, i) => Boolean(pieces[i]?.form && pieces[i + 1]?.text === APOSTROPHE && pieces[i + 2]?.form);
  const piecesHtml = (pieces, state) => pieces.map((entry, i) => {
    const marks = entry.form || entry.gap ? pieces[i + 1]?.text?.match(CLOSING_MARKS)?.[0] ?? '' : '';
    const before = i && (pieces[i - 1].form || pieces[i - 1].gap) ? entry.text?.match(CLOSING_MARKS)?.[0] ?? '' : '';
    const html = piece(before ? { ...entry, text: entry.text.slice(before.length) } : entry, state);
    const kept = marks ? `<span class="keep">${html}${escape(marks)}</span>` : html;
    const opens = isElided(pieces, i) && !isElided(pieces, i - 2);
    const closes = isElided(pieces, i - 2) && !isElided(pieces, i);
    return `${opens ? '<span class="keep">' : ''}${kept}${closes ? '</span>' : ''}`;
  }).join('');
  const paragraphHtml = (paragraph, state) => {
    const help = ['none', 'furigana'].includes(state.help) ? null : paragraph[state.help];
    const canListen = !paragraph.pieces.some(({ gap }) => gap);
    return `<div class="passage"><p lang="${lang}">${piecesHtml(paragraph.pieces, state)}</p>${canListen ? listenIcon(paragraph.plain, lang) : ''}${help ? `<p class="help">${escape(help)}</p>` : ''}</div>`;
  };

  function questionHtml(question, i, chosen) {
    const mark = (option, k) => (chosen === null ? '' : option === question.answer ? 'right' : k === chosen ? 'wrong' : '');
    return `<div class="stack small" id="question-${i + 1}"><h3>${i + 1}. ${escape(question.prompt)}</h3>
      <div class="options">${question.options.map((option, k) => `<button class="option ${mark(option, k)}"${dataset({ act: `${lang}.answerReading`, value: `${i}.${k}` })}>${escape(option)}</button>`).join('')}</div>
      ${chosen === null ? '' : `<p class="note"><span><b>${t(question.options[chosen] === question.answer ? 'quiz.right' : 'quiz.wrong')}.</b> ${rich(question.explanation)}</span></p>`}</div>`;
  }

  function readingPage(reading) {
    const state = stateOf(reading);
    const available = HELP.filter(help => help === 'none' || reading.paragraphs.some(paragraph => paragraph[help]));
    const helps = available.length > 1 ? segments(available.map(help => ({ value: help, label: t(`reading.help.${help}`) })), state.help, { act: `${lang}.setHelp` }) : '';
    const isDone = state.chosen.every(choice => choice !== null);
    const correct = state.questions.filter((question, i) => question.options[state.chosen[i]] === question.answer).length;
    return header({ lang, title: reading.name, subtitle: reading.summary, back: backOf(lang) })
      + page(`${reading.isClassic ? aboutHtml(reading) : ''}<p class="dim">${t('reading.tapHint')}</p>${helps}${reading.paragraphs.map(paragraph => paragraphHtml(paragraph, state)).join('')}
        <h2>${t('reading.questions')}</h2>${state.questions.map((question, i) => questionHtml(question, i, state.chosen[i])).join('')}
        ${isDone ? `<div class="note"><h3>${t('reading.finished', { correct, total: state.questions.length })}</h3></div>${button(t('reading.again'), { act: `${lang}.restartReading` }, { style: 'outline' })}` : ''}
        ${button(t('common.goBack'), { go: backOf(lang) }, { style: 'outline' })}<div id="gloss" role="status"></div>`, lang);
  }

  const originOf = work => t('classics.origin', { author: work.author, year: work.year }) + (work.isRetold ? `. ${t('classics.retold')}` : '');
  const aboutHtml = work => `<div class="note"><div><h3>${escape(originOf(work))}</h3><p>${escape(work.about)}</p></div></div>`;

  function readingRow(reading) {
    const ids = wordIdsIn(reading);
    const known = ids.length ? `. ${t('reading.known', { seen: countSeen(ids), total: ids.length })}` : '';
    return row({ data: { go: `${lang}-${PREFIX}${reading.id}` }, title: reading.name, detail: (reading.isClassic ? `${reading.author}. ` : '') + reading.summary + known, side: accuracy(questionIds(reading)) === null ? t('reading.unread') : accuracyText(questionIds(reading)) });
  }

  return {
    render(filter = () => true) { return `<div>${list.filter(filter).map(readingRow).join('')}</div>`; },
    route(param) {
      current = param?.startsWith(PREFIX) ? find(param.slice(PREFIX.length)) : null;
      return current ? readingPage(current) : null;
    },
    actions: {
      [`${lang}.gloss`]({ value }) {
        const { text, pinyin, meaning } = lookUp(value, current);
        document.getElementById('gloss').innerHTML = `<div class="gloss-bar">${listenIcon(text, lang)}<p><b lang="${lang}">${escape(text)}</b>${pinyin ? ` ${escape(pinyin)}` : ''}<br>${escape(meaning)}</p>${iconButton('close', t('common.close'), { act: `${lang}.closeGloss` })}</div>`;
      },
      [`${lang}.closeGloss`]: () => { document.getElementById('gloss').innerHTML = ''; },
      [`${lang}.goToQuestion`]: ({ value }) => document.getElementById(`question-${value}`).scrollIntoView({ block: 'center', behavior: 'smooth' }),
      [`${lang}.setHelp`]: ({ value }) => { stateOf(current).help = value; refresh(); },
      [`${lang}.answerReading`]({ value }) {
        const [i, k] = value.split('.').map(Number);
        const state = stateOf(current);
        if (state.chosen[i] !== null) return;
        state.chosen[i] = k;
        const correct = state.questions[i].options[k] === state.questions[i].answer;
        recordAnswer(current.questions[i].id, correct, true);
        buzz(correct);
        refresh();
      },
      [`${lang}.restartReading`]() { delete ui.lessons[`${lang}.${PREFIX}${current.id}`]; refresh(); scrollTo(0, 0); },
    },
  };
}

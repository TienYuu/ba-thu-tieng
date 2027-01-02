import { createQuestion } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { recordAnswer } from '../../core/progress.js';
import { stopPlaying } from '../../core/speech.js';
import { percent } from '../../core/util.js';
import { accuracyText, button, header, link, listenIcon, page, progressBar, row } from '../components.js';
import { buzz } from '../feedback.js';
import { dataset, escape, rich, rubyHtml } from '../markup.js';
import { refresh } from '../navigation.js';
import { playLines } from '../say.js';
import { backOf, ui } from '../ui-state.js';

const PREFIX = 'listening-';
const PLAYER = 'listening-player';

/** Bài nghe dài: nghe cả bài, trả lời câu hỏi, trả lời hết thì mới hiện chữ. */
export function listeningPages(language) {
  const { list } = language.listenings;
  const { id: lang, speech } = language.meta;
  const find = id => list.find(listening => listening.id === id);
  const questionIds = listening => listening.questions.map(question => question.id);
  const keyOf = listening => `${lang}.${PREFIX}${listening.id}`;
  let current = null;

  /** state: { questions, chosen: [], isShown: đã xin xem chữ trước khi trả lời hết, at: câu đang đọc hoặc null } */
  const stateOf = listening => (ui.lessons[keyOf(listening)] ??= { questions: questionIds(listening).map(id => createQuestion(id)), chosen: listening.questions.map(() => null), isShown: false, at: null });
  const isAnswered = state => state.chosen.every(choice => choice !== null);

  function playerHtml(listening) {
    const { at } = stateOf(listening);
    const total = listening.lines.length;
    if (at === null) {
      return button(t('listening.play'), { act: `${lang}.playListening` }, { style: 'lang', symbol: 'play' })
        + button(t('listening.slow'), { act: `${lang}.playListening`, value: 'slow' }, { style: 'outline', symbol: 'speaker' });
    }
    return `${progressBar(percent(at + 1, total))}<p class="dim" role="status">${t('listening.playing', { index: at + 1, total })}</p>${button(t('listening.stop'), { act: `${lang}.stopListening` }, { style: 'outline' })}`;
  }
  /** Chỉ vẽ lại phần nghe, để trang không nhảy trong lúc đang đọc câu hỏi. */
  function drawPlayer(listening) {
    const player = current === listening && document.getElementById(PLAYER);
    if (player) player.innerHTML = playerHtml(listening);
  }

  function questionHtml(question, i, chosen) {
    const mark = (option, k) => (chosen === null ? '' : option === question.answer ? 'right' : k === chosen ? 'wrong' : '');
    return `<div class="stack small"><h3>${i + 1}. ${escape(question.prompt)}</h3>
      <div class="options">${question.options.map((option, k) => `<button class="option ${mark(option, k)}"${dataset({ act: `${lang}.answerListening`, value: `${i}.${k}` })}>${escape(option)}</button>`).join('')}</div>
      ${chosen === null ? '' : `<p class="note"><span><b>${t(question.options[chosen] === question.answer ? 'quiz.right' : 'quiz.wrong')}.</b> ${rich(question.explanation)}</span></p>`}</div>`;
  }

  const lineHtml = ({ speakers }, line) => `<div class="bubble ${line.who === 1 ? 'other' : ''}">${listenIcon(line.text, lang)}<div>
    ${speakers ? `<p class="dim">${escape(speakers[line.who])}</p>` : ''}<p class="line" lang="${lang}">${line.furigana ? rubyHtml(line.furigana) : escape(line.text)}</p>
    ${line.pinyin ? `<p>${escape(line.pinyin)}</p>` : ''}<p class="dim">${escape(line.translation)}</p></div></div>`;
  const transcriptHtml = listening => `<h2>${t('listening.transcript')}</h2><div class="chat">${listening.lines.map(line => lineHtml(listening, line)).join('')}</div>`;

  function listeningPage(listening) {
    const state = stateOf(listening);
    const isDone = isAnswered(state);
    const correct = state.questions.filter((question, i) => question.options[state.chosen[i]] === question.answer).length;
    return header({ lang, title: listening.name, subtitle: listening.summary, back: backOf(lang) })
      + page(`<p>${t('listening.intro')}</p><div id="${PLAYER}" class="stack small">${playerHtml(listening)}</div>
        <h2>${t('reading.questions')}</h2>${state.questions.map((question, i) => questionHtml(question, i, state.chosen[i])).join('')}
        ${isDone ? `<div class="note"><h3>${t('reading.finished', { correct, total: state.questions.length })}</h3></div>` : ''}
        ${isDone || state.isShown ? transcriptHtml(listening) : link(t('listening.show'), { act: `${lang}.showListening` })}
        ${isDone ? button(t('reading.again'), { act: `${lang}.restartListening` }, { style: 'outline' }) : ''}
        ${button(t('common.goBack'), { go: backOf(lang) }, { style: 'outline' })}`, lang);
  }

  const render = (filter = () => true) => `<div>${list.filter(filter).map(listening => row({ data: { go: `${lang}-${PREFIX}${listening.id}` }, title: listening.name, detail: listening.summary, side: accuracyText(questionIds(listening)) })).join('')}</div>`;
  const levels = language.path.levels.map(level => ({ name: level.name, listenings: level.lessons.flatMap(lesson => lesson.listenings) })).filter(level => level.listenings.length);

  return {
    render,
    subtitle: () => t('listening.subtitle', { count: list.length }),
    /** Trang danh sách, xếp theo bậc. */
    renderLevels: () => `<p>${t('listening.about')}</p>${levels.map(level => `<h2>${escape(level.name)}</h2>${render(listening => level.listenings.includes(listening))}`).join('')}`,
    route(param) {
      current = param?.startsWith(PREFIX) ? find(param.slice(PREFIX.length)) : null;
      return current ? listeningPage(current) : null;
    },
    actions: {
      async [`${lang}.playListening`]({ value }) {
        const listening = current;
        const state = stateOf(listening);
        const show = at => { state.at = at; drawPlayer(listening); };
        show(0);
        await playLines(listening.lines, speech, { slow: value === 'slow', onLine: show });
        show(null);
      },
      [`${lang}.stopListening`]: () => stopPlaying(),
      [`${lang}.showListening`]: () => { stateOf(current).isShown = true; refresh(); },
      [`${lang}.answerListening`]({ value }) {
        const [i, k] = value.split('.').map(Number);
        const state = stateOf(current);
        if (state.chosen[i] !== null) return;
        state.chosen[i] = k;
        const correct = state.questions[i].options[k] === state.questions[i].answer;
        recordAnswer(current.questions[i].id, correct, true);
        buzz(correct);
        refresh();
      },
      [`${lang}.restartListening`]() { stopPlaying(); delete ui.lessons[keyOf(current)]; refresh(); scrollTo(0, 0); },
    },
  };
}

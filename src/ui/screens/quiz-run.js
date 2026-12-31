import { createQuestion, getLanguage } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { nextStep } from '../../core/plan.js';
import { comparable, percent, shuffle, stripStress } from '../../core/util.js';
import { button, bullets, dock, fontOf, iconButton, link, listenIcon, page, progressBar, sayData } from '../components.js';
import { buzz, guardTaps, isGuarded } from '../feedback.js';
import { padFor } from '../languages/index.js';
import { startQuiz } from '../launch.js';
import { dataset, escape, rich } from '../markup.js';
import { micPanel, turnOffMic, turnOnMic } from '../mic.js';
import { go, refresh } from '../navigation.js';
import { inkButtons, mountPad, padBox, padReveal, recallMessage, showFeedback } from '../pad.js';
import { say } from '../say.js';
import { toast } from '../toast.js';
import { ui } from '../ui-state.js';
import { quizSetupScreen } from './quiz-setup.js';

let usedHint = false;
let spokenFor = null;
const field = () => document.getElementById('typed');

/* ----- Vẽ ----- */
function summary(session) {
  const { correct, total, missed, step, back } = session;
  const next = step && nextStep();
  const planNote = !step ? '' : next ? button(t('quiz.nextStep', next), { act: 'step', value: next.key }) : `<p><b>${t('home.allDone')}</b></p>`;
  return `<div class="ask neutral result"><div class="lesson-top">${iconButton('close', t('quiz.finish'), { go: back })}</div><div class="center"><div class="huge display">${correct}/${total}</div>${progressBar(percent(correct, total))}
    <p class="text">${missed.length ? t('quiz.missed', { count: missed.length }) : t('quiz.allCorrect')}</p></div></div>
    ${page(`${planNote}${missed.length ? button(t('quiz.retry'), { act: 'retryMissed' }, { style: step ? 'outline' : 'solid' }) : ''}${button(t('common.goBack'), { go: back }, { style: 'outline' })}
      ${missed.length ? `<h2>${t('quiz.review')}</h2>${bullets(missed.map(id => rich(createQuestion(id).explanation)))}` : ''}`)}`;
}

function promptBody(question, lang, answered) {
  if (question.audio && !answered) {
    return `${listenIcon(question.audio, lang, 'big')}<div class="row">${button(t('quiz.slow'), sayData(question.audio, lang, true), { style: 'on-color' })}</div>${link(t('quiz.skip'), { act: 'skipQuestion' })}`;
  }
  if (question.audio) return `<p class="text">${escape(question.audio)}</p>`;
  return question.glyph ? `<div class="huge">${escape(question.glyph)}</div>` : `<p class="text">${escape(question.text)}</p>`;
}

function optionsBody({ question, chosen }, lang) {
  const answered = chosen !== undefined;
  const mark = (option, i) => (!answered ? '' : option === question.answer ? 'right' : i === chosen ? 'wrong' : '');
  const options = question.options.map((option, i) => `<button class="option ${mark(option, i)}"${dataset({ act: 'choose', value: i })}>${escape(option)}</button>`).join('');
  return { body: `<div class="options ${question.layout}">${options}</div>`, panel: answered ? resultDock(question, question.options[chosen] === question.answer, lang) : '' };
}
const resultDock = (question, correct, lang) => dock(
  listenIcon(question.say, lang) + button(t('common.next'), { act: 'nextQuestion' }, { id: 'next' }),
  { tone: correct ? 'right' : 'wrong', feedback: `<h3>${t(correct ? 'quiz.right' : 'quiz.wrong')}</h3><p>${rich(question.explanation)}</p>` },
);

const drawBody = lang => ({ body: padBox(), panel: dock(padFor(lang).isAutomatic ? button(t('writing.giveUp'), { act: 'giveUpQuestion' }, { style: 'outline' }) : inkButtons(), { lang }) });

function typeBody(lang) {
  const key = (label, value, wide) => `<button class="${wide ? 'wide' : ''}"${dataset({ act: 'key', value })}>${escape(label)}</button>`;
  const { keyboard: layout, meta } = getLanguage(lang);
  const rows = layout.map(letters => [...letters].map(letter => key(letter, letter)).join(''));
  rows[rows.length - 1] += key(t('typing.erase'), '', true);
  if (!meta.isUnspaced) rows.push(key(t('typing.space'), ' ', true));
  const input = `<input id="typed" lang="${lang}" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${t('typing.label')}">`;
  const keyboard = `<div class="keyboard" id="keyboard">${rows.map(row => `<div>${row}</div>`).join('')}</div>`;
  return { body: input, panel: dock(button(t('typing.hint'), { act: 'hint' }, { style: 'outline' }) + button(t('typing.check'), { act: 'checkTyped' }, { style: 'lang' }), { lang, feedback: keyboard }) };
}
function buildBody(session, lang) {
  const { question, built, item } = session;
  const tile = (i, className = '') => `<button class="tile ${className}" lang="${item.lang}"${dataset({ act: 'tile', value: i })}>${escape(question.tiles[i])}</button>`;
  const rest = question.tiles.map((_, i) => (built.includes(i) ? `<span class="tile used" aria-hidden="true">${escape(question.tiles[i])}</span>` : tile(i))).join('');
  return {
    body: `<div class="tray" aria-label="${t('build.tray')}">${built.length ? built.map(i => tile(i, 'placed')).join('') : `<span class="dim">${t('build.empty')}</span>`}</div><div class="tiles">${rest}</div>`,
    panel: dock(iconButton('clear', t('writing.clear'), { act: 'clearTiles' }, { disabled: !built.length }) + button(t('typing.check'), { act: 'checkBuilt' }, { style: 'lang', disabled: !built.length }), { lang }),
  };
}
/** Nhìn câu (hoặc chỉ nghĩa) rồi nói. Sau mỗi lần nói, từng từ của câu mẫu được tô đúng hay chưa. */
function speakBody({ question, speech, pending, isRevealed, item }) {
  if (!speech) {
    const reveal = question.fromMemory ? isRevealed ? `<p class="spoken" lang="${item.lang}">${escape(question.answer)}</p>` : link(t('speaking.reveal'), { act: 'revealSpeech' }) : '';
    return {
      body: `${reveal}${micPanel('speak')}<p class="dim center-text">${t('speaking.privacy')}</p>`,
      panel: dock((question.fromMemory && !isRevealed ? '' : listenIcon(question.say, item.lang)) + button(t('speaking.skip'), { act: 'skipQuestion' }, { style: 'outline' }), { lang: item.lang }),
    };
  }
  const gap = getLanguage(item.lang).meta.isUnspaced ? '' : ' ';
  const words = speech.words.map(({ text, isRight }) => `<span class="${isRight ? 'right' : 'wrong'}">${escape(text)}</span>`).join(gap);
  const feedback = `<h3>${t(speech.isPassed ? 'speaking.passed' : 'speaking.tryAgain', { percent: Math.round(speech.score * 100) })}</h3><p>${rich(question.explanation)}</p>`;
  return {
    body: `<p class="spoken" lang="${item.lang}">${words}</p><p class="dim">${t('speaking.heard')} <span lang="${item.lang}">${escape(speech.heard)}</span></p>${micPanel('speak', { label: t('speaking.again') })}`,
    panel: dock(listenIcon(question.say, item.lang) + (pending ? '' : button(t('writing.appeal'), { act: 'appealQuestion' }, { style: 'outline' })) + button(t('common.next'), { act: 'nextQuestion' }, { id: 'next' }), { tone: speech.isPassed ? 'right' : 'wrong', feedback }),
  };
}
const bodies = { speak: speakBody, build: buildBody, choice: optionsBody, draw: (_, lang) => drawBody(lang), type: (_, lang) => typeBody(lang) };

function questionView(session) {
  const { question, chosen, index, total, isRetry, back, item: { lang } } = session;
  const { body, panel } = bodies[question.type](session, lang);
  return `<div class="lesson ${question.type}"><div class="ask ${lang}"${fontOf(lang)}><div class="lesson-top">${iconButton('close', t('quiz.exit'), { go: back })}<div class="grow">${progressBar(percent(Math.min(index, total), total))}</div>
    <span>${isRetry ? t('quiz.retrying') : `${index + 1}/${total}`}</span></div>
    <div class="center"><p>${escape(question.prompt)}</p>${promptBody(question, lang, chosen !== undefined)}${question.hint ? `<p>${escape(question.hint)}</p>` : ''}</div></div>
    ${page(body, lang)}</div>${panel}`;
}

/* ----- Chấm câu viết và câu gõ ----- */
function settleLater(correct, { title, text, canAppeal = false }) {
  const { question, item } = ui.quiz;
  ui.quiz.pending = correct;
  showFeedback({
    title: title ?? t(correct ? 'quiz.right' : 'quiz.wrong'), text, explanation: question.explanation, tone: correct || title ? 'right' : 'wrong',
    actions: listenIcon(question.say, item.lang)
      + (canAppeal ? button(t('writing.appeal'), { act: 'appealQuestion' }, { style: 'outline' }) : '')
      + button(t('common.next'), { act: 'nextQuestion' }, { id: 'next' }),
  });
}
/** Dấu đục và bán đục của kana, gõ sau chữ gốc. */
const KANA_MARKS = { '\u309b': '\u3099', '\u309c': '\u309a' };
function insertKey(value) {
  const input = field();
  if (KANA_MARKS[value]) {
    const before = input.value.slice(0, input.selectionStart);
    const marked = (before + KANA_MARKS[value]).normalize('NFC');
    if (marked.length === before.length) input.setRangeText(marked, 0, before.length, 'end');
    return;
  }
  const { selectionStart: start, selectionEnd: end } = input;
  if (value) input.setRangeText(value, start, end, 'end');
  else if (start !== end) input.setRangeText('', start, end, 'end');
  else if (start) input.setRangeText('', start - 1, start, 'end');
}

export const quizRunScreen = {
  hidesNavigation: () => Boolean(ui.quiz) && !ui.quiz.finished,
  render: () => (!ui.quiz ? quizSetupScreen.render() : ui.quiz.finished ? summary(ui.quiz) : questionView(ui.quiz)),
  mount() {
    const session = ui.quiz;
    if (!session || session.finished) return;
    const { question, item, chosen } = session;
    if (question.audio && chosen === undefined && spokenFor !== question) {
      spokenFor = question;
      say(question.audio, getLanguage(item.lang).meta.speech);
    }
    if (question.type === 'type') { usedHint = false; field().focus({ preventScroll: true }); }
    if (question.type === 'draw') {
      const { isAutomatic } = padFor(item.lang);
      mountPad({ lang: item.lang, character: question.character, mode: 'recall',
        onDone: result => settleLater(result.correct, { text: recallMessage(result, isAutomatic), canAppeal: !isAutomatic && !result.correct }) });
    }
  },
  actions: {
    choose({ value }) {
      const { quiz } = ui;
      if (quiz.chosen !== undefined) return;
      quiz.choose(Number(value));
      buzz(quiz.question.options[quiz.chosen] === quiz.question.answer);
      guardTaps();
      refresh();
      document.getElementById('next')?.focus({ preventScroll: true });
    },
    nextQuestion() { if (isGuarded()) return; turnOffMic(); ui.quiz.advance(); refresh(); scrollTo(0, 0); },
    skipQuestion() {
      turnOffMic();
      ui.quiz.skip();
      if (!ui.quiz.total) { const { back } = ui.quiz; ui.quiz = null; return go(back); }
      refresh();
    },
    async speak() {
      const { quiz } = ui;
      const { question, item } = quiz;
      const texts = await turnOnMic(item.lang);
      if (!texts || ui.quiz !== quiz || quiz.question !== question) return;
      quiz.addSpeech(getLanguage(item.lang).checkSpeech(question.words, texts));
      buzz(quiz.speech.isPassed);
      guardTaps();
      refresh();
    },
    revealSpeech() { ui.quiz.isRevealed = true; refresh(); },
    appealQuestion() { if (isGuarded()) return; ui.quiz.pending = true; quizRunScreen.actions.nextQuestion(); },
    giveUpQuestion() { if (padReveal()) settleLater(false, { text: `${t('writing.watchAgain')} ${t('writing.comesBack')}` }); },
    retryMissed() { const { missed, lang, back, mode } = ui.quiz; startQuiz(shuffle(missed), { lang, back, mode }); },
    key({ value }) {
      if (ui.quiz.pending !== undefined) return;
      insertKey(value);
      field().focus({ preventScroll: true });
    },
    hint() {
      if (ui.quiz.pending !== undefined) return;
      const input = field();
      const answer = stripStress(ui.quiz.question.answer);
      const typed = input.value.toLowerCase();
      let match = 0;
      while (match < typed.length && comparable(typed[match]) === comparable(answer[match] ?? '')) match += 1;
      input.value = answer.slice(0, match + 1);
      usedHint = true;
      input.focus({ preventScroll: true });
    },
    tile({ value }) { if (ui.quiz.pending !== undefined) return; ui.quiz.toggleTile(Number(value)); refresh(); },
    clearTiles() { if (ui.quiz.pending !== undefined) return; ui.quiz.built = []; refresh(); },
    checkBuilt() {
      const { quiz } = ui;
      if (quiz.pending !== undefined || !quiz.built.length) return;
      const correct = quiz.builtText === quiz.question.answer;
      buzz(correct);
      guardTaps();
      document.querySelector('.tray').classList.add(correct ? 'right' : 'wrong');
      settleLater(correct, { text: correct ? '' : t('build.otherOrder'), canAppeal: !correct });
    },
    checkTyped() {
      if (ui.quiz.pending !== undefined) return;
      const input = field();
      if (!input.value.trim()) return toast(t('typing.empty'));
      const correct = comparable(input.value) === comparable(ui.quiz.question.answer);
      input.readOnly = true;
      input.className = correct ? 'right' : 'wrong';
      buzz(correct);
      guardTaps();
      settleLater(correct && !usedHint, correct && usedHint ? { title: t('typing.rightWithHint'), text: t('typing.hintUsed') } : {});
    },
  },
  onKey(event) {
    const session = ui.quiz;
    if (!session || session.finished) return;
    if (event.key === 'Enter' && event.target === field()) {
      event.preventDefault();
      return session.pending === undefined ? quizRunScreen.actions.checkTyped() : quizRunScreen.actions.nextQuestion();
    }
    const choice = Number(event.key) - 1;
    if (session.question.type === 'choice' && session.chosen === undefined && session.question.options[choice]) quizRunScreen.actions.choose({ value: choice });
  },
};

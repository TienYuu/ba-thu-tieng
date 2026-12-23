import { createQuestion, getLanguage } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { nextStep } from '../../core/plan.js';
import { comparable, percent, shuffle, stripStress } from '../../core/util.js';
import { button, bullets, link, page, progressBar, sayData } from '../components.js';
import { padFor } from '../languages/index.js';
import { startQuiz } from '../launch.js';
import { dataset, escape, rich } from '../markup.js';
import { go, refresh } from '../navigation.js';
import { actionRow, feedbackBox, inkButtons, mountPad, padBox, padReveal, recallMessage, showFeedback } from '../pad.js';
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
  return `<div class="ask neutral"><button data-go="${back}">${t('quiz.finish')}</button><div class="center"><div class="huge display">${correct}/${total}</div>
    <p class="text">${missed.length ? t('quiz.missed', { count: missed.length }) : t('quiz.allCorrect')}</p></div></div>
    ${page(`${planNote}${missed.length ? button(t('quiz.retry'), { act: 'retryMissed' }, { style: step ? 'outline' : 'solid' }) : ''}${button(t('common.goBack'), { go: back }, { style: 'outline' })}
      ${missed.length ? `<h2>${t('quiz.review')}</h2>${bullets(missed.map(id => rich(createQuestion(id).explanation)))}` : ''}`)}`;
}

function promptBody(question, lang, answered) {
  if (question.audio && !answered) {
    return `<div class="row">${button(t('quiz.replay'), sayData(question.audio, lang), { style: 'on-color' })}${button(t('quiz.slow'), sayData(question.audio, lang, true), { style: 'on-color' })}</div>${link(t('quiz.skip'), { act: 'skipQuestion' })}`;
  }
  if (question.audio) return `<p class="text">${escape(question.audio)}</p>`;
  return question.glyph ? `<div class="huge">${escape(question.glyph)}</div>` : `<p class="text">${escape(question.text)}</p>`;
}

function optionsBody({ question, chosen }, lang) {
  const answered = chosen !== undefined;
  const mark = (option, i) => (!answered ? '' : option === question.answer ? 'right' : i === chosen ? 'wrong' : '');
  const options = question.options.map((option, i) => `<button class="option ${mark(option, i)}"${dataset({ act: 'choose', value: i })}>${escape(option)}</button>`).join('');
  const result = !answered ? '' : `<div role="status"><h3>${t(question.options[chosen] === question.answer ? 'quiz.right' : 'quiz.wrong')}</h3><p>${rich(question.explanation)}</p></div>
    <div class="row">${button(t('common.listen'), sayData(question.say, lang), { style: 'outline' })}${button(t('common.next'), { act: 'nextQuestion' }, { id: 'next' })}</div>`;
  return `<div class="options ${question.layout}">${options}</div>${result}`;
}

const drawBody = lang => padBox() + feedbackBox() + actionRow(padFor(lang).isAutomatic ? button(t('writing.giveUp'), { act: 'giveUpQuestion' }, { style: 'outline' }) : inkButtons());

function typeBody(lang) {
  const key = (label, value, wide) => `<button class="${wide ? 'wide' : ''}"${dataset({ act: 'key', value })}>${escape(label)}</button>`;
  const rows = getLanguage(lang).keyboard.map(letters => [...letters].map(letter => key(letter, letter)).join(''));
  rows[rows.length - 1] += key(t('typing.erase'), '', true);
  return `<input id="typed" lang="${lang}" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${t('typing.label')}">${feedbackBox()}
    ${actionRow(button(t('typing.hint'), { act: 'hint' }, { style: 'outline' }) + button(t('typing.check'), { act: 'checkTyped' }, { style: 'lang' }))}
    <div class="keyboard" id="keyboard">${rows.map(row => `<div>${row}</div>`).join('')}<div>${key(t('typing.space'), ' ', true)}</div></div>`;
}
const bodies = { choice: optionsBody, draw: (_, lang) => drawBody(lang), type: (_, lang) => typeBody(lang) };

function questionView(session) {
  const { question, chosen, index, total, isRetry, back, item: { lang } } = session;
  return `<div class="ask ${lang} ${question.type === 'choice' ? '' : 'low'}"><div class="row"><button data-go="${back}">${t('quiz.exit')}</button><div class="grow">${progressBar(percent(Math.min(index, total), total))}</div>
    <span>${isRetry ? t('quiz.retrying') : `${index + 1}/${total}`}</span></div>
    <div class="center"><p>${escape(question.prompt)}</p>${promptBody(question, lang, chosen !== undefined)}${question.hint ? `<p>${escape(question.hint)}</p>` : ''}</div></div>
    ${page(bodies[question.type](session, lang), lang)}`;
}

/* ----- Chấm câu viết và câu gõ ----- */
function settleLater(correct, { title, text, canAppeal = false }) {
  const { question, item } = ui.quiz;
  ui.quiz.pending = correct;
  showFeedback({
    title: title ?? t(correct ? 'quiz.right' : 'quiz.wrong'), text, explanation: question.explanation,
    actions: button(t('common.listen'), sayData(question.say, item.lang), { style: 'outline' })
      + (canAppeal ? button(t('writing.appeal'), { act: 'appealQuestion' }, { style: 'outline' }) : '')
      + button(t('common.next'), { act: 'nextQuestion' }, { id: 'next' }),
  });
}
function insertKey(value) {
  const input = field();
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
      ui.quiz.choose(Number(value));
      refresh();
      const next = document.getElementById('next');
      next?.focus({ preventScroll: true });
      next?.scrollIntoView({ block: 'nearest' });
    },
    nextQuestion() { ui.quiz.advance(); refresh(); scrollTo(0, 0); },
    skipQuestion() {
      ui.quiz.skip();
      if (!ui.quiz.total) { const { back } = ui.quiz; ui.quiz = null; return go(back); }
      refresh();
    },
    appealQuestion() { ui.quiz.pending = true; quizRunScreen.actions.nextQuestion(); },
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
    checkTyped() {
      if (ui.quiz.pending !== undefined) return;
      const input = field();
      if (!input.value.trim()) return toast(t('typing.empty'));
      const correct = comparable(input.value) === comparable(ui.quiz.question.answer);
      input.readOnly = true;
      input.className = correct ? 'right' : 'wrong';
      document.getElementById('keyboard').hidden = true;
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

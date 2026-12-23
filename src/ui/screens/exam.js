import { CONFIG } from '../../config.js';
import { getLanguage } from '../../core/catalog.js';
import { ExamSession, selectExam } from '../../core/exam.js';
import { t } from '../../core/i18n.js';
import { percent } from '../../core/util.js';
import { button, dock, header, iconButton, page, progressBar, row } from '../components.js';
import { dataset, escape, rich } from '../markup.js';
import { go, refresh } from '../navigation.js';
import { ui } from '../ui-state.js';
import { homeScreen } from './home.js';

const TICK = 1000;
const clockText = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
let timer = 0;

/** Mở một đề mới từ các phần của ngôn ngữ. */
export function startExam(lang) {
  const { questions, minutes } = CONFIG.exam;
  ui.exam = ExamSession.create(selectExam(getLanguage(lang).examSources, questions), { lang, minutes });
  go('exam');
}

const topBar = exam => `<div class="lesson-top">${iconButton('close', t('exam.leave'), { go: exam.lang })}<div class="grow">${progressBar(percent(exam.total - exam.unanswered, exam.total))}</div><span id="clock" role="timer">${clockText(exam.secondsLeft)}</span></div>`;
const moveButtons = exam => iconButton('back', t('exam.previous'), { act: 'examMove', value: -1 }, { disabled: !exam.index });

function questionView(exam) {
  const { index, total, lang, questions, answers } = exam;
  const question = questions[index];
  const options = question.options.map((option, i) => `<button class="option"${dataset({ act: 'examChoose', value: i })} aria-pressed="${answers[index] === i}">${escape(option)}</button>`).join('');
  return `<div class="lesson exam"><div class="ask ${lang}">${topBar(exam)}<div class="center"><p>${t('exam.question', { index: index + 1, total })}</p><p class="text">${escape(question.text)}</p></div></div>
    ${page(`<div class="options">${options}</div>`, lang)}</div>${dock(moveButtons(exam) + button(t(answers[index] === null ? 'exam.skip' : index === total - 1 ? 'exam.review' : 'common.next'), { act: 'examMove', value: 1 }, { style: 'lang' }), { lang })}`;
}

function reviewView(exam) {
  const { lang, answers, unanswered } = exam;
  return `<div class="lesson exam"><div class="ask ${lang}">${topBar(exam)}<div class="center"><p class="text">${unanswered ? t('exam.unanswered', { count: unanswered }) : t('exam.allAnswered')}</p></div></div>
    ${page(`<p>${t('exam.reviewHint')}</p><div class="numbers">${answers.map((answer, i) => `<button class="${answer === null ? '' : 'filled'}"${dataset({ act: 'examGoTo', value: i })}>${i + 1}</button>`).join('')}</div>`, lang)}</div>
    ${dock(moveButtons(exam) + button(t('exam.submit'), { act: 'examSubmit' }, { style: 'lang' }), { lang })}`;
}

function resultView(exam) {
  const { lang, correct, total, questions, answers } = exam;
  const sources = new Map(getLanguage(lang).examSources.map(source => [source.id, source]));
  const missed = questions.map((_, i) => i).filter(i => !exam.isCorrect(i));
  const answerText = i => (answers[i] === null ? t('exam.blank') : questions[i].options[answers[i]]);
  return `${header({ lang, title: t('exam.result'), subtitle: t('exam.time', { time: clockText(exam.secondsUsed) }), back: lang })}
    <div class="ask ${lang} result"><div class="center"><div class="huge display">${correct}/${total}</div>${progressBar(percent(correct, total))}</div></div>
    ${page(`<h2>${t('exam.bySection')}</h2><p class="dim">${t('exam.bySectionHint')}</p>
      <div>${exam.bySource().map(entry => { const source = sources.get(entry.source); return row({ data: { go: source.page }, title: source.name, detail: t('common.accuracy', { value: percent(entry.correct, entry.total) }), side: `${entry.correct}/${entry.total}` }); }).join('')}</div>
      ${button(t('exam.another'), { act: 'startExam', value: lang }, { style: 'lang' })}
      ${missed.length ? `<h2>${t('exam.missed', { count: missed.length })}</h2>${missed.map(i => `<div class="note"><p><b>${i + 1}.</b> ${escape(questions[i].text)}</p><p>${rich(questions[i].explanation)}</p><p class="dim">${t('exam.yourAnswer', { answer: escape(answerText(i)) })}</p></div>`).join('')}` : ''}
      ${button(t('common.goBack'), { go: lang }, { style: 'outline' })}`, lang)}`;
}

const submit = () => { ui.exam.submit(); refresh(); scrollTo(0, 0); };

export const examScreen = {
  hidesNavigation: () => Boolean(ui.exam) && !ui.exam.finished,
  render() {
    const { exam } = ui;
    if (!exam) return homeScreen.render();
    if (!exam.finished && !exam.secondsLeft) exam.submit();
    return exam.finished ? resultView(exam) : exam.isReview ? reviewView(exam) : questionView(exam);
  },
  mount() {
    clearInterval(timer);
    const { exam } = ui;
    if (!exam || exam.finished) return;
    const tick = () => {
      const clock = document.getElementById('clock');
      if (!clock) return clearInterval(timer);
      clock.textContent = clockText(exam.secondsLeft);
      clock.classList.toggle('urgent', exam.secondsLeft <= CONFIG.exam.warnSeconds);
      if (!exam.secondsLeft) submit();
    };
    tick();
    timer = setInterval(tick, TICK);
  },
  actions: {
    startExam: ({ value }) => { startExam(value); scrollTo(0, 0); },
    resumeExam: () => go('exam'),
    examChoose({ value }) { ui.exam.choose(Number(value)); refresh(); },
    examMove({ value }) { ui.exam.goTo(ui.exam.index + Number(value)); refresh(); scrollTo(0, 0); },
    examGoTo({ value }) { ui.exam.goTo(Number(value)); refresh(); scrollTo(0, 0); },
    examSubmit: submit,
  },
};

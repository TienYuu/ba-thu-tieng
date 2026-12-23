import { t } from '../core/i18n.js';
import { dailyPlan } from '../core/plan.js';
import { CardSession, QuizSession, WritingSession } from '../core/sessions.js';
import { ALL_LANGUAGES } from '../core/store.js';
import { go } from './navigation.js';
import { toast } from './toast.js';
import { ui } from './ui-state.js';

/** Mở một bài học. Mọi màn hình đều đi qua đây. */
export function startQuiz(ids, options) {
  if (!ids.length) return toast(t('quiz.empty'));
  ui.quiz = QuizSession.create(ids, options);
  go('run');
}
export function startCards(ids, options) {
  if (!ids.length) return toast(t('cards.empty'));
  ui.cards = CardSession.create(ids, options);
  go('cards');
}
export function startWriting(ids, options) {
  if (!ids.length) return toast(t('writing.empty'));
  document.getElementById('dialog').close();
  ui.writing = WritingSession.create(ids, options);
  go('write');
}

const starters = { quiz: startQuiz, cards: startCards, write: startWriting };
export function startPlanStep(key) {
  const step = dailyPlan().steps.find(entry => entry.key === key);
  if (!step) return;
  const { type, ids, key: message, ...options } = step.start();
  if (type === 'message') return toast(t(message));
  starters[type](ids, { lang: ALL_LANGUAGES, ...options, back: 'home', step: key });
}

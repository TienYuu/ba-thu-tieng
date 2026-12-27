import { CONFIG } from '../config.js';
import { getItem } from '../core/catalog.js';
import { t } from '../core/i18n.js';
import { canListen } from '../core/listen.js';
import { dailyPlan } from '../core/plan.js';
import { isSeen } from '../core/progress.js';
import { CardSession, QuizSession, WritingSession } from '../core/sessions.js';
import { ALL_LANGUAGES } from '../core/store.js';
import { shuffle } from '../core/util.js';
import { speechFor } from '../languages/speaking.js';
import { go } from './navigation.js';
import { toast } from './toast.js';
import { ui } from './ui-state.js';

/** Mở một bài học. Mọi màn hình đều đi qua đây. */
export function startQuiz(ids, options) {
  document.getElementById('dialog').close();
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

/** Luyện nói với câu ví dụ của các từ: câu của từ đã học lên trước, trong đó câu chưa nói lần nào lên đầu. */
export function startSpeaking(wordIds, { lang, back }) {
  if (!canListen()) return toast(t('speaking.problems.unsupported'));
  const ids = shuffle(speechFor(wordIds));
  const rank = id => (isSeen(getItem(id).baseId) ? 0 : 2) + Number(isSeen(id));
  startQuiz(ids.sort((a, b) => rank(a) - rank(b)).slice(0, CONFIG.speaking.batch), { lang, back, mode: 'speak' });
}

const starters = { quiz: startQuiz, cards: startCards, write: startWriting };
export function startPlanStep(key) {
  const step = dailyPlan().steps.find(entry => entry.key === key);
  if (!step) return;
  const { type, ids, key: message, ...options } = step.start();
  if (type === 'message') return toast(t(message));
  starters[type](ids, { lang: ALL_LANGUAGES, ...options, back: 'home', step: key });
}

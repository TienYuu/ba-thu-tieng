import { CONFIG } from '../config.js';
import { getItem } from './catalog.js';
import { saveState, store } from './store.js';
import { percent, today } from './util.js';

const { intervals, masteredBox } = CONFIG.srs;
const card = id => store.state.cards[id];

export const isSeen = id => Boolean(card(id));
export const countSeen = ids => ids.filter(isSeen).length;
export const unseen = ids => ids.filter(id => !isSeen(id));
export const totalSeen = () => Object.keys(store.state.cards).length;

/** 'new' | 'learning' | 'mastered' */
export const stage = id => (!card(id) ? 'new' : card(id).box >= masteredBox ? 'mastered' : 'learning');
export const countMastered = ids => ids.filter(id => stage(id) === 'mastered').length;
export const isDue = id => isSeen(id) && card(id).due <= today();
/** Chỉ duyệt các mục đã học, ít hơn nhiều so với cả danh mục. */
export function dueItems({ lang } = {}) {
  const now = today();
  return Object.entries(store.state.cards).filter(([id, entry]) => entry.due <= now && getItem(id).isReviewable !== false && (!lang || getItem(id).lang === lang)).map(([id]) => id);
}
export const isWeak = id => isSeen(id) && card(id).correct / card(id).seen < CONFIG.quiz.weakBelow;
export const score = id => card(id);
/** Các mục hay sai, mục sai nhiều nhất đứng đầu. */
export const weakItems = ({ lang } = {}) => Object.keys(store.state.cards)
  .filter(id => isWeak(id) && getItem(id).isReviewable !== false && (!lang || getItem(id).lang === lang))
  .sort((a, b) => card(a).correct / card(a).seen - card(b).correct / card(b).seen || card(b).seen - card(a).seen);

/** Phần trăm trả lời đúng của một nhóm mục, null khi chưa trả lời câu nào. */
export function accuracy(ids) {
  const cards = ids.map(card).filter(Boolean);
  if (!cards.length) return null;
  const sum = key => cards.reduce((total, entry) => total + entry[key], 0);
  return percent(sum('correct'), sum('seen'));
}

/** Ghi một câu trả lời. Chỉ lần trả lời đầu tiên trong phiên mới được lên hộp. */
export function recordAnswer(id, correct, firstTry) {
  const now = today();
  const { cards, log } = store.state;
  const entry = cards[id];
  if (!entry) {
    cards[id] = { box: 1, due: now + intervals[1], seen: 1, correct: Number(correct) };
  } else {
    entry.seen += 1;
    entry.correct += Number(correct);
    if (!correct) {
      entry.box = 1;
      entry.due = now + intervals[1];
    } else if (firstTry && entry.due <= now) {
      entry.box = Math.min(intervals.length - 1, entry.box + 1);
      entry.due = now + intervals[entry.box];
    }
  }
  const day = (log[now] ??= { answered: 0, correct: 0 });
  day.answered += 1;
  day.correct += Number(correct);
  saveState();
}

export function recordTest(result) {
  store.state.tests.push(result);
  saveState();
}

export function streak() {
  const { log } = store.state;
  let days = 0;
  for (let day = log[today()] ? today() : today() - 1; log[day]; day--) days += 1;
  return days;
}

export const lastDays = count => Array.from({ length: count }, (_, i) => {
  const day = today() - count + 1 + i;
  return { day, answered: store.state.log[day]?.answered ?? 0 };
});

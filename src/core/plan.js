import { CONFIG } from '../config.js';
import { allLanguages, findItems, getItem, getLanguage } from './catalog.js';
import { t } from './i18n.js';
import { canListen } from './listen.js';
import { dueItems, isDue, isSeen, unseen } from './progress.js';
import { saveState, store } from './store.js';
import { sample, today } from './util.js';

/** Các phần có thể tắt ngoài ngôn ngữ. */
export const SKILL_PARTS = ['write', 'listen', 'speak'];

export const level = () => CONFIG.plan.levels.find(entry => entry.id === store.state.settings.level);
/** Ngôn ngữ có meta.isOptional chỉ vào kế hoạch khi người học tự bật, các phần khác bật sẵn. */
const isOptional = part => Boolean(getLanguage(part)?.meta.isOptional);
export const isEnabled = part => (isOptional(part) ? store.state.settings.added.includes(part) : !store.state.settings.disabled.includes(part));
export const enabledLanguages = () => allLanguages().filter(language => isEnabled(language.meta.id));
const isStepDone = key => store.state.day.date === today() && store.state.day.done.includes(key);

export function completeStep(key) {
  if (store.state.day.date !== today()) store.state.day = { date: today(), done: [] };
  if (!isStepDone(key)) store.state.day.done.push(key);
  saveState();
}
export function restartDay() {
  store.state.day = { date: today(), done: [] };
  saveState();
}
export function setLevel(id) {
  store.state.settings.level = id;
  saveState();
}
/** Mức bắt đầu người học đã chọn cho một ngôn ngữ, undefined nếu chưa chọn. */
export const startLevel = lang => store.state.settings.startLevels[lang];
export function setStartLevel(lang, id) {
  store.state.settings.startLevels[lang] = id;
  saveState();
}
export function togglePart(part) {
  const { settings } = store.state;
  const key = isOptional(part) ? 'added' : 'disabled';
  settings[key] = settings[key].includes(part) ? settings[key].filter(entry => entry !== part) : [...settings[key], part];
  saveState();
}

/** Chữ sẽ tập viết: ưu tiên chữ đã học mặt, chia đều cho các ngôn ngữ có phần viết. */
function writingItems(count) {
  const sources = enabledLanguages().filter(language => language.writingOrder);
  const share = Math.ceil(count / sources.length);
  return sources.flatMap(language => {
    const waiting = unseen(language.writingOrder);
    const known = waiting.filter(id => isSeen(getItem(id).baseId));
    return [...known, ...waiting.filter(id => !known.includes(id))].slice(0, share);
  });
}

/** Câu để nói: câu đến hạn trước, rồi tới câu của các từ đã học mà chưa nói lần nào. */
function speakingItems(count) {
  const all = findItems({ skill: 'speak' }).filter(id => isEnabled(getItem(id).lang));
  const fresh = unseen(all).filter(id => isSeen(getItem(id).baseId));
  return [...sample(all.filter(isDue), count), ...sample(fresh, count)].slice(0, count);
}

const heardItems = () => findItems({ listenable: true }).filter(id => isSeen(id) && isEnabled(getItem(id).lang));

/**
 * Kế hoạch hôm nay: { paused, dueCount, steps: [{ key, name, detail, done, start() }] }.
 * start() trả về bài cần mở: { type: 'quiz' | 'cards' | 'write', ids, ... }, hoặc { type: 'message', key }.
 */
export function dailyPlan() {
  const goal = level();
  const dueCount = dueItems().length;
  const paused = dueCount > goal.review * CONFIG.plan.pauseFactor;
  const steps = [];
  const add = (key, name, available, detail, start) => {
    const done = isStepDone(key);
    if (available || done) steps.push({ key, name, detail: done ? t('plan.done') : detail, done, start });
  };

  add('review', t('plan.review'), dueCount, t('plan.reviewDetail', { count: Math.min(dueCount, goal.review) }),
    () => ({ type: 'quiz', ids: sample(dueItems(), goal.review) }));

  for (const language of enabledLanguages()) {
    for (const step of language.planSteps(goal.newItems)) {
      add(step.key, step.name, !paused && step.ids.length, step.detail, () => ({ type: 'cards', lang: language.meta.id, ids: step.ids, extra: step.extra }));
    }
  }
  if (isEnabled('write')) {
    const ids = writingItems(goal.write);
    add('write', t('plan.write'), !paused && ids.length, t('plan.writeDetail', { count: ids.length }), () => ({ type: 'write', ids }));
  }
  if (isEnabled('listen')) {
    add('listen', t('plan.listen'), true, t('plan.listenDetail', { count: goal.listen }), () => {
      const ids = heardItems();
      return ids.length < CONFIG.plan.minHeard ? { type: 'message', key: 'plan.listenTooEarly' } : { type: 'quiz', ids: sample(ids, goal.listen), mode: 'listen' };
    });
  }
  if (isEnabled('speak') && canListen()) {
    const ids = speakingItems(goal.speak);
    add('speak', t('plan.speak'), ids.length, t('plan.speakDetail', { count: ids.length }), () => ({ type: 'quiz', ids, mode: 'speak' }));
  }
  return { paused, dueCount, steps };
}

export const nextStep = () => dailyPlan().steps.find(step => !step.done);

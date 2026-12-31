import { CONFIG } from '../config.js';

/**
 * Chuyển qua lại giữa trạng thái trong app và dạng rút gọn ghi trong bộ nhớ hoặc file sao lưu.
 * Dạng rút gọn giữ nguyên từ bản đầu tiên, nhờ vậy tiến độ và bản sao lưu cũ vẫn dùng được.
 */
const levelIds = CONFIG.plan.levels.map(level => level.id);
const maxBox = CONFIG.srs.intervals.length - 1;

export const emptyState = today => ({
  cards: {}, log: {}, tests: [],
  settings: { level: CONFIG.plan.defaultLevel, disabled: [], added: [], startLevels: {} },
  day: { date: 0, done: [] },
  backup: { last: 0, snoozedUntil: 0 },
  startedOn: today,
});

export const serialize = state => ({
  c: Object.fromEntries(Object.entries(state.cards).map(([id, card]) => [id, [card.box, card.due, card.seen, card.correct]])),
  log: Object.fromEntries(Object.entries(state.log).map(([day, entry]) => [day, [entry.answered, entry.correct]])),
  tests: state.tests.map(test => ({ l: test.lang, d: test.at, n: test.total, ok: test.correct })),
  // sl chỉ có khi người học đã chọn mức bắt đầu, on chỉ có khi đã bật thêm ngôn ngữ, để bản sao lưu của các bản trước ghi lại không đổi.
  set: { lv: levelIds.indexOf(state.settings.level), off: state.settings.disabled, ...(Object.keys(state.settings.startLevels).length && { sl: state.settings.startLevels }), ...(state.settings.added.length && { on: state.settings.added }) },
  day: { d: state.day.date, done: state.day.done },
  bk: state.backup.last, bkz: state.backup.snoozedUntil, t0: state.startedOn,
});

const isNumbers = (value, length) => Array.isArray(value) && value.length === length && value.every(Number.isFinite);
const strings = value => (Array.isArray(value) ? value.filter(x => typeof x === 'string' && x.length < 40) : []);
const number = value => (Number.isFinite(value) ? value : 0);

/** Chỉ nhận dữ liệu đúng dạng và mục có thật, vì file sao lưu có thể bị sửa hoặc hỏng. */
export function deserialize(raw, { today, isItem, isLanguage }) {
  const state = emptyState(today);
  for (const [id, value] of Object.entries(raw?.c ?? {})) {
    if (!isItem(id) || !isNumbers(value, 4)) continue;
    const [box, due, seen, correct] = value;
    state.cards[id] = { box: Math.min(maxBox, Math.max(1, Math.trunc(box))), due, seen, correct };
  }
  for (const [day, value] of Object.entries(raw?.log ?? {})) {
    if (/^\d+$/.test(day) && isNumbers(value, 2)) state.log[day] = { answered: value[0], correct: value[1] };
  }
  for (const test of Array.isArray(raw?.tests) ? raw.tests : []) {
    if (isLanguage(test?.l) && isNumbers([test.d, test.n, test.ok], 3)) state.tests.push({ lang: test.l, at: test.d, total: test.n, correct: test.ok });
  }
  state.settings.level = levelIds[raw?.set?.lv] ?? CONFIG.plan.defaultLevel;
  state.settings.disabled = strings(raw?.set?.off);
  state.settings.added = strings(raw?.set?.on);
  state.settings.startLevels = Object.fromEntries(Object.entries(raw?.set?.sl ?? {}).filter(([lang, id]) => isLanguage(lang) && strings([id]).length));
  state.day = { date: number(raw?.day?.d), done: strings(raw?.day?.done) };
  state.backup = { last: number(raw?.bk), snoozedUntil: number(raw?.bkz) };
  state.startedOn = number(raw?.t0) || Math.min(today, ...Object.keys(state.log).map(Number));
  return state;
}

import { CONFIG } from '../config.js';
import { allLanguages, hasItem } from './catalog.js';
import { deserialize, emptyState, serialize } from './schema.js';
import { today } from './util.js';

export const ALL_LANGUAGES = 'all';

/** Trạng thái duy nhất của người học. Chỉ các module trong core/ được sửa trực tiếp. */
export const store = { state: emptyState(today()), onSaveError: () => {} };

const checks = () => ({
  today: today(),
  isItem: hasItem,
  isLanguage: id => id === ALL_LANGUAGES || allLanguages().some(language => language.meta.id === id),
});

export function loadState() {
  try {
    const saved = localStorage.getItem(CONFIG.storageKey);
    if (saved) store.state = deserialize(JSON.parse(saved), checks());
  } catch { /* bộ nhớ bị chặn hoặc hỏng: bắt đầu với trạng thái trống */ }
}

export function saveState() {
  try {
    localStorage.setItem(CONFIG.storageKey, exportState());
  } catch {
    store.onSaveError();
  }
}

export const exportState = () => JSON.stringify(serialize(store.state));

/** Ném lỗi nếu nội dung không phải bản sao lưu, khi đó trạng thái hiện tại không đổi. */
export function importState(text) {
  const raw = JSON.parse(text);
  if (!raw || typeof raw.c !== 'object') throw new Error('Not a backup');
  store.state = deserialize(raw, checks());
  saveState();
  return Object.keys(store.state.cards).length;
}

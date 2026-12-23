import { CONFIG } from '../config.js';
import { loadJson } from './loader.js';

let messages = {};

export async function loadMessages(locale = CONFIG.locale) {
  messages = await loadJson(`${CONFIG.paths.i18n}${locale}.json`);
}

const lookup = key => key.split('.').reduce((node, part) => node?.[part], messages);

/** Lấy chữ giao diện theo khóa, thay {tên} bằng giá trị tương ứng. */
export function t(key, values = {}) {
  const text = lookup(key);
  if (typeof text !== 'string') {
    console.warn(`i18n: ${key}`);
    return key;
  }
  return text.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
}

export const list = key => lookup(key) ?? [];

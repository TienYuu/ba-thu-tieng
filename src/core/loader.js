import { CONFIG } from '../config.js';

const ROOT = new URL('../../', import.meta.url);
export const urlOf = path => new URL(path, ROOT).href;

async function request(path) {
  const response = await fetch(urlOf(path));
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response;
}
export const loadJson = async path => (await request(path)).json();
export const loadText = async path => (await request(path)).text();

/** Tải nhiều file của một ngôn ngữ cùng lúc: { words: 'words.json' } thành { words: nội dung }. */
export async function loadLanguageData(language, files) {
  const entries = Object.entries(files);
  const contents = await Promise.all(entries.map(([, file]) => loadJson(`${CONFIG.paths.data}${language}/${file}`)));
  return Object.fromEntries(entries.map(([name], i) => [name, contents[i]]));
}

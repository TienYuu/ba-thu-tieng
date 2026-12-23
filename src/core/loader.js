import { CONFIG } from '../config.js';

const ROOT = new URL('../../', import.meta.url);

export async function loadJson(path) {
  const response = await fetch(new URL(path, ROOT));
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

/** Tải nhiều file của một ngôn ngữ cùng lúc: { words: 'words.json' } thành { words: nội dung }. */
export async function loadLanguageData(language, files) {
  const entries = Object.entries(files);
  const contents = await Promise.all(entries.map(([, file]) => loadJson(`${CONFIG.paths.data}${language}/${file}`)));
  return Object.fromEntries(entries.map(([name], i) => [name, contents[i]]));
}

// Cho các module chạy trong Node: đọc file thay cho fetch, bộ nhớ tạm thay cho localStorage.
import { readFile } from 'node:fs/promises';

globalThis.fetch = async url => ({ ok: true, json: async () => JSON.parse(await readFile(new URL(url), 'utf8')) });
const memory = new Map();
globalThis.localStorage = { getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value) };

const { registerLanguage } = await import('../src/core/catalog.js');
const { loadMessages } = await import('../src/core/i18n.js');
const { LANGUAGE_FACTORIES } = await import('../src/languages/index.js');
await loadMessages();
for (const create of LANGUAGE_FACTORIES) registerLanguage(await create());

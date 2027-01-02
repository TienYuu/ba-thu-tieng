/**
 * Danh mục mọi mục học. Mỗi ngôn ngữ tự đăng ký các mục của mình, phần còn lại của app chỉ biết tới:
 *   { id, lang, group, skill: 'choice' | 'draw' | 'type' | 'build' | 'read' | 'hear' | 'speak', kind, data, baseId?, level?, listenable?, isReviewable? }
 * id được ghi vào tiến độ của người học, nên không được đổi.
 */
const languages = new Map();
const items = new Map();

const cache = new Map();

export function registerLanguage(language) {
  cache.clear();
  languages.set(language.meta.id, language);
  for (const item of language.items) {
    if (items.has(item.id)) throw new Error(`Duplicate item: ${item.id}`);
    items.set(item.id, { ...item, lang: language.meta.id });
  }
}

export const getLanguage = id => languages.get(id);
export const allLanguages = () => [...languages.values()];
export const getItem = id => items.get(id);
export const hasItem = id => items.has(id);

const asList = value => (value === undefined || Array.isArray(value) ? value : [value]);

/** Lọc mục học, trả về danh sách id. Bỏ trống điều kiện nào thì không lọc theo điều kiện đó. */
export function findItems(filter = {}) {
  const key = JSON.stringify(filter);
  if (!cache.has(key)) cache.set(key, Object.freeze(selectItems(filter)));
  return cache.get(key);
}

function selectItems({ lang, group, skill, level, listenable }) {
  const groups = asList(group);
  const skills = asList(skill);
  return [...items.values()]
    .filter(item => (!lang || item.lang === lang)
      && (!groups || groups.includes(item.group))
      && (!skills || skills.includes(item.skill))
      && (!level || item.level === level)
      && (listenable === undefined || Boolean(item.listenable) === listenable))
    .map(item => item.id);
}

export function createQuestion(id, options = {}) {
  const item = getItem(id);
  return getLanguage(item.lang).question(item, options);
}

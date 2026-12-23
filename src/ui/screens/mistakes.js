import { CONFIG } from '../../config.js';
import { allLanguages, getItem, getLanguage } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { accuracy, score, weakItems } from '../../core/progress.js';
import { describe, sectionOf } from '../../languages/describe.js';
import { button, header, page, row } from '../components.js';
import { startQuiz } from '../launch.js';
import { escape } from '../markup.js';

/** Các phần của một ngôn ngữ có mục hay sai, phần nhiều mục nhất đứng đầu: [[tên, ids]]. */
function sections(lang) {
  const { meta } = getLanguage(lang);
  const groups = new Map();
  for (const id of weakItems({ lang })) {
    const name = sectionOf(getItem(id), meta);
    groups.set(name, [...(groups.get(name) ?? []), id]);
  }
  return [...groups].sort(([, a], [, b]) => b.length - a.length);
}

const itemRow = id => {
  const { title, detail } = describe(getItem(id));
  const { correct, seen } = score(id);
  return row({ data: { act: 'showItem', value: id }, title, detail, side: t('mistakes.score', { correct, seen }) });
};

function languagePart({ meta }) {
  const parts = sections(meta.id);
  if (!parts.length) return '';
  const count = Math.min(CONFIG.mistakes.batch, weakItems({ lang: meta.id }).length);
  return `<div class="stack ${meta.id}"><h2>${escape(meta.name)}</h2>${button(t('mistakes.practice', { count }), { act: 'practiceMistakes', lang: meta.id }, { style: 'lang' })}
    ${parts.map(([name, ids], i) => `<details><summary>${escape(name)} <span class="dim">${t('mistakes.section', { count: ids.length, value: accuracy(ids) })}</span></summary>
      <div class="list">${ids.map(itemRow).join('')}</div>${button(t('mistakes.practicePart', { count: Math.min(CONFIG.mistakes.batch, ids.length) }), { act: 'practiceMistakes', lang: meta.id, value: i }, { style: 'outline' })}</details>`).join('')}</div>`;
}

export const mistakesScreen = {
  render() {
    const body = allLanguages().map(languagePart).join('');
    return header({ title: t('mistakes.title'), subtitle: t('mistakes.subtitle', { count: weakItems().length }), back: 'home' })
      + page(body ? `<p>${t('mistakes.about', { value: CONFIG.quiz.weakBelow * 100 })}</p>${body}` : `<p>${t('mistakes.empty')}</p>`);
  },
  actions: {
    practiceMistakes({ lang, value }) {
      const ids = value === undefined ? weakItems({ lang }) : sections(lang)[Number(value)][1];
      startQuiz(ids.slice(0, CONFIG.mistakes.batch), { lang, back: 'mistakes' });
    },
  },
};

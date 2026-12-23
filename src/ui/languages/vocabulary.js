import { CONFIG } from '../../config.js';
import { t } from '../../core/i18n.js';
import { stage, unseen } from '../../core/progress.js';
import { sample, searchable } from '../../core/util.js';
import { button, link, listenButton, row, sayData, tabs } from '../components.js';
import { escape, rich } from '../markup.js';
import { startCards, startQuiz } from '../launch.js';
import { tab } from '../ui-state.js';

/** Trang danh sách từ hoặc cụm từ, dùng chung cho mọi ngôn ngữ. id là tên bộ từ trong language.vocabularies. */
export function vocabularyPage(language, id) {
  const { topics, words } = language.vocabularies[id];
  const { id: lang } = language.meta;
  const key = `${lang}.${id}`;
  const scope = `${lang}.vocabulary.${id}`;
  const text = name => t(`${scope}.${name}`);
  const current = () => words.filter(word => tab(key, '') === '' || word.topic === Number(tab(key)));
  const stageName = { new: '', learning: t('common.learning'), mastered: t('common.mastered') };

  const rows = list => list.map(word => row({
    data: { act: 'showItem', value: word.id }, title: word.text, extra: word.pinyin, large: Boolean(word.pinyin), detail: word.meaning, side: stageName[stage(word.id)],
  })).join('') || `<p>${t('common.notFound')}</p>`;

  const haystack = word => searchable([' ', word.text, word.pinyin, word.pinyin?.replace(/[ ']/g, ''), word.meaning].filter(Boolean).join(' '));
  const matches = query => words.filter(word => word.text.includes(query) || haystack(word).includes(` ${searchable(query)}`));

  return {
    render() {
      const waiting = unseen(current().map(word => word.id)).length;
      const count = Math.min(CONFIG.batch.vocabulary, waiting);
      return `${tabs(key, [{ value: '', label: t('common.all') }, ...topics.map((name, value) => ({ value: String(value), label: name }))], tab(key, ''))}
        ${button(count ? t(`${scope}.learn`, { count }) : t('common.allLearned'), { act: `${key}.learn` }, { style: 'lang', disabled: !count })}${button(t('common.quizPart'), { act: `${key}.quiz` }, { style: 'outline' })}
        <input id="${key}.search" type="search" aria-label="${text('search')}" placeholder="${text('placeholder')}"><div id="${key}.rows">${rows(current())}</div>`;
    },
    actions: {
      [`${key}.learn`]: () => startCards(unseen(current().map(word => word.id)).slice(0, CONFIG.batch.vocabulary), { lang, back: lang }),
      [`${key}.quiz`]: () => startQuiz(sample(current().map(word => word.id), CONFIG.batch.vocabularyQuiz), { lang, back: lang, isTest: true }),
    },
    inputs: {
      [`${key}.search`]: value => { document.getElementById(`${key}.rows`).innerHTML = rows(value.trim() ? matches(value.trim()) : current()); },
    },
  };
}

/** Câu ví dụ kèm phiên âm, bản dịch và nút nghe. */
export const exampleHtml = (word, lang) => `<span class="${word.pinyin ? 'large' : ''}" lang="${lang}">${rich(word.example.marked)}</span><br>${word.examplePinyin ? `${escape(word.examplePinyin)}<br>` : ''}<span class="dim">${escape(word.translation)}</span><br>${link(t('common.listenSentence'), sayData(word.example.plain, lang))}`;

export const wordCard = (word, lang) => `<div class="card ${lang}"><p class="display title">${escape(word.text)}</p><p class="strong">${escape(word.meaning)}</p>${word.gender ? `<p>${escape(word.gender)}</p>` : ''}${listenButton(word.text, lang)}</div>`;

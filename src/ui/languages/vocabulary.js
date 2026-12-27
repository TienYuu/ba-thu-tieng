import { CONFIG } from '../../config.js';
import { getItem, hasItem } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { isSeen, stage, unseen } from '../../core/progress.js';
import { sample, searchable, shuffle } from '../../core/util.js';
import { sentenceIdOf } from '../../languages/sentences.js';
import { button, chipRow, link, listenButton, row, sayData, searchField } from '../components.js';
import { escape, rich } from '../markup.js';
import { startCards, startQuiz, startSpeaking } from '../launch.js';
import { tab } from '../ui-state.js';

/** Trang danh sách từ hoặc cụm từ, dùng chung cho mọi ngôn ngữ. id là tên bộ từ trong language.vocabularies. */
export function vocabularyPage(language, id) {
  const { topics, words } = language.vocabularies[id];
  const { id: lang } = language.meta;
  const key = `${lang}.${id}`;
  const scope = `${lang}.vocabulary.${id}`;
  const text = name => t(`${scope}.${name}`);
  const current = () => words.filter(word => tab(key, '') === '' || word.topic === Number(tab(key)));
  const sentenceIds = () => current().map(word => sentenceIdOf(word.id)).filter(hasItem);
  const stageName = { new: '', learning: t('common.learning'), mastered: t('common.mastered') };

  const rows = list => list.map(word => row({
    data: { act: 'showItem', value: word.id }, title: word.text, extra: word.pinyin, large: Boolean(word.pinyin), detail: word.meaning, side: stageName[stage(word.id)],
  })).join('') || `<p>${t('common.notFound')}</p>`;

  /** Chữ để tìm của từng từ, chỉ tạo một lần khi người học bắt đầu tìm. */
  let haystacks = null;
  function matches(query) {
    haystacks ??= words.map(word => searchable([' ', word.text, word.pinyin, word.pinyin?.replace(/[ ']/g, ''), word.meaning].filter(Boolean).join(' ')));
    const needle = ` ${searchable(query)}`;
    return words.filter((word, i) => word.text.includes(query) || haystacks[i].includes(needle));
  }

  return {
    render() {
      const waiting = unseen(current().map(word => word.id)).length;
      const count = Math.min(CONFIG.batch.vocabulary, waiting);
      return `${chipRow(key, [{ value: '', label: t('common.all') }, ...topics.map((name, value) => ({ value: String(value), label: name }))], tab(key, ''))}
        ${button(count ? t(`${scope}.learn`, { count }) : t('common.allLearned'), { act: `${key}.learn` }, { style: 'lang', disabled: !count })}${button(t('common.quizPart'), { act: `${key}.quiz` }, { style: 'outline' })}${sentenceIds().length ? button(t('vocabulary.build'), { act: `${key}.build` }, { style: 'outline' }) : ''}${button(t('speaking.practice'), { act: `${key}.speak` }, { style: 'outline', symbol: 'mic' })}
        ${searchField(`${key}.search`, text('search'), text('placeholder'))}<div class="list" id="${key}.rows">${rows(current())}</div>`;
    },
    actions: {
      [`${key}.learn`]: () => startCards(unseen(current().map(word => word.id)).slice(0, CONFIG.batch.vocabulary), { lang, back: lang }),
      /** Ưu tiên câu của các từ đã học, chưa đủ thì lấy thêm. */
      [`${key}.build`]: () => {
        const ids = shuffle(sentenceIds());
        const known = ids.filter(id => isSeen(getItem(id).baseId));
        startQuiz([...known, ...ids.filter(id => !known.includes(id))].slice(0, CONFIG.batch.sentences), { lang, back: lang, mode: 'build' });
      },
      [`${key}.speak`]: () => startSpeaking(current().map(word => word.id), { lang, back: lang }),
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

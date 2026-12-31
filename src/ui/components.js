import { getLanguage } from '../core/catalog.js';
import { t } from '../core/i18n.js';
import { accuracy, stage } from '../core/progress.js';
import { icon } from './icons.js';
import { dataset, escape } from './markup.js';

/** Các mảnh giao diện dùng chung. Hàm nào cũng nhận dữ liệu và trả về HTML. */
export const button = (label, data = {}, { style = 'solid', disabled = false, id = '', symbol } = {}) => `<button class="btn ${style}"${id && ` id="${id}"`}${dataset(data)}${disabled ? ' disabled' : ''}>${symbol ? icon(symbol) : ''}<span>${escape(label)}</span></button>`;
export const iconButton = (symbol, label, data, { disabled = false, className = '' } = {}) => `<button class="icon-btn ${className}" aria-label="${escape(label)}" title="${escape(label)}"${dataset(data)}${disabled ? ' disabled' : ''}>${icon(symbol)}</button>`;
export const link = (label, data) => `<button class="link"${dataset(data)}>${escape(label)}</button>`;

/** options: [{ value, label }]. Bấm vào sẽ gọi hành động data.act với data-value. */
const choices = (kind, options, selected, data, { className = '', lang } = {}) => `<div class="${kind} ${className}">${options.map(({ value, label }) => {
  const pressed = Array.isArray(selected) ? selected.includes(value) : value === selected;
  return `<button aria-pressed="${pressed}"${lang ? ` lang="${lang}"` : ''}${dataset({ ...data, value: value ?? '' })}>${escape(label)}</button>`;
}).join('')}</div>`;
export const chips = (...args) => choices('chips', ...args);
/** Một hàng cuộn ngang, dùng khi có nhiều lựa chọn. */
export const chipRow = (key, options, selected) => choices('chips scroller', options, selected, { act: 'tab', key });
/** Các phần chính của một ngôn ngữ, nằm liền dưới thanh tiêu đề. */
export const sectionTabs = (key, options, selected) => choices('tabs scroller', options, selected, { act: 'tab', key });
export const segments = (options, selected, data) => choices('segments', options, selected, data);
export const progressBar = value => `<div class="bar"><i style="transform:scaleX(${value / 100})"></i></div>`;

/** Chữ Hán của Nhật có hình hơi khác chữ Trung, nên phải ghi rõ ngôn ngữ để máy chọn đúng font. */
export const fontOf = lang => (lang === 'ja' ? ' lang="ja"' : '');

/** Thanh tiêu đề dính trên cùng, gọn để dành chỗ cho nội dung. */
export const header = ({ lang = 'neutral', title, subtitle, back, tabs = '' }) => `<header class="top ${lang}"${fontOf(lang)}><div class="top-row">${iconButton('back', t('common.back'), { go: back })}
  <div><h1>${escape(title)}</h1>${subtitle ? `<p>${escape(subtitle)}</p>` : ''}</div></div>${tabs}</header>`;
export const page = (body, lang = '') => `<div class="pad stack ${lang}"${fontOf(lang)}>${body}</div>`;

/** Bảng dính dưới cùng, trong tầm ngón cái: lời nhận xét và các nút chính. */
export const dock = (actions, { feedback = '', tone = '', lang = '' } = {}) => `<footer class="dock ${lang} ${tone}" id="dock"><div class="dock-inner"><div id="feedback" role="status">${feedback}</div><div class="row" id="actions">${actions}</div></div></footer>`;

/** Nút đọc thành tiếng. lang là mã ngôn ngữ trong danh mục, ví dụ "zh". */
export const sayData = (text, lang, slow) => ({ say: text, speech: getLanguage(lang).meta.speech, slow });
export const listenButton = (text, lang, label = t('common.listen')) => button(label, sayData(text, lang), { style: 'on-color', symbol: 'speaker' });
export const listenIcon = (text, lang, className = '') => iconButton('speaker', t('common.listen'), sayData(text, lang), { className });

export const cell = ({ id, data, main, sub, lang, className = '', label }) => `<button class="cell ${stage(id)}"${label ? ` aria-label="${escape(label)}"` : ''}${dataset(data)}><b class="${className}"${lang ? ` lang="${lang}"` : ''}>${escape(main)}</b>${sub}</button>`;
export const row = ({ data, title, extra = '', detail, side, large }) => `<button class="item"${dataset(data)}><span><b${large ? ' class="large"' : ''}>${escape(title)}</b>${extra && ` ${escape(extra)}`}<br><span class="dim">${escape(detail)}</span></span><span>${escape(side)}</span></button>`;
export const accuracyText = ids => {
  const value = accuracy(ids);
  return value === null ? t('common.notTried') : t('common.accuracy', { value });
};
export const searchField = (id, label, placeholder) => `<div class="search">${icon('search')}<input id="${id}" type="search" aria-label="${escape(label)}" placeholder="${escape(placeholder)}"></div>`;

/** rows: [[tiêu đề, HTML]], bỏ qua dòng trống. */
export const facts = rows => `<table>${rows.filter(([, html]) => html).map(([name, html]) => `<tr><th>${escape(name)}</th><td>${html}</td></tr>`).join('')}</table>`;
export const bullets = items => `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;

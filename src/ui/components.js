import { getLanguage } from '../core/catalog.js';
import { t } from '../core/i18n.js';
import { accuracy, stage } from '../core/progress.js';
import { dataset, escape } from './markup.js';

/** Các mảnh giao diện dùng chung. Hàm nào cũng nhận dữ liệu và trả về HTML. */
export const button = (label, data = {}, { style = 'solid', disabled = false, id = '' } = {}) => `<button class="btn ${style}"${id && ` id="${id}"`}${dataset(data)}${disabled ? ' disabled' : ''}>${escape(label)}</button>`;
export const link = (label, data) => `<button class="link"${dataset(data)}>${escape(label)}</button>`;

/** options: [{ value, label }]. Bấm vào sẽ gọi hành động data.act với data-value. */
export const chips = (options, selected, data, { className = '', lang } = {}) => `<div class="chips ${className}">${options.map(({ value, label }) => {
  const pressed = Array.isArray(selected) ? selected.includes(value) : value === selected;
  return `<button aria-pressed="${pressed}"${lang ? ` lang="${lang}"` : ''}${dataset({ ...data, value: value ?? '' })}>${escape(label)}</button>`;
}).join('')}</div>`;

export const tabs = (key, options, selected) => chips(options, selected, { act: 'tab', key });
export const progressBar = value => `<div class="bar"><i style="width:${value}%"></i></div>`;

export const header = ({ lang = 'neutral', title, subtitle, back }) => `<header class="head ${lang}">
  <button data-go="${back}">${escape(t('common.back'))}</button><h1>${escape(title)}</h1>${subtitle ? `<p>${escape(subtitle)}</p>` : ''}</header>`;

export const page = (body, lang = '') => `<div class="pad stack ${lang}">${body}</div>`;

/** Nút đọc thành tiếng. lang là mã ngôn ngữ trong danh mục, ví dụ "zh". */
export const sayData = (text, lang, slow) => ({ say: text, speech: getLanguage(lang).meta.speech, slow });
export const listenButton = (text, lang) => button(t('common.listen'), sayData(text, lang), { style: 'on-color' });

export const cell = ({ id, data, main, sub, lang, className = '', label }) => `<button class="cell ${stage(id)}"${label ? ` aria-label="${escape(label)}"` : ''}${dataset(data)}><b class="${className}"${lang ? ` lang="${lang}"` : ''}>${escape(main)}</b>${sub}</button>`;
export const row = ({ data, title, extra = '', detail, side, large }) => `<button class="item"${dataset(data)}><span><b${large ? ' class="large"' : ''}>${escape(title)}</b>${extra && ` ${escape(extra)}`}<br><span class="dim">${escape(detail)}</span></span><span>${escape(side)}</span></button>`;
export const accuracyText = ids => {
  const value = accuracy(ids);
  return value === null ? t('common.notTried') : t('common.accuracy', { value });
};

/** rows: [[tiêu đề, HTML]], bỏ qua dòng trống. */
export const facts = rows => `<table>${rows.filter(([, html]) => html).map(([name, html]) => `<tr><th>${escape(name)}</th><td>${html}</td></tr>`).join('')}</table>`;
export const bullets = items => `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;

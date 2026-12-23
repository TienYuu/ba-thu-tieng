import { getLanguage } from '../core/catalog.js';
import { t } from '../core/i18n.js';
import { button } from './components.js';
import { rich } from './markup.js';
import { padFor } from './languages/index.js';
import { toast } from './toast.js';

/** Khung viết đang mở trên màn hình, dùng cho cả tập viết và quiz. */
let current = null;
let turn = 0;

export const padBox = () => `<div class="paper" id="pad"><p>${t('writing.loading')}</p></div>`;
export const feedbackBox = (html = '') => `<div id="feedback" role="status">${html}</div>`;
export const actionRow = html => `<div class="row" id="actions">${html}</div>`;
export const inkButtons = () => button(t('writing.undo'), { act: 'undo' }, { style: 'outline' }) + button(t('writing.clear'), { act: 'clear' }, { style: 'outline' }) + button(t('writing.judge'), { act: 'judge' }, { style: 'lang' });

/** isPart: chữ đang viết là chữ chứa bộ đang học, nên bộ đó được tô màu. */
export async function mountPad({ lang, character, mode, isPart, onDone }) {
  current = null;
  const mine = ++turn;
  const box = document.getElementById('pad');
  if (!box) return;
  const { create, options } = padFor(lang);
  try {
    const pad = await create(box, { character, mode, isPart, accent: getLanguage(lang).meta.color, label: t('writing.padLabel'), ...options, onDone });
    if (mine === turn) current = pad;
  } catch (error) {
    console.error(error);
    if (mine === turn) box.innerHTML = `<p>${t('writing.noData')}</p>`;
  }
}

/** Hiện kết quả chấm. actions là HTML các nút. */
export function showFeedback({ title, text, explanation, actions }) {
  document.getElementById('feedback').innerHTML = `<h3>${title}</h3>${text ? `<p>${text}</p>` : ''}${explanation ? `<p>${rich(explanation)}</p>` : ''}`;
  document.getElementById('actions').innerHTML = actions;
  document.getElementById('next')?.scrollIntoView({ block: 'nearest' });
}

export const padReveal = () => { current?.reveal(); return Boolean(current); };
export const padActions = {
  replay: () => current?.replay(),
  undo: () => current?.undo(),
  clear: () => current?.clear(),
  judge: () => { if (current && !current.judge()) toast(t('writing.nothingDrawn')); },
};

/** Lời nhận xét sau khi tự viết. */
export function recallMessage(result, isAutomatic) {
  if (!isAutomatic) return t(result.correct ? 'writing.modelShown' : 'writing.shapeWrong');
  if (!result.misses) return t('writing.perfect', result);
  return t('writing.misses', result) + (result.correct ? '' : ` ${t('writing.comesBack')}`);
}

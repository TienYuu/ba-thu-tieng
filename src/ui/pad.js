import { getLanguage } from '../core/catalog.js';
import { t } from '../core/i18n.js';
import { button, iconButton } from './components.js';
import { buzz, guardTaps } from './feedback.js';
import { rich } from './markup.js';
import { padFor } from './languages/index.js';
import { toast } from './toast.js';

/** Khung viết đang mở trên màn hình, dùng cho cả tập viết và quiz. */
let current = null;
let turn = 0;

export const padBox = () => `<div class="paper-wrap"><div class="paper" id="pad"><p>${t('writing.loading')}</p></div><div id="pad-tool"></div></div>`;
export const inkButtons = () => iconButton('undo', t('writing.undo'), { act: 'undo' }) + iconButton('clear', t('writing.clear'), { act: 'clear' }) + button(t('writing.judge'), { act: 'judge' }, { style: 'lang' });

/** Nút xem lại thứ tự nét, nằm ở góc khung viết. Ẩn khi đang tự viết để không lộ đáp án. */
const showReplay = visible => { document.getElementById('pad-tool').innerHTML = visible ? iconButton('play', t('writing.replay'), { act: 'replay' }) : ''; };

/** isPart: chữ đang viết là chữ chứa bộ đang học, nên bộ đó được tô màu. */
export async function mountPad({ lang, character, mode, isPart, onDone }) {
  current = null;
  const mine = ++turn;
  const box = document.getElementById('pad');
  if (!box) return;
  const { create, isAutomatic, options } = padFor(lang);
  const finish = result => {
    buzz(result.correct);
    guardTaps();
    if (mode === 'recall') showReplay(true);
    onDone(result);
  };
  try {
    const pad = await create(box, { character, mode, isPart, accent: getLanguage(lang).meta.color, label: t('writing.padLabel'), ...options, onDone: finish });
    if (mine !== turn) return;
    current = pad;
    showReplay(mode === 'watch' || (mode === 'trace' && !isAutomatic));
  } catch (error) {
    console.error(error);
    if (mine === turn) box.innerHTML = `<p>${t('writing.noData')}</p>`;
  }
}

/** Hiện kết quả chấm trong bảng dưới cùng. actions là HTML các nút, tone là 'right', 'wrong' hoặc bỏ trống. */
export function showFeedback({ title, text, explanation, actions, tone = '' }) {
  const panel = document.getElementById('dock');
  panel.classList.remove('right', 'wrong');
  if (tone) panel.classList.add(tone);
  document.getElementById('feedback').innerHTML = `<h3>${title}</h3>${text ? `<p>${text}</p>` : ''}${explanation ? `<p>${rich(explanation)}</p>` : ''}`;
  document.getElementById('actions').innerHTML = actions;
}

export const padReveal = () => { (current?.reveal ?? current?.replay)?.(); return Boolean(current); };
export const padActions = {
  replay: () => (current?.reveal ?? current?.replay)?.(),
  undo: () => current?.undo(),
  clear: () => current?.clear(),
  judge: () => { if (current && !current.judge()) toast(t('writing.nothingDrawn')); },
};

/** Lời nhận xét sau khi tự viết. */
export function recallMessage(result, isAutomatic) {
  if (!isAutomatic) return t(!result.correct ? 'writing.shapeWrong' : result.inOrder ? 'writing.shapeAndOrder' : 'writing.orderDiffers');
  if (!result.misses) return t('writing.perfect', result);
  return t('writing.misses', result) + (result.correct ? '' : ` ${t('writing.comesBack')}`);
}

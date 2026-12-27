import { getLanguage } from '../core/catalog.js';
import { t } from '../core/i18n.js';
import { cancelListening, finishListening, listen } from '../core/listen.js';
import { dataset, escape } from './markup.js';
import { icon } from './icons.js';
import { toast } from './toast.js';

let isListening = false;

/** Nút micro và dòng chữ bên dưới. Bấm lần nữa để dừng sớm. act là hành động gọi turnOnMic. */
export const micPanel = (act, { label = t('speaking.tap'), className = '' } = {}) => `<div class="mic ${className}"><button class="mic-btn" id="mic" aria-label="${t('speaking.mic')}" aria-pressed="false"${dataset({ act })}>${icon('mic')}</button><p id="mic-text" role="status">${escape(label)}</p></div>`;

function show(text, isOn) {
  const button = document.getElementById('mic');
  if (!button) return;
  button.setAttribute('aria-pressed', isOn);
  document.getElementById('mic-text').textContent = text;
}

/** Nghe một câu. Trả về các cách hiểu câu nói, hoặc null khi không nghe được (người học đã được báo lý do). */
export async function turnOnMic(lang) {
  if (isListening) { finishListening(); return null; }
  isListening = true;
  const { speech, name } = getLanguage(lang).meta;
  show(t('speaking.listening'), true);
  const { status, texts } = await listen(speech, { onPartial: text => show(text || t('speaking.listening'), true) });
  isListening = false;
  show(t('speaking.tap'), false);
  if (status === 'ok') return texts;
  if (status !== 'stopped') toast(t(`speaking.problems.${status}`, { language: name }));
  return null;
}
export const turnOffMic = cancelListening;

import { allLanguages } from '../core/catalog.js';
import { t } from '../core/i18n.js';
import { speak, speakLines } from '../core/speech.js';
import { toast } from './toast.js';

function report(result, locale) {
  if (result === 'unsupported') toast(t('speech.unsupported'));
  if (result === 'no-voice') toast(t('speech.noVoice', { language: allLanguages().find(({ meta }) => meta.speech === locale)?.meta.name ?? locale }));
}
/** Đọc thành tiếng, báo cho người học khi máy không đọc được. */
export const say = async (text, locale, options) => report(await speak(text, locale, options), locale);
/** Đọc cả bài nghe, xong hoặc bị dừng thì trả về. */
export const playLines = async (lines, locale, options) => report(await speakLines(lines, locale, options), locale);

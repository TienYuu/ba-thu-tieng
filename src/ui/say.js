import { allLanguages } from '../core/catalog.js';
import { t } from '../core/i18n.js';
import { speak } from '../core/speech.js';
import { toast } from './toast.js';

/** Đọc thành tiếng, báo cho người học khi máy không đọc được. */
export async function say(text, locale, options) {
  const result = await speak(text, locale, options);
  if (result === 'unsupported') toast(t('speech.unsupported'));
  if (result === 'no-voice') toast(t('speech.noVoice', { language: allLanguages().find(({ meta }) => meta.speech === locale)?.meta.name ?? locale }));
}

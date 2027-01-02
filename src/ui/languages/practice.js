import { t } from '../../core/i18n.js';
import { dialoguePages } from './dialogue.js';
import { listeningPages } from './listening.js';
import { isPlain, readingPages } from './reading.js';

/** Phần Thực hành của ngôn ngữ có cả hội thoại, bài đọc và bài nghe. */
export function practicePages(language) {
  const dialogues = dialoguePages(language);
  const readings = readingPages(language);
  const listenings = listeningPages(language);
  return {
    dialogues, readings, listenings,
    subtitle: () => t('practice.subtitle', { dialogues: language.dialogues.list.length, readings: language.readings.list.filter(isPlain).length }),
    render: () => `<h2>${t('practice.dialogues')}</h2>${dialogues.render()}<h2>${t('practice.readings')}</h2>${readings.render(isPlain)}`,
    // Cả ba đều phải biết địa chỉ hiện tại, nên không dừng ở cái đầu tiên.
    route(param) { const [dialogue, reading, listening] = [dialogues, readings, listenings].map(pages => pages.route(param)); return dialogue ?? reading ?? listening; },
    actions: { ...dialogues.actions, ...readings.actions, ...listenings.actions },
  };
}

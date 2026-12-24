import { t } from '../../core/i18n.js';
import { dialoguePages } from './dialogue.js';
import { isPlain, readingPages } from './reading.js';

/** Phần Thực hành của ngôn ngữ có cả hội thoại và bài đọc. */
export function practicePages(language) {
  const dialogues = dialoguePages(language);
  const readings = readingPages(language);
  return {
    dialogues, readings,
    subtitle: () => t('practice.subtitle', { dialogues: language.dialogues.list.length, readings: language.readings.list.filter(isPlain).length }),
    render: () => `<h2>${t('practice.dialogues')}</h2>${dialogues.render()}<h2>${t('practice.readings')}</h2>${readings.render(isPlain)}`,
    // Cả hai đều phải biết địa chỉ hiện tại, nên không dừng ở cái đầu tiên.
    route(param) { const [dialogue, reading] = [dialogues.route(param), readings.route(param)]; return dialogue ?? reading; },
    actions: { ...dialogues.actions, ...readings.actions },
  };
}

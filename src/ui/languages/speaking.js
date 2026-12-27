import { CONFIG } from '../../config.js';
import { t } from '../../core/i18n.js';
import { countSeen } from '../../core/progress.js';
import { speechFor } from '../../languages/speaking.js';
import { button } from '../components.js';
import { startSpeaking } from '../launch.js';

/** Khung luyện nói ở phần Thực hành, lấy câu của mức đang xem trong lộ trình. */
export function speakingPanel(language, path) {
  const { id: lang } = language.meta;
  const cards = () => path.shownLevel().lessons.flatMap(lesson => lesson.cards);
  return {
    render() {
      const ids = speechFor(cards());
      return `<div class="note"><div><h2>${t('speaking.title')}</h2><p>${t('speaking.about')}</p></div><p class="dim">${t('speaking.progress', { level: path.shownLevel().name, seen: countSeen(ids), total: ids.length })}</p>${button(t('speaking.start', { count: CONFIG.speaking.batch }), { act: `${lang}.speakLevel` }, { style: 'lang', symbol: 'mic' })}</div>`;
    },
    actions: { [`${lang}.speakLevel`]: () => startSpeaking(cards(), { lang, back: lang }) },
  };
}

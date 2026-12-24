import { t } from '../../core/i18n.js';
import { escape } from '../markup.js';

/** Phần Kinh điển: các tác phẩm xếp theo mức độ của lộ trình. readings là trang bài đọc của ngôn ngữ. */
export function classicsPage({ path, readings: { list } }, readings) {
  const works = list.filter(reading => reading.isClassic);
  const levels = path.levels
    .map(level => ({ name: level.name, works: level.lessons.flatMap(lesson => lesson.readings).filter(reading => reading.isClassic) }))
    .filter(level => level.works.length);
  return {
    subtitle: () => t('classics.subtitle', { count: works.length }),
    render: () => `<p>${t('classics.intro')}</p>${levels.map(level => `<h2>${escape(level.name)}</h2>${readings.render(reading => level.works.some(({ id }) => id === reading.id))}`).join('')}<p class="dim">${t('classics.credit')}</p>`,
  };
}

import { CONFIG } from '../../config.js';
import { allLanguages, findItems } from '../../core/catalog.js';
import { list, t } from '../../core/i18n.js';
import { isEmbedded } from '../../core/offline.js';
import { isEnabled } from '../../core/plan.js';
import { countMastered, countSeen, isSeen, lastDays, streak, weakItems } from '../../core/progress.js';
import { markBackedUp } from '../../core/backup.js';
import { importState, store } from '../../core/store.js';
import { dayToDate } from '../../core/util.js';
import { button, page } from '../components.js';
import { refresh } from '../navigation.js';
import { toast } from '../toast.js';

const CHART_HEIGHT = 80;
function weekChart() {
  const days = lastDays(CONFIG.stats.days);
  const most = Math.max(1, ...days.map(day => day.answered));
  const names = list('stats.weekdays');
  return `<div class="week">${days.map(({ day, answered }) => `<div>${answered}<i style="height:${(answered / most) * CHART_HEIGHT}px"></i>${names[dayToDate(day).getUTCDay()]}</div>`).join('')}</div>`;
}
function languageTable({ meta, path }) {
  const line = (name, ids) => (ids.length ? `<tr><td>${name}</td><td>${t('stats.learned', { seen: countSeen(ids), total: ids.length })}</td><td>${t('stats.mastered', { count: countMastered(ids) })}</td></tr>` : '');
  return `<h2>${meta.name}</h2><table class="progress">${path.levels.map(level => line(level.name, level.ids)).join('')}</table>
    <h3>${t('stats.byPart')}</h3><table class="progress">${meta.groups.map(group => line(group.name, findItems({ lang: meta.id, group: group.id, skill: 'choice' }))).join('')}
    ${line(t('stats.drawing'), findItems({ lang: meta.id, skill: 'draw' }))}${line(t('stats.typing'), findItems({ lang: meta.id, skill: 'type' }))}${line(t('stats.building'), findItems({ lang: meta.id, skill: 'build' }))}${line(t('stats.speaking'), findItems({ lang: meta.id, skill: 'speak' }))}
    ${line(t('stats.reading'), findItems({ lang: meta.id, skill: 'read' }))}${line(t('stats.hearing'), findItems({ lang: meta.id, skill: 'hear' }))}</table>`;
}
/** Thứ tiếng đang học hoặc đã từng học. */
const shownLanguages = () => allLanguages().filter(({ meta }) => isEnabled(meta.id) || findItems({ lang: meta.id }).some(isSeen));
const lastBackup = () => (store.state.backup.last ? `${t('backup.last', { date: dayToDate(store.state.backup.last).toLocaleDateString(CONFIG.dateLocale, { timeZone: 'UTC' }) })} ` : '');

export const statsScreen = {
  render() {
    const days = streak();
    return page(`<h1>${t('stats.title')}</h1><p>${days ? t('stats.streak', { days }) : t('stats.noStreak')}</p>
      <h3>${t('stats.week', { days: CONFIG.stats.days })}</h3>${weekChart()}${weakItems().length ? button(t('mistakes.open', { count: weakItems().length }), { go: 'mistakes' }, { style: 'outline' }) : ''}${shownLanguages().map(languageTable).join('')}
      <h2>${t('backup.title')}</h2><p class="dim">${lastBackup()}${t('backup.about')}</p>
      ${isEmbedded ? '' : button(t('backup.download'), { act: 'downloadBackup' })}${button(t('backup.copy'), { act: 'copyBackup' }, { style: 'outline' })}
      <label for="backup-text"><b>${t('backup.restoreFrom')}</b></label><textarea id="backup-text" rows="3" placeholder="${t('backup.paste')}"></textarea>
      <input type="file" id="backup-file" accept=".json,application/json" aria-label="${t('backup.chooseFile')}">${button(t('backup.restore'), { act: 'restoreBackup' }, { style: 'outline' })}`);
  },
  actions: {
    async restoreBackup() {
      try {
        const [file] = document.getElementById('backup-file').files;
        const count = importState(file ? await file.text() : document.getElementById('backup-text').value);
        markBackedUp();
        refresh();
        toast(t('backup.restored', { count }));
      } catch { toast(t('backup.invalid')); }
    },
  },
};

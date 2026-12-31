import { CONFIG } from '../../config.js';
import { backupFileName, daysSinceBackup, markBackedUp, shouldRemindBackup, snoozeBackup } from '../../core/backup.js';
import { allLanguages, findItems } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { canInstall, install, isEmbedded } from '../../core/offline.js';
import { dailyPlan, isEnabled, restartDay } from '../../core/plan.js';
import { countSeen, dueItems, streak } from '../../core/progress.js';
import { exportState } from '../../core/store.js';
import { percent } from '../../core/util.js';
import { button, iconButton, page, progressBar, row } from '../components.js';
import { icon } from '../icons.js';
import { dataset, escape } from '../markup.js';
import { startPlanStep } from '../launch.js';
import { refresh } from '../navigation.js';
import { toast } from '../toast.js';

/** Bước kế tiếp là nút lớn duy nhất của màn hình, các bước khác vẫn bấm được nếu muốn đổi thứ tự. */
function stepRow(step, isNext, isStarted) {
  const state = step.done ? 'done' : isNext ? 'next' : '';
  const detail = isNext ? `${t(isStarted ? 'home.continue' : 'home.start')} ${icon('forward')}` : escape(step.detail);
  return `<button class="${state}"${dataset({ act: 'step', value: step.key })}><i aria-hidden="true"></i><span><b>${escape(step.name)}</b>${isNext ? `<small>${escape(step.detail)}</small>` : ''}</span><span>${detail}</span></button>`;
}

function planPanel() {
  const { steps, paused, dueCount } = dailyPlan();
  const next = steps.find(step => !step.done);
  const done = steps.filter(step => step.done).length;
  const days = streak();
  const finished = !next && steps.length ? `<p><b>${t('home.allDone')}</b></p>${button(t('home.more'), { act: 'restartDay' }, { style: 'outline' })}` : '';
  return `<div class="row between"><h1>${t('home.title')}</h1><div class="row">${days ? `<span class="streak" aria-label="${t('home.streak', { days })}">${icon('streak')}${days}</span>` : ''}${iconButton('settings', t('home.adjust'), { go: 'plan' })}</div></div>
    ${steps.length ? `<div class="row day">${progressBar(percent(done, steps.length))}<span>${done}/${steps.length}</span></div>` : ''}
    ${paused ? `<p>${t('home.paused', { count: dueCount })}</p>` : ''}
    ${steps.length ? `<div class="steps">${steps.map(step => stepRow(step, step === next, done > 0)).join('')}</div>` : `<p>${t('home.nothingEnabled')}</p>`}${finished}`;
}

const backupReminder = () => `<div class="note"><p><b>${t('backup.reminder', { days: daysSinceBackup() })}</b> ${t('backup.onlyHere')}</p>
  <div class="row">${button(t('backup.now'), { act: isEmbedded ? 'copyBackup' : 'downloadBackup' })}${button(t('backup.later'), { act: 'snoozeBackup' }, { style: 'outline' })}</div></div>`;

function languageBand({ meta, path }) {
  const lesson = path.currentLesson();
  const ids = findItems({ lang: meta.id, skill: 'choice' });
  const seen = countSeen(ids);
  const written = countSeen(findItems({ lang: meta.id, skill: ['draw', 'type'] }));
  const due = dueItems({ lang: meta.id }).length;
  const status = [t('home.learned', { seen, total: ids.length }), written && t('home.written', { count: written }), due && t('home.due', { count: due })].filter(Boolean).join(', ');
  return `<button class="band ${meta.id}" data-go="${meta.id}"><b class="glyph" style="--scale:${meta.glyphScale ?? 1}" aria-hidden="true">${meta.glyph}</b>
    <h2>${meta.name}</h2><p>${lesson ? t('home.lesson', { level: lesson.level.name, name: lesson.name }) : meta.tagline}</p>${progressBar(percent(seen, ids.length))}<p>${status}</p></button>`;
}

/** Thứ tiếng không nằm trong kế hoạch chỉ chiếm một dòng nhỏ, bấm vào vẫn học được. */
const otherLanguages = languages => (languages.length ? page(`<h2>${t('home.others')}</h2><div>${languages.map(({ meta }) => row({ data: { go: meta.id }, title: meta.name, detail: meta.tagline, side: '' })).join('')}</div>`) : '');

export const homeScreen = {
  render: () => page(`${planPanel()}${shouldRemindBackup() ? backupReminder() : ''}${canInstall() ? button(t('home.install'), { act: 'install' }, { style: 'outline' }) : ''}`)
    + allLanguages().filter(({ meta }) => isEnabled(meta.id)).map(languageBand).join('') + otherLanguages(allLanguages().filter(({ meta }) => !isEnabled(meta.id))),
  actions: {
    step: ({ value }) => startPlanStep(value),
    restartDay: () => { restartDay(); refresh(); scrollTo(0, 0); },
    install: async () => { await install(); refresh(); },
    snoozeBackup: () => { snoozeBackup(); refresh(); },
    async copyBackup() {
      try {
        await navigator.clipboard.writeText(exportState());
        markBackedUp();
        refresh();
        toast(t('backup.copied'));
      } catch { toast(t('backup.copyFailed')); }
    },
    downloadBackup() {
      const url = URL.createObjectURL(new Blob([exportState()], { type: 'application/json' }));
      Object.assign(document.createElement('a'), { href: url, download: backupFileName() }).click();
      setTimeout(() => URL.revokeObjectURL(url), CONFIG.toast.duration);
      markBackedUp();
      refresh();
      toast(t('backup.downloaded'));
    },
  },
};

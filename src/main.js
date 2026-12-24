import { allLanguages, registerLanguage } from './core/catalog.js';
import { ExamSession } from './core/exam.js';
import { loadMessages, t } from './core/i18n.js';
import { checkForUpdate, setupOffline } from './core/offline.js';
import { loadState, store } from './core/store.js';
import { LANGUAGE_FACTORIES } from './languages/index.js';
import { createApp } from './ui/app.js';
import { refresh } from './ui/navigation.js';
import { applyLanguageColors } from './ui/theme.js';
import { toast } from './ui/toast.js';
import { isIdle, restore, snapshot, ui } from './ui/ui-state.js';

async function start() {
  const [, ...languages] = await Promise.all([loadMessages(), ...LANGUAGE_FACTORIES.map(create => create())]);
  languages.forEach(registerLanguage);
  applyLanguageColors(allLanguages());
  store.onSaveError = () => toast(t('backup.saveFailed'));
  loadState();
  ui.exam = ExamSession.load();

  // Khi trang được cập nhật lúc đang mở (chỉ có ở bản xem thử), giữ nguyên bài đang làm.
  const hot = globalThis.claude?.hot;
  hot?.snapshot?.(snapshot);
  const open = saved => { restore(saved); createApp(); };
  if (hot?.ready) hot.ready(open); else open(hot?.data);

  setupOffline({
    onReady: () => toast(t('offline.ready')),
    onUpdated: () => { if (isIdle() && !document.querySelector('dialog[open]')) location.reload(); else toast(t('offline.updated')); },
    onInstallable: refresh,
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForUpdate(); });
}

start().catch(error => {
  console.error(error);
  document.getElementById('loading')?.replaceChildren(document.getElementById('load-error').content.cloneNode(true));
});

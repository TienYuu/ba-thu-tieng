import { CONFIG } from '../config.js';

/** Trang đang nằm trong khung của trang khác (ví dụ bản xem thử). Ở đó không cài offline và không tải file được. */
export const isEmbedded = (() => {
  try { return window.self !== window.top; } catch { return true; }
})();

let installPrompt = null;
export const canInstall = () => Boolean(installPrompt);
export async function install() {
  const prompt = installPrompt;
  installPrompt = null;
  await prompt?.prompt();
}

let registration = null;
/** Hỏi máy chủ có bản mới không. App mở sẵn lâu ngày sẽ không tự hỏi. */
export const checkForUpdate = () => registration?.update().catch(() => {}); // mất mạng thì để lần sau

export async function setupOffline({ onReady, onUpdated, onInstallable }) {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    onInstallable();
  });
  if (isEmbedded || !('serviceWorker' in navigator)) return;
  const isFirstVisit = !navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!isFirstVisit) onUpdated(); });
  navigator.storage?.persist?.();
  try {
    // 'none': luôn hỏi lại máy chủ về precache.js, nếu không bản sửa mới sẽ tới chậm hoặc không tới
    registration = await navigator.serviceWorker.register(CONFIG.paths.serviceWorker, { updateViaCache: 'none' });
    await navigator.serviceWorker.ready;
    if (isFirstVisit) onReady();
  } catch { /* không có offline thì app vẫn chạy khi có mạng */ }
}

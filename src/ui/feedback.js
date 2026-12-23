import { CONFIG } from '../config.js';

/** Rung nhẹ để báo đúng sai, không cần nhìn chữ. Máy không hỗ trợ thì bỏ qua. */
export const buzz = correct => navigator.vibrate?.(CONFIG.haptics[correct ? 'right' : 'wrong']);

/** Sau khi trả lời, nút Tiếp hiện ra gần chỗ vừa chạm. Chặn trong chốc lát để không bấm nhầm. */
let guardedUntil = 0;
export const guardTaps = () => { guardedUntil = performance.now() + CONFIG.tapGuard; };
export const isGuarded = () => performance.now() < guardedUntil;

/** Vuốt ngang trên một vùng. onSwipe nhận 1 khi vuốt sang trái (tới), -1 khi vuốt sang phải (lùi). */
export function listenSwipe(element, onSwipe) {
  let start = null;
  element.addEventListener('pointerdown', event => { start = [event.clientX, event.clientY]; }, { passive: true });
  element.addEventListener('pointerup', event => {
    if (!start) return;
    const [dx, dy] = [event.clientX - start[0], event.clientY - start[1]];
    start = null;
    if (Math.abs(dx) >= CONFIG.swipe.distance && Math.abs(dy) < Math.abs(dx) * CONFIG.swipe.slope) onSwipe(dx < 0 ? 1 : -1);
  }, { passive: true });
  element.addEventListener('pointercancel', () => { start = null; }, { passive: true });
}

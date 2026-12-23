import { CONFIG } from '../config.js';

let timer;
export function toast(message) {
  const box = document.getElementById('toast');
  box.textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => { box.textContent = ''; }, CONFIG.toast.duration);
}

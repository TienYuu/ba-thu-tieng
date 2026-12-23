import { CONFIG } from '../config.js';
import { totalSeen } from './progress.js';
import { saveState, store } from './store.js';
import { today } from './util.js';

const { minItems, remindAfterDays, snoozeDays } = CONFIG.backup;

export const daysSinceBackup = () => today() - (store.state.backup.last || store.state.startedOn);
export const shouldRemindBackup = () => totalSeen() >= minItems
  && daysSinceBackup() >= remindAfterDays
  && today() >= store.state.backup.snoozedUntil;

export function markBackedUp() {
  store.state.backup.last = today();
  saveState();
}
export function snoozeBackup() {
  store.state.backup.snoozedUntil = today() + snoozeDays;
  saveState();
}
export function backupFileName() {
  const now = new Date();
  return `${CONFIG.backupPrefix}-${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}.json`;
}

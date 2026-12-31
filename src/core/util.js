const DAY = 864e5;
const STRESS = /\u0301/g;

export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export const pick = list => list[Math.floor(Math.random() * list.length)];
export const pickIndex = list => Math.floor(Math.random() * list.length);
export const sample = (list, count) => shuffle(list).slice(0, count);
export const unique = list => [...new Set(list)];
export const chance = share => Math.random() < share;
export const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

/** Số thứ tự của ngày hôm nay theo giờ địa phương. */
export function today() {
  const now = new Date();
  return Math.floor((now - now.getTimezoneOffset() * 6e4) / DAY);
}
export const dayToDate = day => new Date(day * DAY);

/** Bỏ dấu trọng âm tiếng Nga. */
export const stripStress = text => text.replace(STRESS, '').toLowerCase();
/** Bỏ mọi dấu, để tìm kiếm không cần gõ dấu. */
export const searchable = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0111/gi, 'd').toLowerCase();
/** Katakana thành hiragana. */
const toHiragana = text => text.replace(/[\u30a1-\u30f6]/g, char => String.fromCharCode(char.charCodeAt(0) - 0x60));
/** So câu gõ: không phân biệt hoa thường, trọng âm, ё và е, dấu nháy thẳng hay cong, hiragana và katakana. */
export const comparable = text => toHiragana(stripStress(text)).replace(/\u0451/g, '\u0435').replace(/\u2019/g, "'").replace(/\s+/g, ' ').trim();

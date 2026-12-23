import { loadLanguageData } from '../core/loader.js';

let letters = null;

/** Đường nét của chữ Nga viết tay: chữ -> { unitsPerEm, strokes }. Chỉ tải khi mở khung viết. */
export function loadLetterStrokes() {
  letters ??= loadLanguageData('ru', { file: 'strokes.json' })
    .then(({ file }) => new Map(file.letters.map(({ char, strokes }) => [char, { unitsPerEm: file.unitsPerEm, strokes }])))
    .catch(error => { letters = null; throw error; });
  return letters;
}

/** Đổi đường nét từ đơn vị của font sang tọa độ trong khung, theo vị trí chữ đã đặt. */
export function placeStrokes({ unitsPerEm, strokes }, place) {
  const scale = place.em / unitsPerEm;
  return strokes.map(stroke => stroke.map(([x, y]) => [place.origin + x * scale, place.baseline + y * scale]));
}

const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const strokeLength = stroke => stroke.reduce((sum, point, i) => sum + (i ? distance(stroke[i - 1], point) : 0), 0);

/** Phần đầu của nét, dài đúng bằng length. */
export function cutStroke(stroke, length) {
  const out = [stroke[0]];
  let left = length;
  for (let i = 1; i < stroke.length; i++) {
    const step = distance(stroke[i - 1], stroke[i]);
    if (step >= left) {
      const share = step ? left / step : 0;
      out.push([stroke[i - 1][0] + (stroke[i][0] - stroke[i - 1][0]) * share, stroke[i - 1][1] + (stroke[i][1] - stroke[i - 1][1]) * share]);
      return out;
    }
    out.push(stroke[i]);
    left -= step;
  }
  return out;
}

import { CONFIG } from '../config.js';
import { cutStroke, strokeLength } from './letter-strokes.js';

const { samples, tolerance } = CONFIG.handwriting.order;

/** Rải đều các điểm dọc theo mọi nét, theo đúng thứ tự viết. */
function sampleStrokes(strokes, count) {
  const lengths = strokes.map(strokeLength);
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const out = [];
  strokes.forEach((stroke, i) => {
    const share = Math.max(1, Math.round((lengths[i] / total) * count));
    for (let k = 0; k < share; k++) out.push(cutStroke(stroke, share > 1 ? (lengths[i] * k) / (share - 1) : 0).at(-1));
  });
  return out;
}

/** Đưa các nét về khung vuông đơn vị, để vị trí và cỡ chữ không ảnh hưởng. */
function normalize(strokes) {
  const points = strokes.flat();
  const xs = points.map(point => point[0]);
  const ys = points.map(point => point[1]);
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  const [width, height] = [Math.max(...xs) - left || 1, Math.max(...ys) - top || 1];
  return strokes.map(stroke => stroke.map(([x, y]) => [(x - left) / width, (y - top) / height]));
}

/**
 * Độ lệch trung bình khi đi theo hai chữ cùng một lúc từ đầu tới cuối (dynamic time warping).
 * Viết khác thứ tự hoặc ngược chiều thì hai đường đi xa nhau, dù hình cuối cùng giống hệt.
 */
export function orderDistance(written, model) {
  const a = sampleStrokes(normalize(written), samples);
  const b = sampleStrokes(normalize(model), samples);
  let previous = new Float32Array(b.length + 1).fill(Infinity);
  previous[0] = 0;
  for (const point of a) {
    const row = new Float32Array(b.length + 1).fill(Infinity);
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.hypot(point[0] - b[j - 1][0], point[1] - b[j - 1][1]) + Math.min(previous[j], previous[j - 1], row[j - 1]);
    }
    previous = row;
  }
  return previous[b.length] / Math.max(a.length, b.length);
}

export const followsOrder = (written, model) => orderDistance(written, model) <= tolerance;

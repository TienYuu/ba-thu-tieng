import { CONFIG } from '../config.js';
import { paintGlyph, placeGlyph } from './glyph.js';

/**
 * Chấm chữ viết tay theo hình: so nét viết với chữ mẫu trên một lưới ô vuông.
 * strokes: [[[x, y], ...], ...] với tọa độ từ 0 tới 1 trong khung viết.
 */
const { grid: N, minPoints, trace, recall } = CONFIG.handwriting;
const near = CONFIG.handwriting.near * N;
const farCap = CONFIG.handwriting.farCap * N;
const INK_WIDTH = 0.042 * N;
const GLYPH_STROKE = 0.052 * N; // bề dày trung bình của nét chữ mẫu
const SQUASH_WEIGHT = 0.042 * N;
const EDGE = 0.031 * N;
const FAR = 1e3;
const DIAGONAL = 1.41;
const references = new Map();

let shared = null;
function rasterize(draw) {
  if (!shared) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = N;
    shared = canvas.getContext('2d', { willReadFrequently: true });
  }
  const context = shared;
  context.clearRect(0, 0, N, N);
  const info = draw(context);
  const { data } = context.getImageData(0, 0, N, N);
  return { info, mask: Uint8Array.from({ length: N * N }, (_, i) => (data[i * 4 + 3] > 100 ? 1 : 0)) };
}

/** Khoảng cách gần đúng từ mỗi ô tới ô có mực gần nhất, quét xuôi rồi quét ngược. */
function distanceMap(mask) {
  const map = Float32Array.from(mask, value => (value ? 0 : FAR));
  const at = (x, y) => (x >= 0 && y >= 0 && x < N && y < N ? map[y * N + x] : FAR);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    map[y * N + x] = Math.min(at(x, y), at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + DIAGONAL, at(x + 1, y - 1) + DIAGONAL);
  }
  for (let y = N - 1; y >= 0; y--) for (let x = N - 1; x >= 0; x--) {
    map[y * N + x] = Math.min(at(x, y), at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + DIAGONAL, at(x - 1, y + 1) + DIAGONAL);
  }
  return map;
}

function reference(character) {
  if (!references.has(character)) {
    const { info, mask } = rasterize(context => {
      const place = placeGlyph(context, character, N);
      paintGlyph(context, character, place, '#000');
      return place;
    });
    references.set(character, { box: info, mask, distance: distanceMap(mask) });
  }
  return references.get(character);
}

/** Khi tự viết, co giãn nét viết về đúng khung chữ mẫu, vì vị trí và cỡ chữ không quan trọng. */
function fitTo(box, strokes) {
  const points = strokes.flat();
  const xs = points.map(point => point[0] * N);
  const ys = points.map(point => point[1] * N);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const scaleX = (box.width - EDGE) / Math.max(2, Math.max(...xs) - left);
  const scaleY = (box.height - EDGE) / Math.max(2, Math.max(...ys) - top);
  return {
    squash: Math.max(scaleX, scaleY) / Math.min(scaleX, scaleY),
    map: ([x, y]) => [box.x + EDGE / 2 + (x * N - left) * scaleX, box.y + EDGE / 2 + (y * N - top) * scaleY],
  };
}

function compare(strokes, character, fitted) {
  const model = reference(character);
  const { squash, map } = fitted ? fitTo(model.box, strokes) : { squash: 1, map: ([x, y]) => [x * N, y * N] };
  const placed = strokes.map(stroke => stroke.map(map));
  let length = 0;
  for (const stroke of placed) stroke.forEach((point, i) => { if (i) length += Math.hypot(point[0] - stroke[i - 1][0], point[1] - stroke[i - 1][1]); });
  const { mask } = rasterize(context => {
    Object.assign(context, { lineWidth: INK_WIDTH, lineCap: 'round', lineJoin: 'round' });
    for (const stroke of placed) {
      context.beginPath();
      stroke.forEach((point, i) => (i ? context.lineTo(...point) : context.moveTo(...point)));
      if (stroke.length === 1) context.lineTo(stroke[0][0] + 0.1, stroke[0][1]);
      context.stroke();
    }
  });
  const distance = distanceMap(mask);
  const glyph = { count: 0, near: 0, sum: 0 };
  const ink = { count: 0, near: 0, sum: 0 };
  const tally = (total, value) => { total.count += 1; total.near += Number(value <= near); total.sum += Math.min(value, farCap); };
  for (let i = 0; i < N * N; i++) {
    if (model.mask[i]) tally(glyph, distance[i]);
    if (mask[i]) tally(ink, model.distance[i]);
  }
  return {
    coverage: glyph.near / glyph.count,
    precision: ink.near / ink.count,
    length: length / (glyph.count / GLYPH_STROKE),
    distance: (glyph.sum / glyph.count + ink.sum / ink.count) / 2 + SQUASH_WEIGHT * Math.log(squash),
  };
}

/** mode 'trace': phải khớp mẫu tại chỗ. mode 'recall': phải đủ giống và không giống hẳn một chữ khác. */
export function scoreInk(strokes, character, { mode, alphabet }) {
  if (strokes.flat().length < minPoints) return { correct: false };
  const result = compare(strokes, character, mode === 'recall');
  if (mode === 'trace') {
    return { ...result, correct: result.coverage >= trace.coverage && result.precision >= trace.precision && result.length < trace.length };
  }
  if (result.distance > recall.distance * N || result.length >= recall.length) return { ...result, correct: false };
  // Dừng ngay khi gặp một chữ khác giống hơn hẳn, không cần so hết bảng chữ cái.
  const isRival = other => other !== character && result.distance > compare(strokes, other, true).distance * recall.rivalRatio + recall.rivalMargin * N;
  return { ...result, correct: !alphabet.some(isRival) };
}

/** Chuẩn bị sẵn chữ mẫu lúc máy rảnh, để lần chấm đầu không bị khựng. */
export function warmUp(alphabet) {
  const queue = alphabet.filter(character => !references.has(character));
  const idle = globalThis.requestIdleCallback ?? (run => setTimeout(() => run({ timeRemaining: () => 8 }), 60));
  const work = deadline => {
    while (queue.length && deadline.timeRemaining() > 4) reference(queue.pop());
    if (queue.length) idle(work);
  };
  idle(work);
}

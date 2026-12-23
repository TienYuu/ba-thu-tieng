import { CONFIG } from '../config.js';

const { font, fill } = CONFIG.handwriting;
const PROBE = 100;
const face = size => `${size}px "${font}"`;

export const loadHandwritingFont = sampleText => document.fonts.load(face(PROBE), sampleText);

/** Tính chỗ đặt một chữ viết tay vào giữa khung vuông: khung bao, đường kẻ chân chữ, gốc tọa độ và cỡ chữ. */
export function placeGlyph(context, character, size) {
  context.font = face(PROBE);
  const metrics = context.measureText(character);
  const width = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
  const height = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
  const scale = (size * fill) / Math.max(width, height);
  const x = (size - width * scale) / 2;
  const y = (size - height * scale) / 2;
  return {
    x, y, width: width * scale, height: height * scale,
    origin: x + metrics.actualBoundingBoxLeft * scale,
    baseline: y + metrics.actualBoundingBoxAscent * scale,
    em: PROBE * scale,
  };
}

export function paintGlyph(context, character, place, color) {
  context.font = face(place.em);
  context.fillStyle = color;
  context.fillText(character, place.origin, place.baseline);
}

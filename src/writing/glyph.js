import { CONFIG } from '../config.js';

const { font, fill } = CONFIG.handwriting;
const PROBE = 100;
const face = size => `${size}px "${font}"`;

export const loadHandwritingFont = sampleText => document.fonts.load(face(PROBE), sampleText);

/** Vẽ một chữ viết tay vào giữa khung vuông, trả về khung bao và đường kẻ chân chữ. */
export function drawGlyph(context, character, size, color) {
  context.font = face(PROBE);
  const metrics = context.measureText(character);
  const width = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
  const height = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
  const scale = (size * fill) / Math.max(width, height);
  const box = { x: (size - width * scale) / 2, y: (size - height * scale) / 2, width: width * scale, height: height * scale };
  const baseline = box.y + metrics.actualBoundingBoxAscent * scale;
  context.font = face(PROBE * scale);
  context.fillStyle = color;
  context.fillText(character, box.x + metrics.actualBoundingBoxLeft * scale, baseline);
  return { ...box, baseline };
}

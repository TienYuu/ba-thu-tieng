import { CONFIG } from '../config.js';
import { drawGlyph, loadHandwritingFont } from './glyph.js';
import { scoreInk } from './ink-score.js';

const { handwriting, pad } = CONFIG;
const MAX_PIXEL_RATIO = 3;

/** Khung viết tay tự do, chấm theo hình khi người học bấm Chấm. mode: 'trace' | 'recall'. */
export async function createInkPad(box, { character, mode, accent, alphabet, label, onDone }) {
  await loadHandwritingFont(character);
  if (!box.isConnected) return null;
  const size = Math.min(pad.maxSize, box.parentElement.clientWidth);
  const ratio = Math.min(MAX_PIXEL_RATIO, devicePixelRatio || 1);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size * ratio;
  canvas.setAttribute('aria-label', label);
  box.style.width = box.style.height = `${size}px`;
  box.replaceChildren(canvas);
  const context = canvas.getContext('2d');
  context.scale(ratio, ratio);
  const { baseline } = drawGlyph(document.createElement('canvas').getContext('2d'), character, size, '#000');

  let strokes = [];
  let current = null;
  let locked = false;
  let overlay = false;

  function drawStroke(stroke) {
    context.beginPath();
    stroke.forEach(([x, y], i) => (i ? context.lineTo(x * size, y * size) : context.moveTo(x * size, y * size)));
    if (stroke.length === 1) context.lineTo(stroke[0][0] * size + 0.1, stroke[0][1] * size);
    context.stroke();
  }
  function draw() {
    context.clearRect(0, 0, size, size);
    Object.assign(context, { strokeStyle: pad.grid, lineWidth: 1.5 });
    context.beginPath();
    context.moveTo(0, baseline);
    context.lineTo(size, baseline);
    context.stroke();
    if (mode === 'trace') drawGlyph(context, character, size, handwriting.ghost);
    Object.assign(context, { strokeStyle: pad.ink, lineWidth: size * handwriting.inkWidth, lineCap: 'round', lineJoin: 'round' });
    strokes.forEach(drawStroke);
    if (overlay) {
      context.globalAlpha = handwriting.overlayOpacity;
      drawGlyph(context, character, size, accent);
      context.globalAlpha = 1;
    }
  }

  const position = event => {
    const bounds = canvas.getBoundingClientRect();
    return [(event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height];
  };
  canvas.addEventListener('pointerdown', event => {
    if (locked) return;
    event.preventDefault();
    try { canvas.setPointerCapture(event.pointerId); } catch { /* con trỏ đã nhả */ }
    current = [position(event)];
    strokes.push(current);
    draw();
  });
  canvas.addEventListener('pointermove', event => {
    if (!current) return;
    const events = event.getCoalescedEvents?.() ?? [];
    current.push(...(events.length ? events : [event]).map(position));
    draw();
  });
  const stop = () => { current = null; };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);
  draw();

  return {
    undo() { if (!locked) { strokes.pop(); draw(); } },
    clear() { if (!locked) { strokes = []; draw(); } },
    /** Trả về false khi chưa viết gì. */
    judge() {
      if (locked || !strokes.length) return false;
      const result = scoreInk(strokes, character, { mode, alphabet });
      locked = mode === 'recall' || result.correct;
      overlay = mode === 'recall';
      draw();
      onDone(result);
      return true;
    },
  };
}

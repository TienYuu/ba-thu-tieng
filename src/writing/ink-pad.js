import { CONFIG } from '../config.js';
import { loadHandwritingFont, paintGlyph, placeGlyph } from './glyph.js';
import { scoreInk, warmUp } from './ink-score.js';
import { cutStroke, loadLetterStrokes, placeStrokes, strokeLength } from './letter-strokes.js';
import { fitPad } from './pad-size.js';
import { followsOrder } from './stroke-order.js';

const { handwriting, pad } = CONFIG;
const { demo, guide } = handwriting;
const wantsLessMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function createCanvas(size, ratio) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.round(size * ratio);
  const context = canvas.getContext('2d');
  context.scale(ratio, ratio);
  return { canvas, context };
}
function tracePath(context, stroke) {
  context.beginPath();
  stroke.forEach(([x, y], i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)));
  if (stroke.length === 1) context.lineTo(stroke[0][0] + 0.1, stroke[0][1]);
  context.stroke();
}

/**
 * Khung viết tay tự do.
 *   mode 'watch':  chỉ xem thứ tự nét
 *   mode 'trace':  tô theo mẫu, có số thứ tự và chiều của từng nét
 *   mode 'recall': tự viết, không có mẫu
 * App chấm theo hình khi người học bấm Chấm, và nhận xét thêm về thứ tự nét.
 */
export async function createInkPad(box, { character, mode, accent, alphabet, label, onDone }) {
  const [, letters] = await Promise.all([loadHandwritingFont(character), loadLetterStrokes()]);
  if (!box.isConnected) return null;
  const size = fitPad(box);
  const ratio = Math.min(pad.maxPixelRatio, devicePixelRatio || 1);
  const { canvas, context } = createCanvas(size, ratio);
  const reveal = createCanvas(size, ratio);
  canvas.setAttribute('aria-label', label);
  canvas.setAttribute('role', 'img');
  box.replaceChildren(canvas);

  const place = placeGlyph(context, character, size);
  const model = placeStrokes(letters.get(character), place);
  const lengths = model.map(strokeLength);

  let strokes = [];
  let current = null;
  let locked = mode === 'watch';
  let overlay = false;
  let frame = 0;
  let queued = false;

  /* ----- Vẽ ----- */
  function drawPaper() {
    context.clearRect(0, 0, size, size);
    Object.assign(context, { strokeStyle: pad.grid, lineWidth: 1.5 });
    tracePath(context, [[0, place.baseline], [size, place.baseline]]);
  }
  function drawInk() {
    Object.assign(context, { strokeStyle: pad.ink, lineWidth: size * handwriting.inkWidth, lineCap: 'round', lineJoin: 'round' });
    for (const stroke of strokes) tracePath(context, stroke.map(([x, y]) => [x * size, y * size]));
  }
  /** Mũi tên nằm trên nét, cách đầu nét một đoạn at. */
  function drawArrow(stroke, at) {
    const tip = cutStroke(stroke, at).at(-1);
    const from = cutStroke(stroke, at - guide.arrow).at(-1);
    const angle = Math.atan2(tip[1] - from[1], tip[0] - from[0]);
    context.beginPath();
    for (const turn of [0, 2.5, -2.5]) context.lineTo(tip[0] + Math.cos(angle + turn) * guide.arrow, tip[1] + Math.sin(angle + turn) * guide.arrow);
    context.fill();
  }
  /** Số thứ tự ở đầu nét và mũi tên chỉ chiều. Nét đã viết xong thì mờ đi. */
  function drawGuides(finished) {
    const taken = [];
    model.forEach((stroke, i) => {
      let [x, y] = stroke[0];
      while (taken.some(([a, b]) => Math.hypot(a - x, b - y) < guide.radius * 1.8)) x += guide.radius * 2;
      taken.push([x, y]);
      context.globalAlpha = i < finished ? 0.25 : 1;
      context.fillStyle = accent;
      for (let at = guide.arrowAt; at < lengths[i]; at += guide.arrowEvery) drawArrow(stroke, at);
      context.beginPath();
      context.arc(x, y, guide.radius, 0, Math.PI * 2);
      context.fill();
      Object.assign(context, { fillStyle: '#fff', font: `700 ${guide.radius * 1.25}px system-ui, sans-serif`, textAlign: 'center', textBaseline: 'middle' });
      context.fillText(i + 1, x, y + 0.5);
      Object.assign(context, { textAlign: 'start', textBaseline: 'alphabetic' });
    });
    context.globalAlpha = 1;
  }
  function draw() {
    queued = false;
    drawPaper();
    if (mode !== 'recall') paintGlyph(context, character, place, handwriting.ghost);
    drawInk();
    if (mode === 'trace' && !locked) drawGuides(strokes.length);
    if (overlay) {
      context.globalAlpha = handwriting.overlayOpacity;
      paintGlyph(context, character, place, accent);
      context.globalAlpha = 1;
    }
  }
  const requestDraw = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };

  /* ----- Hoạt hình thứ tự nét ----- */
  /** Hiện dần chữ mẫu theo đường nét đã đi được, nên nét có bề dày thật của chữ. */
  function drawDemo(progress) {
    let left = progress;
    let penAt = null;
    const layer = reveal.context;
    layer.clearRect(0, 0, size, size);
    layer.globalCompositeOperation = 'source-over';
    Object.assign(layer, { strokeStyle: '#000', lineWidth: place.em * demo.reveal, lineCap: 'round', lineJoin: 'round' });
    let finished = 0;
    for (const [i, stroke] of model.entries()) {
      if (left <= 0) break;
      const part = cutStroke(stroke, Math.min(left, lengths[i]));
      tracePath(layer, part);
      if (left < lengths[i]) penAt = part.at(-1); else finished += 1;
      left -= lengths[i];
    }
    layer.globalCompositeOperation = 'source-in';
    paintGlyph(layer, character, place, pad.ink);
    drawPaper();
    paintGlyph(context, character, place, handwriting.ghost);
    context.drawImage(reveal.canvas, 0, 0, size, size);
    drawGuides(finished === model.length ? 0 : finished + (penAt ? 1 : 0));
    if (penAt) {
      context.fillStyle = accent;
      context.beginPath();
      context.arc(...penAt, size * demo.pen, 0, Math.PI * 2);
      context.fill();
    }
  }
  function stopDemo() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function play() {
    stopDemo();
    const total = lengths.reduce((sum, length) => sum + length, 0);
    const speed = (place.em * demo.speed) / 1000;
    const schedule = lengths.map((length, i) => ({ length, start: lengths.slice(0, i).reduce((sum, each) => sum + each / speed + demo.pause, demo.pause) }));
    const began = performance.now();
    const step = now => {
      if (!box.isConnected) return;
      const elapsed = now - began;
      const progress = schedule.reduce((sum, { length, start }) => sum + Math.min(length, Math.max(0, (elapsed - start) * speed)), 0);
      drawDemo(progress);
      if (progress < total) { frame = requestAnimationFrame(step); return; }
      frame = 0;
      if (mode === 'trace' && !locked) setTimeout(() => { if (!frame && box.isConnected) requestDraw(); }, demo.pause * 2);
    };
    frame = requestAnimationFrame(step);
  }

  /* ----- Viết ----- */
  const position = event => {
    const bounds = canvas.getBoundingClientRect();
    return [(event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height];
  };
  canvas.addEventListener('pointerdown', event => {
    if (locked) return;
    event.preventDefault();
    stopDemo();
    try { canvas.setPointerCapture(event.pointerId); } catch { /* con trỏ đã nhả */ }
    current = [position(event)];
    strokes.push(current);
    requestDraw();
  });
  canvas.addEventListener('pointermove', event => {
    if (!current) return;
    const events = event.getCoalescedEvents?.() ?? [];
    current.push(...(events.length ? events : [event]).map(position));
    requestDraw();
  });
  const stop = () => { current = null; };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);

  if (mode === 'recall') { draw(); warmUp(alphabet); }
  else if (wantsLessMotion()) { if (mode === 'watch') drawDemo(Infinity); else draw(); }
  else play();

  return {
    strokeCount: model.length,
    replay: play,
    undo() { if (!locked) { stopDemo(); strokes.pop(); draw(); } },
    clear() { if (!locked) { stopDemo(); strokes = []; draw(); } },
    /** Trả về false khi chưa viết gì. */
    judge() {
      if (locked || !strokes.length) return false;
      const result = scoreInk(strokes, character, { mode, alphabet });
      locked = mode === 'recall' || result.correct;
      overlay = mode === 'recall';
      draw();
      const written = strokes.map(stroke => stroke.map(([x, y]) => [x * size, y * size]));
      onDone({ ...result, inOrder: !result.correct || followsOrder(written, model) });
      return true;
    },
  };
}

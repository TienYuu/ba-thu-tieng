'use strict';
// Khung tập viết: chữ Hán chấm theo từng nét, chữ Nga chấm theo độ khớp hình
const Pads = (() => {
  const INK = '#17171a', GRID = '#e9c9c4';
  let data = null; // chữ -> { strokes, medians, radStrokes }
  const load = () => data ||= fetch('strokes.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(a => new Map(a.map(x => [x.c, { strokes: x.s, medians: x.m, radStrokes: x.r }]))).catch(e => { data = null; throw e; });
  const size = box => Math.min(300, box.parentElement.clientWidth);

  /* ----- Chữ Hán. mode: anim | trace | free ----- */
  async function zh(box, ch, mode, done, red) {
    const map = await load(); if (!box.isConnected) return null;
    const c = map.get(ch), S = size(box), n = c.strokes.length;
    box.style.width = box.style.height = S + 'px';
    box.innerHTML = `<svg class="gl" viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0H100V100H0ZM50 0V100M0 50H100M0 0L100 100M100 0L0 100" fill="none" stroke="${GRID}" stroke-width=".6" stroke-dasharray="3 2"/></svg><div class="hz"></div>`;
    const w = HanziWriter.create(box.querySelector('.hz'), ch, { width: S, height: S, padding: 16, strokeColor: INK, radicalColor: red ? '#d42a1c' : null, outlineColor: '#d8d3cb', drawingColor: INK, drawingWidth: 12,
      highlightColor: '#d42a1c', showCharacter: false, showOutline: mode !== 'free', strokeAnimationSpeed: 1.1, delayBetweenStrokes: 220, charDataLoader: (_, ok) => ok(c) });
    if (mode === 'anim') w.animateCharacter();
    else w.quiz({ leniency: 1.2, showHintAfterMisses: mode === 'free' ? 3 : 1, highlightOnComplete: true, onComplete: s => box.isConnected && done({ ok: s.totalMistakes <= 1 + Math.floor(n / 4), miss: s.totalMistakes, n }) });
    return { n, replay: () => w.animateCharacter(), reveal: () => { w.cancelQuiz(); w.animateCharacter(); } };
  }

  /* ----- Chữ Nga viết tay ----- */
  const FONT = '"Marck Script"', N = 96;
  const ready = () => document.fonts.load(`100px ${FONT}`, 'т');
  // vẽ chữ mẫu cỡ S vào ctx, trả về khung bao
  function glyph(ctx, ch, S, color) {
    ctx.font = `100px ${FONT}`; const m = ctx.measureText(ch), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const k = S * .62 / Math.max(w, h), x = (S - w * k) / 2 + m.actualBoundingBoxLeft * k, y = (S - h * k) / 2 + m.actualBoundingBoxAscent * k;
    ctx.font = `${100 * k}px ${FONT}`; ctx.fillStyle = color; ctx.fillText(ch, x, y); return { base: y, x0: (S - w * k) / 2, y0: (S - h * k) / 2, w: w * k, h: h * k };
  }
  function dist(mask) { // khoảng cách gần đúng tới ô có mực
    const d = Float32Array.from(mask, v => v ? 0 : 1e3), g = (i, x, y) => x >= 0 && y >= 0 && x < N && y < N ? d[y * N + x] : 1e3;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; d[i] = Math.min(d[i], g(i, x - 1, y) + 1, g(i, x, y - 1) + 1, g(i, x - 1, y - 1) + 1.41, g(i, x + 1, y - 1) + 1.41); }
    for (let y = N; y--;) for (let x = N; x--;) { const i = y * N + x; d[i] = Math.min(d[i], g(i, x + 1, y) + 1, g(i, x, y + 1) + 1, g(i, x + 1, y + 1) + 1.41, g(i, x - 1, y + 1) + 1.41); }
    return d; }
  const mk = f => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }), r = f(x), p = x.getImageData(0, 0, N, N).data; return { r, m: Uint8Array.from({ length: N * N }, (_, i) => p[i * 4 + 3] > 100 ? 1 : 0) }; };
  const cache = {}; const ref = ch => cache[ch] ||= (() => { const g = mk(x => glyph(x, ch, N, '#000')); return { ...g, d: dist(g.m) }; })();
  const LETTERS = [...'абвгдеёжзийклмнопрстуфхцчшщъыьэюя'];
  // Độ lệch trung bình giữa nét viết và chữ mẫu, tính bằng ô trên lưới 96x96. free: co giãn nét viết về khung chữ mẫu trước khi so
  function compare(strokes, ch, free) {
    const R = ref(ch), b = R.r; let f = ([x, y]) => [x * N, y * N], squash = 1;
    if (free) { const pts = strokes.flat(), xs = pts.map(p => p[0] * N), ys = pts.map(p => p[1] * N), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(2, Math.max(...xs) - x0), h = Math.max(2, Math.max(...ys) - y0), pad = 3, sx = (b.w - pad) / w, sy = (b.h - pad) / h;
      squash = Math.max(sx, sy) / Math.min(sx, sy); f = ([x, y]) => [b.x0 + pad / 2 + (x * N - x0) * sx, b.y0 + pad / 2 + (y * N - y0) * sy]; }
    let len = 0; const S = strokes.map(s => s.map(f)); S.forEach(s => s.forEach((p, i) => { if (i) len += Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]); }));
    const ink = mk(x => { x.lineWidth = 4; x.lineCap = x.lineJoin = 'round'; for (const s of S) { x.beginPath(); s.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); if (s.length === 1) x.lineTo(s[0][0] + .1, s[0][1]); x.stroke(); } }), D = dist(ink.m);
    let g = 0, gc = 0, gd = 0, k = 0, kc = 0, kd = 0;
    for (let i = 0; i < N * N; i++) { if (R.m[i]) { g++; gc += D[i] <= 5; gd += Math.min(D[i], 20); } if (ink.m[i]) { k++; kc += R.d[i] <= 5; kd += Math.min(R.d[i], 20); } }
    return { cov: gc / g, pre: kc / k, much: len / (g / 5), off: (gd / g + kd / k) / 2 + 4 * Math.log(squash) };
  }
  // Tự viết: chữ phải đủ giống mẫu và không giống chữ cái khác hơn hẳn
  function score(strokes, ch, free) {
    if (strokes.flat().length < 4) return { ok: false };
    const r = compare(strokes, ch, free); if (!free) return { ...r, ok: r.cov >= .84 && r.pre >= .8 && r.much < 2.6 };
    const best = Math.min(...LETTERS.filter(c => c !== ch).map(c => compare(strokes, c, true).off));
    return { ...r, best, ok: r.off <= 4.2 && r.off <= best * 1.2 + .25 && r.much < 2.6 };
  }
  async function ru(box, ch, mode, done) {
    await ready(); if (!box.isConnected) return null;
    const S = size(box), q = Math.min(3, devicePixelRatio || 1), c = document.createElement('canvas'); box.style.width = box.style.height = S + 'px'; c.width = c.height = S * q; c.setAttribute('aria-label', 'Khung viết'); box.replaceChildren(c);
    const x = c.getContext('2d'); x.scale(q, q); let strokes = [], cur = null, over = false;
    const draw = () => { x.clearRect(0, 0, S, S); const t = document.createElement('canvas').getContext('2d'), base = glyph(t, ch, S, '#000').base;
      x.strokeStyle = GRID; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, base); x.lineTo(S, base); x.stroke();
      if (mode === 'trace') glyph(x, ch, S, '#c3cff3');
      x.strokeStyle = INK; x.lineWidth = S * .03; x.lineCap = x.lineJoin = 'round'; for (const s of strokes) { x.beginPath(); s.forEach((p, i) => i ? x.lineTo(p[0] * S, p[1] * S) : x.moveTo(p[0] * S, p[1] * S)); if (s.length === 1) x.lineTo(s[0][0] * S + .1, s[0][1] * S); x.stroke(); }
      if (over && mode === 'free') { x.globalAlpha = .45; glyph(x, ch, S, '#1745cf'); x.globalAlpha = 1; } };
    const at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    c.onpointerdown = e => { if (over) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch {} cur = [at(e)]; strokes.push(cur); draw(); };
    c.onpointermove = e => { if (!cur) return; for (const v of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) cur.push(at(v)); draw(); };
    c.onpointerup = c.onpointercancel = () => cur = null; draw();
    return { undo: () => { if (!over) { strokes.pop(); draw(); } }, clear: () => { strokes = []; over = false; draw(); }, judge: () => { if (over || !strokes.length) return false; const r = score(strokes, ch, mode === 'free'); if (mode === 'free' || r.ok) over = true; draw(); done(r); return true; }, reveal: () => { over = true; mode = 'free'; draw(); } };
  }
  return { zh, ru, score, ready, load };
})();

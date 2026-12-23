import { CONFIG } from '../config.js';
import { loadLanguageData } from '../core/loader.js';

const { hanzi, pad } = CONFIG;
const GRID_PATH = 'M0 0H100V100H0ZM50 0V100M0 50H100M0 0L100 100M100 0L0 100';
let strokes = null;

/** Dữ liệu nét khá nặng nên chỉ tải khi cần viết. Tải hỏng thì lần sau thử lại. */
function loadStrokes() {
  strokes ??= loadLanguageData('zh', { list: 'strokes.json' })
    .then(({ list }) => new Map(list.map(entry => [entry.c, { strokes: entry.s, medians: entry.m, radStrokes: entry.r }])))
    .catch(error => { strokes = null; throw error; });
  return strokes;
}

/**
 * Khung viết chữ Hán, chấm từng nét. mode: 'watch' | 'trace' | 'recall'.
 * onDone nhận { correct, misses, strokes }.
 */
export async function createHanziPad(box, { character, mode, accent, isPart = false, onDone }) {
  const data = (await loadStrokes()).get(character);
  if (!box.isConnected) return null;
  const size = Math.min(pad.maxSize, box.parentElement.clientWidth);
  box.style.width = box.style.height = `${size}px`;
  box.innerHTML = `<svg class="pad-grid" viewBox="0 0 100 100" aria-hidden="true"><path d="${GRID_PATH}" fill="none" stroke="${pad.grid}" stroke-width=".6" stroke-dasharray="3 2"/></svg><div class="pad-strokes"></div>`;
  const writer = globalThis.HanziWriter.create(box.querySelector('.pad-strokes'), character, {
    width: size, height: size, padding: hanzi.padding,
    strokeColor: pad.ink, drawingColor: pad.ink, drawingWidth: hanzi.strokeWidth,
    radicalColor: isPart ? accent : null, highlightColor: accent, outlineColor: hanzi.outline,
    showCharacter: false, showOutline: mode !== 'recall',
    strokeAnimationSpeed: hanzi.speed, delayBetweenStrokes: hanzi.delay,
    charDataLoader: (_, onLoad) => onLoad(data),
  });
  const count = data.strokes.length;
  if (mode === 'watch') {
    writer.animateCharacter();
  } else {
    writer.quiz({
      leniency: hanzi.leniency, showHintAfterMisses: hanzi.hintAfter[mode], highlightOnComplete: true,
      onComplete: ({ totalMistakes }) => {
        if (box.isConnected) onDone({ correct: totalMistakes <= 1 + Math.floor(count / hanzi.strokesPerMiss), misses: totalMistakes, strokes: count });
      },
    });
  }
  return {
    replay: () => writer.animateCharacter(),
    reveal: () => { writer.cancelQuiz(); writer.animateCharacter(); },
  };
}

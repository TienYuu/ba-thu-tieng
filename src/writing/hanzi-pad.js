import { CONFIG } from '../config.js';
import { loadText, urlOf } from '../core/loader.js';
import { fitPad } from './pad-size.js';

const { hanzi, pad } = CONFIG;
const GRID_PATH = 'M0 0H100V100H0ZM50 0V100M0 50H100M0 0L100 100M100 0L0 100';
const resources = new Map();

const loadScript = path => new Promise((resolve, reject) => {
  const script = document.createElement('script');
  Object.assign(script, { src: urlOf(path), onload: resolve, onerror: () => reject(new Error(path)) });
  document.head.append(script);
});

/** Thư viện và dữ liệu nét khá nặng nên chỉ tải khi cần viết. Tải hỏng thì lần sau thử lại. */
function loadResources(lang) {
  if (!resources.has(lang)) {
    resources.set(lang, Promise.all([loadText(`${CONFIG.paths.data}${lang}/strokes.json`), globalThis.HanziWriter ?? loadScript(CONFIG.paths.hanziWriter)])
      .then(([text]) => text)
      .catch(error => { resources.delete(lang); throw error; }));
  }
  return resources.get(lang);
}

/** File nét chữ có mỗi chữ một dòng. Chỉ đọc dòng cần dùng, vì đọc cả file làm máy yếu bị khựng. */
function findCharacter(text, character) {
  const start = text.indexOf(`{"c":"${character}"`);
  const line = text.slice(start, text.indexOf('\n', start)).replace(/,$/, '');
  const { s: strokes, m: medians, r: radStrokes } = JSON.parse(line);
  return { strokes, medians, radStrokes };
}

/**
 * Khung viết chữ Hán và kana, chấm từng nét. mode: 'watch' | 'trace' | 'recall'.
 * strokesOf: mã ngôn ngữ có file nét chữ, vì cùng một chữ mà nét của Trung và Nhật có thể khác nhau.
 * onDone nhận { correct, misses, strokes }.
 */
export async function createHanziPad(box, { character, mode, accent, isPart = false, strokesOf = 'zh', onDone }) {
  const text = await loadResources(strokesOf);
  if (!box.isConnected) return null;
  const data = findCharacter(text, character);
  const size = fitPad(box);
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

import { CONFIG } from '../config.js';
import { hasItem } from '../core/catalog.js';
import { t } from '../core/i18n.js';
import { shuffle, stripStress } from '../core/util.js';

const PREFIX = 'bs-';
const END_MARKS = /\s*[.?!]+$/;
const INNER_STOP = /[.?!:;"]\s/;
const EDGE_MARKS = /[^\p{L}]+$/u;
const FIRST_PERSON = /^I\b/;

export const sentenceIdOf = wordId => PREFIX + wordId;

/** Tách câu thành các ô. Chữ Hán đã được tách sẵn trong dữ liệu. Chữ đầu câu viết thường để không lộ vị trí. */
function tilesOf(word, properNouns) {
  if (word.tiles) return word.tiles;
  const tiles = word.example.plain.replace(END_MARKS, '').split(' ');
  if (!properNouns.includes(tiles[0]) && !FIRST_PERSON.test(tiles[0])) tiles[0] = tiles[0][0].toLowerCase() + tiles[0].slice(1);
  return tiles;
}

/**
 * Bài ghép câu, làm từ câu ví dụ của một bộ từ.
 *   addsBaseForm: thêm dạng từ điển làm ô thừa khi trong câu từ đã đổi đuôi, để luyện chọn đúng dạng
 */
export function createSentences(vocabulary, { properNouns = [], addsBaseForm = false } = {}) {
  const { min, max } = CONFIG.sentences;
  const fits = word => {
    const count = tilesOf(word, properNouns).length;
    return count >= min && count <= max && !INNER_STOP.test(word.example.plain);
  };
  const words = vocabulary.words.filter(fits);

  function question({ data: word }) {
    const tiles = tilesOf(word, properNouns);
    const base = stripStress(word.text);
    const isInflected = addsBaseForm && !base.includes(' ') && !tiles.some(tile => tile.toLowerCase().replace(EDGE_MARKS, '') === base);
    return {
      type: 'build', prompt: t(isInflected ? 'ask.sentence.withExtra' : 'ask.sentence.order'), text: word.translation, say: word.example.plain,
      answer: tiles.join(' '), tiles: shuffle(isInflected ? [...tiles, base] : tiles), explanation: vocabulary.explain(word),
    };
  }
  const items = words.map(word => ({ id: sentenceIdOf(word.id), baseId: word.id, group: vocabulary.group, kind: 'sentence', data: word, skill: 'build' }));
  return { items, question };
}

/** Các bài ghép câu của những từ vừa học, để luyện ngay trong ngày. */
export const sentencesFor = wordIds => wordIds.map(sentenceIdOf).filter(hasItem).slice(0, CONFIG.plan.buildSentences);

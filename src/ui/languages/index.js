import { allLanguages, createQuestion } from '../../core/catalog.js';
import { describe } from '../../languages/describe.js';
import { listenButton } from '../components.js';
import { escape, rich } from '../markup.js';
import { createChineseScreen } from './zh.js';
import { createEnglishScreen } from './en.js';
import { createFrenchScreen } from './fr.js';
import { createJapaneseScreen } from './ja.js';
import { createRussianScreen } from './ru.js';

const FACTORIES = { zh: createChineseScreen, ru: createRussianScreen, en: createEnglishScreen, fr: createFrenchScreen, ja: createJapaneseScreen };
const screens = {};

export function createLanguageScreens() {
  for (const language of allLanguages()) screens[language.meta.id] = FACTORIES[language.meta.id](language);
  return screens;
}
/** Thẻ cho mục không có trang chi tiết riêng: câu, bản dịch và lời giải thích. */
function plainCard(item) {
  const { title } = describe(item);
  return `<div class="card ${item.lang}"><p class="strong" lang="${item.lang}">${escape(title)}</p>${listenButton(title, item.lang)}</div><p>${rich(createQuestion(item.id).explanation)}</p>`;
}
/** Thẻ chi tiết của một mục học, dạng HTML. */
export const detailOf = item => screens[item.lang].detail(item) ?? plainCard(item);
export const padFor = lang => screens[lang].pad;
export const writingFor = lang => screens[lang].writing;

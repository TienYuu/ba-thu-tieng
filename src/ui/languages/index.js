import { allLanguages } from '../../core/catalog.js';
import { createChineseScreen } from './zh.js';
import { createEnglishScreen } from './en.js';
import { createRussianScreen } from './ru.js';

const FACTORIES = { zh: createChineseScreen, ru: createRussianScreen, en: createEnglishScreen };
const screens = {};

export function createLanguageScreens() {
  for (const language of allLanguages()) screens[language.meta.id] = FACTORIES[language.meta.id](language);
  return screens;
}
/** Thẻ chi tiết của một mục học, dạng HTML. */
export const detailOf = item => screens[item.lang].detail(item);
export const padFor = lang => screens[lang].pad;
export const writingFor = lang => screens[lang].writing;

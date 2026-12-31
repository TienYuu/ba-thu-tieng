import { createChinese } from './zh.js';
import { createEnglish } from './en.js';
import { createFrench } from './fr.js';
import { createJapanese } from './ja.js';
import { createRussian } from './ru.js';

/** Muốn thêm ngôn ngữ: viết một file như zh.js, thêm vào đây và thêm màn hình trong ui/languages/index.js. */
export const LANGUAGE_FACTORIES = [createChinese, createRussian, createEnglish, createFrench, createJapanese];

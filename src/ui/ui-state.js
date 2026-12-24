import { CONFIG } from '../config.js';
import { ExamSession } from '../core/exam.js';
import { CardSession, QuizSession, WritingSession } from '../core/sessions.js';
import { ALL_LANGUAGES } from '../core/store.js';

/** Trạng thái chỉ của giao diện: thẻ đang mở, lựa chọn quiz, bài đang làm. Không ghi vào bộ nhớ. */
export const ui = {
  tabs: {},
  quizSetup: { lang: ALL_LANGUAGES, level: null, group: null, mode: 'choice', source: 'all', size: CONFIG.quiz.sizes[0] },
  quiz: null, cards: null, writing: null, exam: null,
  /** Hội thoại và bài đọc đang làm, theo khóa ngôn ngữ và mã bài. */
  lessons: {},
};
/** Không có bài nào đang làm dở, tải lại trang cũng không mất gì. */
export const isIdle = () => !ui.quiz && !ui.cards && !ui.writing && !Object.keys(ui.lessons).length;
/** Giá trị đang chọn của một nhóm thẻ. */
export const tab = (key, fallback) => ui.tabs[key] ?? fallback;

/** Bài học đang mở của từng ngôn ngữ, để nút quay lại ở trang ngữ pháp, hội thoại, bài đọc trở về đúng bài. */
const lessonKey = lang => `${lang}.lesson`;
export const enterLesson = (lang, hash) => { ui.tabs[lessonKey(lang)] = hash; };
export const leaveLesson = lang => { delete ui.tabs[lessonKey(lang)]; };
export const backOf = lang => ui.tabs[lessonKey(lang)] ?? lang;

const plain = value => (value ? JSON.parse(JSON.stringify(value)) : null);
export const snapshot = () => plain(ui);
export function restore(saved) {
  if (!saved?.tabs) return;
  Object.assign(ui, { tabs: saved.tabs, quizSetup: { ...ui.quizSetup, ...saved.quizSetup }, lessons: saved.lessons ?? {} });
  if (saved.exam) ui.exam = new ExamSession(saved.exam);
  if (saved.quiz) ui.quiz = QuizSession.restore(saved.quiz);
  if (saved.cards) ui.cards = new CardSession(saved.cards);
  if (saved.writing) ui.writing = new WritingSession({ ...saved.writing, result: undefined });
}

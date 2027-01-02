import { startLevel } from '../core/plan.js';
import { countSeen, unseen } from '../core/progress.js';
import { unique } from '../core/util.js';

/**
 * Lộ trình của một ngôn ngữ: các mức độ, mỗi mức gồm nhiều bài học. Nội dung nằm trong data/<mã>/levels.json:
 *   { levels: [{ id, name, summary, isDefault?, lessons: [{ id, name, items?, groups?, tenses?, grammar?, dialogues?, readings?, listenings? }] }] }
 *   items: mã mục học, groups: lấy mọi mục trắc nghiệm của nhóm, các phần còn lại là mã chủ điểm hoặc mã bài.
 * content: { meta, items, topics, tenses, tenseItems, dialogues, readings, listenings } đã được ngôn ngữ đó tạo ra.
 *   tenseItems(tense): mã các câu hỏi của một thì
 */
export function createPath(file, { meta, items, topics, tenses, tenseItems, dialogues, readings, listenings }) {
  const lang = meta.id;
  const byId = (list, id) => {
    const found = list?.find(entry => entry.id === id);
    if (!found) throw new Error(`Missing in levels.json: ${lang} ${id}`);
    return found;
  };
  const inGroups = groups => items.filter(item => item.skill === 'choice' && groups.includes(item.group)).map(item => item.id);
  const questionIds = entry => entry.questions.map(question => question.id);

  function buildLesson(lesson, level) {
    const cards = [...(lesson.items ?? []), ...inGroups(lesson.groups ?? [])];
    const pages = [
      ...(lesson.tenses ?? []).map(id => byId(tenses, id)).map(tense => ({ hash: `${lang}-${tense.id}`, name: tense.name, detail: tense.vietnamese ?? tense.summary, ids: tenseItems(tense) })),
      ...(lesson.grammar ?? []).map(id => byId(topics, id)).map(topic => ({ hash: `${lang}-grammar-${topic.id}`, name: topic.name, detail: topic.summary, ids: questionIds(topic) })),
    ];
    const talks = (lesson.dialogues ?? []).map(id => byId(dialogues?.list, id));
    const texts = (lesson.readings ?? []).map(id => byId(readings.list, id));
    const heard = (lesson.listenings ?? []).map(id => byId(listenings.list, id));
    const practice = [...talks.flatMap(talk => talk.lines.filter(line => line.id).map(line => line.id)), ...texts.flatMap(questionIds), ...heard.flatMap(questionIds)];
    const quizIds = [...cards, ...pages.flatMap(page => page.ids)];
    return { id: lesson.id, name: lesson.name, level, cards, pages, dialogues: talks, readings: texts, listenings: heard, quizIds, ids: unique([...quizIds, ...practice]) };
  }
  const levels = file.levels.map(({ lessons, ...info }) => {
    const level = { ...info };
    level.lessons = lessons.map(lesson => buildLesson(lesson, level));
    level.ids = unique(level.lessons.flatMap(lesson => lesson.ids));
    return level;
  });
  const lessons = levels.flatMap(level => level.lessons);

  /** Vị trí của từng mục trong lộ trình: { level: thứ tự của mức, order: thứ tự của mục }. */
  const places = new Map();
  levels.forEach((level, index) => level.ids.forEach(id => places.set(id, { level: index, order: places.size })));

  /** Mức mà kế hoạch mỗi ngày bắt đầu lấy mục mới: người học chọn, nếu chưa chọn thì theo isDefault hoặc mức đầu. */
  const start = () => levels.find(level => level.id === startLevel(lang)) ?? levels.find(level => level.isDefault) ?? levels[0];
  /** Các mức theo thứ tự học: từ mức bắt đầu trở lên, rồi mới quay về các mức thấp hơn. */
  function sequence() {
    const from = levels.indexOf(start());
    return [...levels.slice(from), ...levels.slice(0, from)];
  }
  const turnOf = id => (places.get(id).level - levels.indexOf(start()) + levels.length) % levels.length;
  const inOrder = ids => [...ids].sort((a, b) => turnOf(a) - turnOf(b) || places.get(a).order - places.get(b).order);

  return {
    levels, lessons, start, sequence, inOrder,
    levelOf: id => levels[places.get(id)?.level]?.id,
    /** Bài đầu tiên còn mục chưa học, undefined khi đã học hết. */
    currentLesson: () => sequence().flatMap(level => level.lessons).find(lesson => countSeen(lesson.ids) < lesson.ids.length),
    /** Chỉ giữ các mục không vượt quá mức của từ mới kế tiếp, để ngữ pháp không đi trước từ vựng. */
    withinReach(ids, wordIds) {
      const next = inOrder(unseen(wordIds))[0];
      return next ? ids.filter(id => turnOf(id) <= turnOf(next)) : ids;
    },
    /** Ghi mức vào từng mục học. Bài viết, gõ, ghép câu theo mức của mục gốc (baseId). */
    tag: list => list.map(item => ({ ...item, level: levels[(places.get(item.id) ?? places.get(item.baseId))?.level]?.id })),
  };
}

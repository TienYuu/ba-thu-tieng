import { choice } from './shared.js';

const READING = /\[.+?\]/g;

/**
 * Bài nghe dài: { listenings: [{ id, name, summary, speakers?, lines: [{ text?, who?, pinyin?, furigana?, translation }], questions }] }.
 * speakers: tên các vai, who là số thứ tự của vai đang nói. Bài một người nói thì không có hai trường này.
 * furigana: câu tiếng Nhật, sau mỗi cụm kanji có cách đọc trong [ ]. Có furigana thì không cần text.
 * Câu hỏi cần nghe cả bài nên không nằm trong lịch ôn (isReviewable: false).
 */
export function createListenings(file) {
  const list = file.listenings.map(listening => ({
    ...listening, lines: listening.lines.map(line => ({ ...line, text: line.text ?? line.furigana.replace(READING, '') })),
  }));
  const items = list.flatMap(listening => listening.questions.map(question => (
    { id: question.id, group: 'listening', kind: 'listening', skill: 'hear', isReviewable: false, data: { ...question, source: listening.name } })));
  const question = ({ data }) => choice(data.answer, data.distractors, {
    prompt: data.prompt, text: data.source, say: data.answer, explanation: data.explanation,
  });
  return { list, items, question };
}

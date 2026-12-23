import { CONFIG } from '../config.js';
import { countSeen, unseen } from '../core/progress.js';

/**
 * Vài câu ngữ pháp kèm theo mục mới mỗi ngày, theo thứ tự chủ điểm.
 * Người mới bắt đầu phải có một ít vốn từ trước, nếu không sẽ không hiểu câu.
 */
export function grammarFor(topics, wordItems) {
  if (countSeen(wordItems.map(item => item.id)) < CONFIG.plan.wordsBeforeGrammar) return [];
  return unseen(topics.flatMap(topic => topic.questions.map(question => question.id))).slice(0, CONFIG.plan.grammarQuestions);
}

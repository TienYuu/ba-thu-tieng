import { CONFIG } from '../config.js';
import { countSeen, unseen } from '../core/progress.js';

/**
 * Vài câu ngữ pháp kèm theo mục mới mỗi ngày, theo thứ tự trong lộ trình và không vượt mức của từ đang học.
 * Người mới bắt đầu phải có một ít vốn từ trước, nếu không sẽ không hiểu câu.
 */
export function grammarFor(path, topics, wordItems) {
  const wordIds = wordItems.map(item => item.id);
  if (countSeen(wordIds) < CONFIG.plan.wordsBeforeGrammar) return [];
  const ids = topics.flatMap(topic => topic.questions.map(question => question.id));
  return unseen(path.inOrder(path.withinReach(ids, wordIds))).slice(0, CONFIG.plan.grammarQuestions);
}

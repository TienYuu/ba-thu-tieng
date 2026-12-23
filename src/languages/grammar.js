import { t } from '../core/i18n.js';
import { shuffle } from '../core/util.js';
import { choice, dim, fillBlank, lines } from './shared.js';

/**
 * Câu hỏi điền chỗ trống theo chủ điểm, dùng chung cho mọi ngôn ngữ.
 * sources: [{ name, questions: [{ id, sentence, answer, distractors, explanation, translation?, pinyin? }] }]
 */
export const blankItems = (sources, groupOf) => sources.flatMap(source => source.questions.map(question => (
  { id: question.id, group: groupOf(source), kind: 'blank', data: { ...question, source: source.name }, skill: 'choice' })));

export const askBlank = layout => ({ data: question }) => choice(question.answer, shuffle(question.distractors), {
  layout, prompt: t('ask.blank'), text: question.sentence, hint: question.translation, say: fillBlank(question.sentence, question.answer),
  explanation: lines(t('explain.blank', question), question.pinyin, question.translation && dim(question.translation)),
});

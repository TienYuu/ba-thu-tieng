import { t } from '../core/i18n.js';
import { choice, dim, lines } from './shared.js';

/**
 * Hội thoại: { dialogues: [{ id, name, summary, lines }] }.
 * Câu có id là câu người học phải trả lời, câu đứng ngay trước nó là câu của người kia.
 */
export function createDialogues(file) {
  const items = file.dialogues.flatMap(dialogue => dialogue.lines.flatMap((line, i) => (line.id
    ? [{ id: line.id, group: 'dialogue', kind: 'reply', skill: 'choice', listenable: true, data: { ...line, partner: dialogue.lines[i - 1], source: dialogue.name } }] : [])));

  const question = ({ data: reply }, { listen } = {}) => choice(reply.text, reply.distractors, {
    prompt: t('ask.reply'), text: reply.partner.text, ...(listen && { audio: reply.partner.text }), say: reply.text,
    explanation: lines(`**${reply.text}**`, reply.pinyin, dim(reply.translation), reply.explanation),
  });
  return { list: file.dialogues, items, question };
}

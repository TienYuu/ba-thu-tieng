import { t } from '../core/i18n.js';
import { fillBlank } from './shared.js';

const word = data => ({ title: data.text, detail: data.meaning });
const byKind = {
  radical: data => ({ title: `${data.char} ${data.pinyin}`, detail: data.meaning }),
  pinyin: data => ({ title: `${data.char} ${data.pinyin}`, detail: data.meaning }),
  kana: data => ({ title: data.char, detail: data.sound }),
  kanji: data => ({ title: data.char, detail: `${data.meaning} (${data.hanviet})` }),
  verbForm: ({ verb, form }) => ({ title: verb.text, detail: form.name }),
  letter: data => ({ title: `${data.upper} ${data.lower}`, detail: data.sound }),
  sound: data => ({ title: data.spelling, detail: data.sound }),
  verb: ({ verb, tense }) => ({ title: verb.infinitive, detail: tense.name }),
  tenseUse: data => ({ title: data.name, detail: data.vietnamese }),
  blank: data => ({ title: fillBlank(data.sentence, data.answer), detail: data.translation ?? data.explanation }),
  sentence: data => ({ title: data.example.plain, detail: data.translation }),
  speech: data => ({ title: data.example.plain, detail: data.translation }),
  listening: data => ({ title: data.prompt, detail: data.answer }),
  reply: data => ({ title: data.text, detail: data.translation }),
};

/** Tên ngắn của một mục học, dùng cho danh sách có lẫn nhiều loại mục. */
export const describe = item => (byKind[item.kind] ?? word)(item.data);

/** Mục thuộc phần nào: chủ điểm hoặc hội thoại nếu có, còn lại là nhóm. Bài viết, gõ, ghép câu tách riêng. */
export function sectionOf(item, meta) {
  const name = item.data.source ?? meta.groups.find(group => group.id === item.group).name;
  return item.skill === 'choice' ? name : t('mistakes.skill', { name, skill: t(`skills.${item.skill}`) });
}

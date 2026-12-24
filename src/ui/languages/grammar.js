import { CONFIG } from '../../config.js';
import { t } from '../../core/i18n.js';
import { sample, shuffle } from '../../core/util.js';
import { accuracyText, bullets, button, header, page, row } from '../components.js';
import { rich } from '../markup.js';
import { startQuiz } from '../launch.js';
import { currentHash } from '../navigation.js';
import { backOf } from '../ui-state.js';

const PREFIX = 'grammar-';

/** Danh sách chủ điểm ngữ pháp và trang của từng chủ điểm, dùng chung cho mọi ngôn ngữ. */
export function grammarPages(language) {
  const { topics } = language;
  const { id: lang } = language.meta;
  const questionIds = topic => topic.questions.map(question => question.id);
  const options = back => ({ lang, back, isTest: true });

  const topicPage = topic => header({ lang, title: topic.name, subtitle: topic.summary, back: backOf(lang) })
    + page(bullets(topic.points.map(rich)) + button(t('grammar.quiz', { count: topic.questions.length }), { act: `${lang}.quizTopic`, value: topic.id }, { style: 'lang' }), lang);

  return {
    render: () => `${button(t('grammar.mixed', { count: CONFIG.batch.questionsPerTopic * topics.length }), { act: `${lang}.quizGrammar` }, { style: 'lang' })}
      <div>${topics.map(topic => row({ data: { go: `${lang}-${PREFIX}${topic.id}` }, title: topic.name, detail: topic.summary, side: accuracyText(questionIds(topic)) })).join('')}</div>`,
    /** Trang của một chủ điểm theo phần cuối địa chỉ, null nếu địa chỉ không phải chủ điểm. */
    route(param) {
      const topic = topics.find(entry => PREFIX + entry.id === param);
      return topic ? topicPage(topic) : null;
    },
    actions: {
      [`${lang}.quizGrammar`]: () => startQuiz(shuffle(topics.flatMap(topic => sample(questionIds(topic), CONFIG.batch.questionsPerTopic))), options(lang)),
      [`${lang}.quizTopic`]: ({ value }) => startQuiz(shuffle(questionIds(topics.find(topic => topic.id === value))), options(currentHash())),
    },
  };
}

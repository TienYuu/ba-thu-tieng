import { CONFIG } from '../../config.js';
import { getItem } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { setStartLevel } from '../../core/plan.js';
import { countSeen, stage, unseen } from '../../core/progress.js';
import { percent, sample } from '../../core/util.js';
import { describe } from '../../languages/describe.js';
import { speechFor } from '../../languages/speaking.js';
import { accuracyText, button, chipRow, header, page, progressBar, row } from '../components.js';
import { escape } from '../markup.js';
import { startCards, startQuiz, startSpeaking } from '../launch.js';
import { currentHash, refresh } from '../navigation.js';
import { toast } from '../toast.js';
import { enterLesson, leaveLesson, tab } from '../ui-state.js';

const PREFIX = 'lesson-';

/**
 * Lộ trình: chọn mức độ, danh sách bài học của mức đó và trang của từng bài. Dùng chung cho mọi ngôn ngữ.
 * practice: { dialogues, readings, listenings } là các trang hội thoại, bài đọc và bài nghe của ngôn ngữ, để vẽ danh sách của riêng một bài.
 */
export function pathPages(language, { dialogues, readings, listenings }) {
  const { path } = language;
  const { id: lang } = language.meta;
  const key = `${lang}.path`;
  const hashOf = lesson => `${lang}-${PREFIX}${lesson.id}`;
  const isDone = lesson => countSeen(lesson.ids) === lesson.ids.length;
  const progressText = ids => t('path.progress', { seen: countSeen(ids), total: ids.length });
  const stageName = { new: '', learning: t('common.learning'), mastered: t('common.mastered') };
  /** Mức đang xem: mức vừa chọn, nếu chưa chọn thì mức của bài đang học. */
  const shownLevel = () => path.levels.find(level => level.id === tab(key)) ?? path.currentLesson()?.level ?? path.start();

  function contentsOf(lesson) {
    return [
      lesson.cards.length && t('path.contents.items', { count: lesson.cards.length }),
      lesson.pages.length && t('path.contents.grammar'),
      lesson.dialogues.length && t('path.contents.dialogue'),
      lesson.readings.length && (lesson.cards.length ? t('path.contents.reading') : t('path.contents.works', { count: lesson.readings.length })),
      lesson.listenings.length && t('path.contents.listenings', { count: lesson.listenings.length }),
    ].filter(Boolean).join(', ');
  }
  const lessonRow = (lesson, i) => row({
    data: { go: hashOf(lesson) }, title: t('path.lesson', { index: i + 1, name: lesson.name }), detail: contentsOf(lesson),
    side: isDone(lesson) ? t('path.done') : `${countSeen(lesson.ids)}/${lesson.ids.length}`,
  });

  function levelPage() {
    const level = shownLevel();
    const next = level.lessons.find(lesson => !isDone(lesson));
    return `${chipRow(key, path.levels.map(({ id, name }) => ({ value: id, label: name })), level.id)}
      <div class="note"><div><h2>${escape(level.name)}</h2><p>${escape(level.summary)}</p></div>${progressBar(percent(countSeen(level.ids), level.ids.length))}<p class="dim">${progressText(level.ids)}</p></div>
      ${next ? button(t('path.continue', next), { go: hashOf(next) }, { style: 'lang' }) : ''}
      <div>${level.lessons.map(lessonRow).join('')}</div>
      ${level === path.start() ? `<p class="dim">${t('path.isStart')}</p>` : button(t('path.startHere'), { act: `${lang}.startHere`, value: level.id }, { style: 'outline' })}`;
  }

  const itemRow = id => {
    const item = getItem(id);
    const { title, detail } = describe(item);
    return row({ data: { act: 'showItem', value: id }, title, extra: item.data.pinyin && item.kind === 'word' ? item.data.pinyin : '', detail, side: stageName[stage(id)], large: Boolean(language.meta.isUnspaced) });
  };
  function lessonPage(lesson) {
    const waiting = Math.min(CONFIG.batch.vocabulary, unseen(lesson.cards).length);
    const next = path.lessons[path.lessons.indexOf(lesson) + 1];
    const part = (title, body) => `<h2>${title}</h2>${body}`;
    return header({ lang, title: lesson.name, subtitle: `${lesson.level.name}. ${progressText(lesson.ids)}`, back: lang, tabs: progressBar(percent(countSeen(lesson.ids), lesson.ids.length)) })
      + page(`${lesson.cards.length ? button(waiting ? t('path.learn', { count: waiting }) : t('common.allLearned'), { act: `${lang}.learnLesson`, value: lesson.id }, { style: 'lang', disabled: !waiting }) + button(t('path.quiz'), { act: `${lang}.quizLesson`, value: lesson.id }, { style: 'outline' }) : ''}${speechFor(lesson.cards).length ? button(t('path.speak'), { act: `${lang}.speakLesson`, value: lesson.id }, { style: 'outline', symbol: 'mic' }) : ''}
        ${lesson.pages.length ? part(t('path.grammar'), `<div>${lesson.pages.map(entry => row({ data: { go: entry.hash }, title: entry.name, detail: entry.detail, side: accuracyText(entry.ids) })).join('')}</div>`) : ''}
        ${lesson.dialogues.length ? part(t('path.dialogues'), dialogues.render(entry => lesson.dialogues.includes(entry))) : ''}
        ${lesson.readings.length ? part(t(lesson.cards.length ? 'path.readings' : 'path.works'), readings.render(entry => lesson.readings.some(({ id }) => id === entry.id))) : ''}
        ${lesson.listenings.length ? part(t('path.listenings'), listenings.render(entry => lesson.listenings.includes(entry))) : ''}
        ${lesson.cards.length ? part(t('path.items'), `<div class="list">${lesson.cards.map(itemRow).join('')}</div>`) : ''}
        ${next ? button(t('path.next', next), { go: hashOf(next) }, { style: 'outline' }) : ''}`, lang);
  }
  const find = id => path.lessons.find(lesson => lesson.id === id);

  return {
    subtitle: () => t('path.subtitle', { levels: path.levels.length, lessons: path.lessons.length }),
    render: levelPage,
    shownLevel,
    /** Trang của một bài theo phần cuối địa chỉ, null nếu địa chỉ không phải bài học. */
    route(param) {
      if (!param) leaveLesson(lang);
      const lesson = param?.startsWith(PREFIX) ? find(param.slice(PREFIX.length)) : null;
      if (!lesson) return null;
      enterLesson(lang, hashOf(lesson));
      return lessonPage(lesson);
    },
    actions: {
      [`${lang}.learnLesson`]: ({ value }) => startCards(unseen(find(value).cards).slice(0, CONFIG.batch.vocabulary), { lang, back: currentHash() }),
      [`${lang}.quizLesson`]: ({ value }) => startQuiz(sample(find(value).quizIds, CONFIG.batch.vocabularyQuiz), { lang, back: currentHash(), isTest: true }),
      [`${lang}.speakLesson`]: ({ value }) => startSpeaking(find(value).cards, { lang, back: currentHash() }),
      [`${lang}.startHere`]: ({ value }) => { setStartLevel(lang, value); refresh(); toast(t('path.changed', path.start())); },
    },
  };
}

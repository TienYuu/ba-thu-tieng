import { CONFIG } from '../../config.js';
import { allLanguages, findItems, getLanguage } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { canListen } from '../../core/listen.js';
import { enabledLanguages } from '../../core/plan.js';
import { isSeen, isWeak, weakItems } from '../../core/progress.js';
import { MODES } from '../../core/sessions.js';
import { ALL_LANGUAGES, store } from '../../core/store.js';
import { sample, shuffle } from '../../core/util.js';
import { button, chips, page } from '../components.js';
import { startQuiz } from '../launch.js';
import { refresh } from '../navigation.js';
import { toast } from '../toast.js';
import { ui } from '../ui-state.js';

const SOURCES = { all: () => true, seen: isSeen, weak: isWeak };
/** Mỗi dạng quiz lấy những mục nào. */
const FILTERS = { choice: { skill: 'choice' }, listen: { listenable: true }, speak: { skill: 'speak' }, write: { skill: ['draw', 'type'] }, build: { skill: 'build' }, mixed: { skill: ['choice', 'draw', 'type', 'build'] } };
const languageName = id => (id === ALL_LANGUAGES ? t('quiz.allLanguages') : getLanguage(id).meta.name);

const matching = (lang, { level, group, mode, source }) => findItems({ ...FILTERS[mode], lang, level: level ?? undefined, group: group ?? undefined }).filter(SOURCES[source]);

/** Trộn đều các ngôn ngữ đang học: lần lượt lấy mỗi bên một câu cho tới khi đủ. */
function mixLanguages(setup) {
  const chosen = enabledLanguages();
  const pools = (chosen.length ? chosen : allLanguages()).map(({ meta }) => shuffle(matching(meta.id, setup)));
  const ids = [];
  while (ids.length < setup.size && pools.some(pool => pool.length)) {
    for (const pool of pools) if (pool.length && ids.length < setup.size) ids.push(pool.pop());
  }
  return shuffle(ids);
}

function recentResults() {
  const recent = store.state.tests.slice(-CONFIG.quiz.recentResults).reverse();
  if (!recent.length) return '';
  return `<h2>${t('quiz.recent')}</h2><table>${recent.map(test => `<tr><td>${languageName(test.lang)}</td><td>${new Date(test.at).toLocaleDateString(CONFIG.dateLocale)}</td><td><b>${test.correct}/${test.total}</b></td></tr>`).join('')}</table>`;
}

export const quizSetupScreen = {
  render() {
    const setup = ui.quizSetup;
    const section = (title, options, key) => `<h3>${t(title)}</h3>${chips(options, setup[key], { act: 'setQuiz', key })}`;
    const groups = setup.lang === ALL_LANGUAGES ? [] : getLanguage(setup.lang).meta.groups;
    const levels = setup.lang === ALL_LANGUAGES ? [] : getLanguage(setup.lang).path.levels;
    const weak = weakItems().length;
    return page(`<h1>${t('quiz.title')}</h1>${weak ? button(t('mistakes.open', { count: weak }), { go: 'mistakes' }, { style: 'outline' }) : ''}
      ${section('quiz.language', [ALL_LANGUAGES, ...allLanguages().map(({ meta }) => meta.id)].map(id => ({ value: id, label: languageName(id) })), 'lang')}
      ${levels.length ? section('quiz.level', [{ value: null, label: t('common.all') }, ...levels.map(level => ({ value: level.id, label: level.name }))], 'level') : ''}
      ${groups.length ? section('quiz.part', [{ value: null, label: t('common.all') }, ...groups.map(group => ({ value: group.id, label: group.name }))], 'group') : ''}
      ${section('quiz.mode', MODES.map(mode => ({ value: mode, label: t(`quiz.modes.${mode}`) })), 'mode')}
      ${section('quiz.source', Object.keys(SOURCES).map(source => ({ value: source, label: t(`quiz.sources.${source}`) })), 'source')}
      ${section('quiz.size', CONFIG.quiz.sizes.map(size => ({ value: size, label: size })), 'size')}
      ${button(t('quiz.start'), { act: 'beginQuiz' })}${recentResults()}`);
  },
  actions: {
    setQuiz({ key, value }) {
      ui.quizSetup[key] = value === '' ? null : key === 'size' ? Number(value) : value;
      if (key === 'lang') Object.assign(ui.quizSetup, { level: null, group: null });
      refresh();
    },
    beginQuiz() {
      const setup = ui.quizSetup;
      if (setup.mode === 'speak' && !canListen()) return toast(t('speaking.problems.unsupported'));
      const ids = setup.lang === ALL_LANGUAGES ? mixLanguages(setup) : sample(matching(setup.lang, setup), setup.size);
      startQuiz(ids, { lang: setup.lang, back: 'quiz', isTest: true, mode: setup.mode });
    },
  },
};

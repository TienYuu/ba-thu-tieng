import { getItem, hasItem } from '../core/catalog.js';
import { t } from '../core/i18n.js';
import { button, page } from './components.js';
import { stopPlaying } from '../core/speech.js';
import { speechFor } from '../languages/speaking.js';
import { icon } from './icons.js';
import { createLanguageScreens, detailOf } from './languages/index.js';
import { startSpeaking, startWriting } from './launch.js';
import { turnOffMic } from './mic.js';
import { currentHash, currentRoute, onNavigate, refresh } from './navigation.js';
import { padActions } from './pad.js';
import { say } from './say.js';
import { cardsScreen } from './screens/cards.js';
import { examScreen } from './screens/exam.js';
import { homeScreen } from './screens/home.js';
import { mistakesScreen } from './screens/mistakes.js';
import { planScreen } from './screens/plan.js';
import { quizRunScreen } from './screens/quiz-run.js';
import { quizSetupScreen } from './screens/quiz-setup.js';
import { statsScreen } from './screens/stats.js';
import { writingScreen } from './screens/writing.js';
import { ui } from './ui-state.js';

const NAVIGATION = ['home', 'quiz', 'stats'];
const byId = id => document.getElementById(id);

function showItem(id) {
  const item = getItem(id);
  const dialog = byId('dialog');
  dialog.className = item.lang;
  const write = `w${id}`;
  dialog.innerHTML = page(`${detailOf(item)}${hasItem(write) ? button(t('writing.practice'), { act: 'writeItem', value: write }, { style: 'lang' }) : ''}${speechFor([id]).length ? button(t('speaking.practice'), { act: 'speakItem', value: id }, { style: 'outline', symbol: 'mic' }) : ''}${button(t('common.close'), { act: 'closeDialog' }, { style: 'outline' })}`);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

/** Hành động dùng ở nhiều màn hình. */
const sharedActions = {
  tab: ({ key, value }) => { ui.tabs[key] = value; refresh(); scrollTo(0, 0); },
  showItem: ({ value }) => showItem(value),
  writeItem: ({ value }) => startWriting([value], { back: getItem(value).lang }),
  speakItem: ({ value }) => startSpeaking([value], { lang: getItem(value).lang, back: currentHash() }),
  closeDialog: () => byId('dialog').close(),
  ...padActions,
};

/** Kéo lựa chọn đang bật vào giữa hàng cuộn ngang, vì hàng được vẽ lại mỗi lần chọn. */
function showSelected() {
  for (const scroller of document.querySelectorAll('.scroller')) {
    const selected = scroller.querySelector('[aria-pressed=true]');
    if (selected) scroller.scrollLeft = selected.offsetLeft - (scroller.clientWidth - selected.offsetWidth) / 2;
  }
}

export function createApp() {
  const languageScreens = createLanguageScreens();
  const screens = { home: homeScreen, plan: planScreen, quiz: quizSetupScreen, run: quizRunScreen, cards: cardsScreen, write: writingScreen, exam: examScreen, mistakes: mistakesScreen, stats: statsScreen, ...languageScreens };
  const actions = Object.assign({}, sharedActions, ...Object.values(screens).map(screen => screen.actions));
  const inputs = Object.assign({}, ...Object.values(screens).map(screen => screen.inputs ?? {}));
  const active = () => screens[currentRoute().name] ?? homeScreen;

  function render() {
    const { name, param } = currentRoute();
    const screen = active();
    byId('app').innerHTML = screen.render(param);
    const nav = byId('nav');
    nav.hidden = Boolean(screen.hidesNavigation?.());
    const section = NAVIGATION.includes(name) ? name : NAVIGATION[0];
    nav.innerHTML = `<div>${NAVIGATION.map(id => `<a href="#${id}"${id === section ? ' aria-current="page"' : ''}><i>${icon(id)}</i>${t(`nav.${id}`)}</a>`).join('')}</div>`;
    showSelected();
    screen.mount?.();
  }

  document.addEventListener('click', event => {
    if (event.target === byId('dialog')) return byId('dialog').close();
    const target = event.target.closest('button');
    if (!target) return;
    const { act, go: hash, say: text, speech, slow, ...data } = target.dataset;
    if (text) say(text, speech, { slow: Boolean(slow) });
    else if (hash) location.hash === `#${hash}` ? render() : (location.hash = hash);
    else if (act) actions[act](data);
  });
  document.addEventListener('input', event => inputs[event.target.id]?.(event.target.value));
  document.addEventListener('keydown', event => active().onKey?.(event));
  window.addEventListener('hashchange', () => {
    turnOffMic();
    stopPlaying();
    if (byId('dialog').open) byId('dialog').close();
    render();
    scrollTo(0, 0);
  });
  onNavigate(render);
  render();
}

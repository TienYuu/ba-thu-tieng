import { t } from '../../core/i18n.js';
import { shuffle } from '../../core/util.js';
import { button, dock, header, iconButton, page, progressBar } from '../components.js';
import { listenSwipe } from '../feedback.js';
import { detailOf } from '../languages/index.js';
import { startQuiz } from '../launch.js';
import { refresh } from '../navigation.js';
import { percent } from '../../core/util.js';
import { ui } from '../ui-state.js';
import { homeScreen } from './home.js';

export const cardsScreen = {
  hidesNavigation: () => Boolean(ui.cards),
  render() {
    const session = ui.cards;
    if (!session) return homeScreen.render();
    const { index, ids, lang, back, isLast, item } = session;
    return header({ lang, title: t('cards.title', { index: index + 1, total: ids.length }), back, tabs: progressBar(percent(index + 1, ids.length)) })
      + `<div id="card">${page(detailOf(item), lang)}</div>`
      + dock(iconButton('back', t('cards.previous'), { act: 'previousCard' }, { disabled: !index }) + button(t(isLast ? 'cards.quiz' : 'cards.next'), { act: 'nextCard' }, { style: 'lang' }), { lang });
  },
  mount() {
    const card = document.getElementById('card');
    if (card) listenSwipe(card, direction => cardsScreen.actions[direction > 0 ? 'nextCard' : 'previousCard']());
  },
  actions: {
    previousCard() {
      if (!ui.cards.index) return;
      ui.cards.index -= 1;
      refresh();
      scrollTo(0, 0);
    },
    nextCard() {
      const { ids, extra, lang, back, step, isLast } = ui.cards;
      if (isLast) return startQuiz([...shuffle(ids), ...shuffle([...ids, ...extra])], { lang, back, step, mode: 'mixed' });
      ui.cards.index += 1;
      refresh();
      scrollTo(0, 0);
    },
  },
};

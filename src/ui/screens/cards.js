import { t } from '../../core/i18n.js';
import { shuffle } from '../../core/util.js';
import { button, header, page } from '../components.js';
import { detailOf } from '../languages/index.js';
import { startQuiz } from '../launch.js';
import { refresh } from '../navigation.js';
import { ui } from '../ui-state.js';
import { homeScreen } from './home.js';

export const cardsScreen = {
  render() {
    const session = ui.cards;
    if (!session) return homeScreen.render();
    return header({ lang: session.lang, title: t('cards.title', { index: session.index + 1, total: session.ids.length }), back: session.back })
      + page(`${detailOf(session.item)}<div class="row">${button(t('cards.previous'), { act: 'previousCard' }, { style: 'outline', disabled: !session.index })}${button(t(session.isLast ? 'cards.quiz' : 'cards.next'), { act: 'nextCard' }, { style: 'lang' })}</div>`, session.lang);
  },
  actions: {
    previousCard: () => { ui.cards.index -= 1; refresh(); },
    nextCard() {
      const { ids, extra, lang, back, step, isLast } = ui.cards;
      if (isLast) return startQuiz([...shuffle(ids), ...shuffle([...ids, ...extra])], { lang, back, step, mode: 'mixed' });
      ui.cards.index += 1;
      refresh();
      scrollTo(0, 0);
    },
  },
};

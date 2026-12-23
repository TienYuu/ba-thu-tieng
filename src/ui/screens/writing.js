import { t } from '../../core/i18n.js';
import { percent } from '../../core/util.js';
import { button, chips, dock, header, page, progressBar, segments } from '../components.js';
import { isGuarded } from '../feedback.js';
import { padFor, writingFor } from '../languages/index.js';
import { escape } from '../markup.js';
import { go, refresh } from '../navigation.js';
import { inkButtons, mountPad, padBox, padReveal, recallMessage, showFeedback } from '../pad.js';
import { toast } from '../toast.js';
import { ui } from '../ui-state.js';
import { homeScreen } from './home.js';

const stageButton = (label, stage, style) => button(label, { act: 'setStage', value: stage }, { style });

function buttons(stages, index, isAutomatic) {
  const { mode } = stages[index];
  if (mode === 'watch') return stageButton(t('writing.traceNow'), index + 1, 'lang');
  if (!isAutomatic) return inkButtons();
  return mode === 'recall' ? button(t('writing.giveUp'), { act: 'giveUpWriting' }, { style: 'outline' })
    : stageButton(t('writing.again'), index, 'outline') + stageButton(t('writing.recallNow'), index + 1, 'lang');
}

function finishStage(result) {
  const { item, stage: index } = ui.writing;
  const { isAutomatic } = padFor(item.lang);
  if (writingFor(item.lang).stages(item)[index].mode === 'recall') return settle(result.correct, recallMessage(result, isAutomatic), !isAutomatic && !result.correct);
  const passed = isAutomatic || result.correct;
  const text = isAutomatic ? `${result.misses ? `${t('writing.missesShort', result)} ` : ''}${t('writing.tryRecall')}` : !passed ? t('writing.traceTip') : result.inOrder ? '' : t('writing.orderDiffers');
  showFeedback({
    title: t(isAutomatic ? 'writing.traced' : passed ? 'writing.matches' : 'writing.noMatch', result), text, tone: passed ? 'right' : '',
    actions: passed ? stageButton(t('writing.again'), index, 'outline') + stageButton(t('writing.nextStage'), index + 1, 'solid') : inkButtons(),
  });
}
function settle(correct, text, canAppeal) {
  ui.writing.result = correct;
  showFeedback({
    title: t(correct ? 'quiz.right' : 'quiz.wrong'), text, tone: correct ? 'right' : 'wrong',
    actions: stageButton(t('writing.again'), ui.writing.stage, 'outline')
      + (canAppeal ? button(t('writing.appeal'), { act: 'appealWriting' }, { style: 'outline' }) : '')
      + button(t('common.next'), { act: 'nextCharacter' }, { id: 'next' }),
  });
}

export const writingScreen = {
  hidesNavigation: () => Boolean(ui.writing),
  render() {
    const session = ui.writing;
    if (!session) return homeScreen.render();
    const { item, stage: index, form, ids, back } = session;
    const guide = writingFor(item.lang);
    const stages = guide.stages(item);
    const stage = stages[index];
    const forms = stage.mode === 'recall' ? [] : guide.forms(item);
    const tip = guide.tip(item, stage);
    const position = ids.length > 1 ? t('writing.position', { index: session.index + 1, total: ids.length }) : '';
    return header({ lang: item.lang, title: guide.title(item, stage, form), subtitle: position, back, tabs: ids.length > 1 ? progressBar(percent(session.index, ids.length)) : '' })
      + page(`${segments(stages.map((entry, value) => ({ value, label: entry.label })), index, { act: 'setStage' })}${padBox()}${tip ? `<p class="center-text">${escape(tip)}</p>` : ''}
        ${forms.length > 1 ? `<p class="dim">${t('writing.otherForms')}</p>${chips(forms.map(value => ({ value, label: value })), form ?? forms[0], { act: 'setForm' }, { className: 'large', lang: item.lang })}` : ''}`, item.lang)
      + dock(buttons(stages, index, padFor(item.lang).isAutomatic), { lang: item.lang });
  },
  mount() {
    if (!ui.writing) return;
    const { item, stage: index, form } = ui.writing;
    const guide = writingFor(item.lang);
    const stage = guide.stages(item)[index];
    const main = guide.character(item, stage);
    const character = stage.mode === 'recall' ? main : form ?? main;
    mountPad({ lang: item.lang, character, mode: stage.mode, isPart: character !== main, onDone: finishStage });
  },
  actions: {
    setStage: ({ value }) => { if (isGuarded()) return; Object.assign(ui.writing, { stage: Number(value), result: undefined }); refresh(); scrollTo(0, 0); },
    setForm: ({ value }) => { Object.assign(ui.writing, { form: value, stage: 0 }); refresh(); scrollTo(0, 0); },
    giveUpWriting: () => { if (padReveal()) settle(false, `${t('writing.watchAgain')} ${t('writing.comesBack')}`, false); },
    appealWriting: () => { ui.writing.result = true; writingScreen.actions.nextCharacter(); },
    nextCharacter() {
      if (ui.writing.advance()) { refresh(); return scrollTo(0, 0); }
      const { ids, back } = ui.writing;
      ui.writing = null;
      toast(t('writing.finished', { count: ids.length }));
      go(back);
    },
  },
};

import { t } from '../../core/i18n.js';
import { button, chips, page } from '../components.js';
import { padFor, writingFor } from '../languages/index.js';
import { escape } from '../markup.js';
import { go, refresh } from '../navigation.js';
import { actionRow, feedbackBox, inkButtons, mountPad, padBox, padReveal, recallMessage, showFeedback } from '../pad.js';
import { toast } from '../toast.js';
import { ui } from '../ui-state.js';
import { homeScreen } from './home.js';

const stageButton = (label, stage, style) => button(label, { act: 'setStage', value: stage }, { style });

function buttons(stage, index, isAutomatic) {
  if (!isAutomatic) return inkButtons();
  if (stage.mode === 'watch') return button(t('writing.replay'), { act: 'replay' }, { style: 'outline' }) + stageButton(t('writing.traceNow'), index + 1, 'lang');
  return stageButton(t('writing.again'), index, 'outline')
    + (stage.mode === 'recall' ? button(t('writing.giveUp'), { act: 'giveUpWriting' }, { style: 'outline' }) : stageButton(t('writing.recallNow'), index + 1, 'lang'));
}

function finishStage(result) {
  const { item, stage: index } = ui.writing;
  const { isAutomatic } = padFor(item.lang);
  const isRecall = writingFor(item.lang).stages(item)[index].mode === 'recall';
  const again = stageButton(t('writing.again'), index, 'outline');
  if (isRecall) return settle(result.correct, recallMessage(result, isAutomatic), !isAutomatic && !result.correct);
  const passed = isAutomatic || result.correct;
  const text = isAutomatic ? `${result.misses ? `${t('writing.missesShort', result)} ` : ''}${t('writing.tryRecall')}` : passed ? '' : t('writing.traceTip');
  showFeedback({
    title: t(isAutomatic ? 'writing.traced' : passed ? 'writing.matches' : 'writing.noMatch', result), text,
    actions: passed ? again + stageButton(t('writing.nextStage'), index + 1, 'lang') : inkButtons(),
  });
}
function settle(correct, text, canAppeal) {
  ui.writing.result = correct;
  showFeedback({
    title: t(correct ? 'quiz.right' : 'quiz.wrong'), text,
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
    const { isAutomatic } = padFor(item.lang);
    const stages = guide.stages(item);
    const stage = stages[index];
    const forms = stage.mode === 'recall' ? [] : guide.forms(item);
    const tip = guide.tip(item, stage);
    return `<header class="head tight ${item.lang}"><div class="row between"><button data-go="${back}">${t('quiz.exit')}</button><span>${ids.length > 1 ? t('writing.position', { index: session.index + 1, total: ids.length }) : ''}</span></div>
      <h2>${escape(guide.title(item, stage, form))}</h2></header>
      ${page(`${chips(stages.map((entry, value) => ({ value, label: entry.label })), index, { act: 'setStage' })}${padBox()}${feedbackBox(tip ? `<p>${escape(tip)}</p>` : '')}${actionRow(buttons(stage, index, isAutomatic))}
        ${forms.length > 1 ? `<p class="dim">${t('writing.otherForms')}</p>${chips(forms.map(value => ({ value, label: value })), form ?? forms[0], { act: 'setForm' }, { className: 'large', lang: item.lang })}` : ''}`, item.lang)}`;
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
    setStage: ({ value }) => { Object.assign(ui.writing, { stage: Number(value), result: undefined }); refresh(); scrollTo(0, 0); },
    setForm: ({ value }) => { Object.assign(ui.writing, { form: value, stage: 0 }); refresh(); },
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

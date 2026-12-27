import { createQuestion } from '../../core/catalog.js';
import { CONFIG } from '../../config.js';
import { t } from '../../core/i18n.js';
import { canListen } from '../../core/listen.js';
import { recordAnswer } from '../../core/progress.js';
import { accuracyText, button, header, link, listenIcon, page, row } from '../components.js';
import { buzz, guardTaps, isGuarded } from '../feedback.js';
import { dataset, escape, rich } from '../markup.js';
import { micPanel, turnOnMic } from '../mic.js';
import { refresh } from '../navigation.js';
import { toast } from '../toast.js';
import { say } from '../say.js';
import { splitWords } from '../../languages/speaking.js';
import { backOf, ui } from '../ui-state.js';

const PREFIX = 'dialogue-';

/** Hội thoại: nghe câu của người kia, chọn câu trả lời, rồi tới lượt tiếp theo. */
export function dialoguePages(language) {
  const { list } = language.dialogues;
  const { id: lang, speech } = language.meta;
  const key = dialogue => `${lang}.${PREFIX}${dialogue.id}`;
  const find = id => list.find(dialogue => dialogue.id === id);
  const replies = dialogue => dialogue.lines.filter(line => line.id);
  const speak = line => { if (line) say(line.text, speech); };

  /** state: { at: câu mới nhất đang hiện, isShown: đã hiện chữ, question, chosen, correct } */
  function begin(dialogue) {
    ui.lessons[key(dialogue)] = { at: 0, isShown: false, correct: 0, ...ask(dialogue, 0) };
    speak(dialogue.lines[0]);
  }
  const ask = (dialogue, at) => ({ question: dialogue.lines[at + 1] ? createQuestion(dialogue.lines[at + 1].id) : null, chosen: null });

  function bubble(line, { isHidden = false } = {}) {
    const body = isHidden ? `<p>${t('dialogue.hidden')}</p>${link(t('dialogue.show'), { act: `${lang}.showLine` })}`
      : `<p class="line" lang="${lang}">${escape(line.text)}</p>${line.pinyin ? `<p>${escape(line.pinyin)}</p>` : ''}<p class="dim">${escape(line.translation)}</p>`;
    return `<div class="bubble ${line.id ? 'mine' : ''}">${listenIcon(line.text, lang)}<div>${body}</div></div>`;
  }

  function answers({ question, chosen }) {
    const mark = (option, i) => (chosen === null ? '' : option === question.answer ? 'right' : i === chosen ? 'wrong' : '');
    const result = chosen === null ? '' : `<div class="note"><h3>${t(question.options[chosen] === question.answer ? 'quiz.right' : 'quiz.wrong')}</h3><p>${rich(question.explanation)}</p></div>${button(t('common.next'), { act: `${lang}.nextLine` }, { style: 'lang' })}`;
    return `<p><b>${t('dialogue.yourTurn')}</b></p><div class="options">${question.options.map((option, i) => `<button class="option ${mark(option, i)}" lang="${lang}"${dataset({ act: `${lang}.reply`, value: i })}>${escape(option)}</button>`).join('')}</div>${chosen === null && canListen() ? micPanel(`${lang}.speakReply`, { label: t('dialogue.speak'), className: 'small' }) : ''}${result}`;
  }

  function dialoguePage(dialogue) {
    const state = ui.lessons[key(dialogue)];
    const top = header({ lang, title: dialogue.name, subtitle: dialogue.summary, back: backOf(lang) });
    if (!state) return top + page(`<p>${t('dialogue.intro')}</p>${button(t('dialogue.start'), { act: `${lang}.startDialogue`, value: dialogue.id }, { style: 'lang' })}`, lang);
    const total = replies(dialogue).length;
    const lines = dialogue.lines.slice(0, state.at + 1);
    const chat = lines.map((line, i) => bubble(line, { isHidden: Boolean(state.question) && i === state.at && !state.isShown && state.chosen === null })).join('');
    const end = `<div class="note"><h3>${t('dialogue.finished', { correct: state.correct, total })}</h3></div>${button(t('dialogue.again'), { act: `${lang}.startDialogue`, value: dialogue.id }, { style: 'lang' })}${button(t('common.goBack'), { go: backOf(lang) }, { style: 'outline' })}`;
    return top + page(`<div class="chat">${chat}</div>${state.question ? answers(state) : end}`, lang);
  }

  /** Câu trả lời giống câu vừa nói nhất, -1 nếu không câu nào đủ giống. */
  function closestOption(options, texts) {
    const scores = options.map(option => language.checkSpeech(splitWords(option), texts).score);
    const best = Math.max(...scores);
    return best >= CONFIG.speaking.replyMatch ? scores.indexOf(best) : -1;
  }

  /** Hội thoại đang mở, theo địa chỉ hiện tại. */
  let current = null;
  const showEnd = () => { refresh(); scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); };

  const actions = {
    [`${lang}.startDialogue`]: ({ value }) => { begin(find(value)); refresh(); scrollTo(0, 0); },
    [`${lang}.showLine`]: () => { ui.lessons[key(current)].isShown = true; refresh(); },
    [`${lang}.reply`]: ({ value }) => {
      const state = ui.lessons[key(current)];
      if (state.chosen !== null) return;
      state.chosen = Number(value);
      const correct = state.question.options[state.chosen] === state.question.answer;
      state.correct += Number(correct);
      recordAnswer(current.lines[state.at + 1].id, correct, true);
      buzz(correct);
      guardTaps();
      showEnd();
    },
    [`${lang}.speakReply`]: async () => {
      const state = ui.lessons[key(current)];
      const { question } = state;
      const texts = await turnOnMic(lang);
      if (!texts || state.question !== question || state.chosen !== null || ui.lessons[key(current ?? {})] !== state) return;
      const value = closestOption(question.options, texts);
      if (value < 0) return toast(t('dialogue.noMatch', { heard: texts[0] }));
      actions[`${lang}.reply`]({ value });
    },
    [`${lang}.nextLine`]: () => {
      if (isGuarded()) return;
      const state = ui.lessons[key(current)];
      const last = current.lines.length - 1;
      const at = Math.min(state.at + 2, last);
      Object.assign(state, { at, isShown: false, ...ask(current, at) });
      if (!current.lines[at].id) speak(current.lines[at]);
      showEnd();
    },
  };
  return {
    render: (filter = () => true) => `<div>${list.filter(filter).map(dialogue => row({ data: { go: `${lang}-${PREFIX}${dialogue.id}` }, title: dialogue.name, detail: dialogue.summary, side: accuracyText(replies(dialogue).map(line => line.id)) })).join('')}</div>`,
    route(param) {
      current = param?.startsWith(PREFIX) ? find(param.slice(PREFIX.length)) : null;
      return current ? dialoguePage(current) : null;
    },
    actions,
  };
}

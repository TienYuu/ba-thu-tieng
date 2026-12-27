import { CONFIG } from '../config.js';
import { createQuestion, getItem } from './catalog.js';
import { completeStep } from './plan.js';
import { recordAnswer, recordTest } from './progress.js';
import { chance } from './util.js';

/** Các dạng quiz: trắc nghiệm, nghe, nói, viết, ghép câu, trộn (không có nói, vì cần chỗ yên tĩnh). */
export const MODES = ['choice', 'listen', 'speak', 'write', 'build', 'mixed'];

/** Một lượt quiz. Không biết gì về giao diện. */
export class QuizSession {
  constructor(state) { Object.assign(this, state); }

  static create(ids, { lang, back, mode = 'choice', isTest = false, step = null }) {
    const session = new QuizSession({
      queue: [...ids], total: ids.length, lang, back, mode, isTest, step,
      index: 0, correct: 0, missed: [], retries: {}, tried: [], finished: false,
    });
    session.#ask();
    return session;
  }
  static restore(state) { return new QuizSession({ built: [], ...state, pending: undefined }); }

  get id() { return this.queue[this.index]; }
  get item() { return getItem(this.id); }
  get isRetry() { return this.index >= this.total; }

  #ask() {
    const listen = this.item.listenable && (this.mode === 'listen' || (this.mode === 'mixed' && chance(CONFIG.quiz.listenShare)));
    this.question = createQuestion(this.id, { listen });
    this.chosen = undefined; // lựa chọn trắc nghiệm đã bấm
    this.pending = undefined; // kết quả viết, gõ, ghép câu hoặc nói, chờ bấm Tiếp mới ghi
    this.isRevealed = false; // đã mở câu mẫu trong bài nói từ trí nhớ
    this.speech = undefined; // lần nói gần nhất, xem checkSpeech
    this.built = []; // các ô đã xếp trong bài ghép câu, theo số thứ tự
  }

  choose(index) {
    if (this.chosen !== undefined || this.question.type !== 'choice') return;
    this.chosen = index;
    this.#settle(this.question.options[index] === this.question.answer);
  }

  #settle(correct) {
    const { id } = this;
    recordAnswer(id, correct, !this.tried.includes(id));
    if (!this.tried.includes(id)) this.tried.push(id);
    if (!this.isRetry) this.correct += Number(correct);
    if (correct) return;
    if (!this.missed.includes(id)) this.missed.push(id);
    this.retries[id] = (this.retries[id] ?? 0) + 1;
    if (!this.isTest && this.retries[id] <= CONFIG.quiz.maxRetries) this.queue.push(id);
  }

  /** Bấm một ô: đưa vào câu, bấm lần nữa thì bỏ ra. */
  toggleTile(tile) {
    if (this.pending !== undefined) return;
    this.built = this.built.includes(tile) ? this.built.filter(entry => entry !== tile) : [...this.built, tile];
  }
  get builtText() { return this.built.map(tile => this.question.tiles[tile]).join(' '); }

  /** Ghi một lần nói. Nói lại bao nhiêu lần cũng được, chỉ cần một lần đạt. */
  addSpeech(result) {
    this.speech = result;
    this.pending = Boolean(this.pending) || result.isPassed;
  }

  /** Sang câu sau. Câu viết và gõ được ghi kết quả ở đây. */
  advance() {
    if (this.question.type !== 'choice') {
      if (this.pending === undefined) return;
      this.#settle(this.pending);
    }
    this.index += 1;
    this.#continue();
  }

  /** Bỏ câu hiện tại mà không ghi kết quả. */
  skip() {
    if (!this.isRetry) this.total -= 1;
    this.queue.splice(this.index, 1);
    this.#continue();
  }

  #continue() {
    if (this.index < this.queue.length) return this.#ask();
    this.finished = true;
    if (this.isTest && this.total) recordTest({ lang: this.lang, at: Date.now(), total: this.total, correct: this.correct });
    if (this.step) completeStep(this.step);
  }
}

/** Lật một loạt thẻ mới, xong thì làm quiz trên chính các thẻ đó. */
export class CardSession {
  constructor(state) { Object.assign(this, state); }
  static create(ids, { lang, back, step = null, extra = [] }) { return new CardSession({ ids, lang, back, step, extra, index: 0 }); }
  get item() { return getItem(this.ids[this.index]); }
  get isLast() { return this.index === this.ids.length - 1; }
}

/** Tập viết một loạt chữ, mỗi chữ qua vài bước, bước cuối là tự viết và được chấm. */
export class WritingSession {
  constructor(state) { Object.assign(this, state); }
  static create(ids, { back, step = null }) { return new WritingSession({ ids, back, step, index: 0, stage: 0, form: null, result: undefined }); }
  get id() { return this.ids[this.index]; }
  get item() { return getItem(this.id); }

  /** Ghi kết quả rồi sang chữ sau. Trả về false khi đã hết. */
  advance() {
    if (this.result !== undefined) recordAnswer(this.id, this.result, true);
    Object.assign(this, { index: this.index + 1, stage: 0, form: null, result: undefined });
    if (this.index < this.ids.length) return true;
    if (this.step) completeStep(this.step);
    return false;
  }
}

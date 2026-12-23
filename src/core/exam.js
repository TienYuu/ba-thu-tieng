import { CONFIG } from '../config.js';
import { createQuestion, getItem, hasItem } from './catalog.js';
import { recordAnswer, recordTest, score } from './progress.js';
import { percent, shuffle } from './util.js';

const SECOND = 1000;
const STORAGE_KEY = `${CONFIG.storageKey}-exam`;

/**
 * Chọn câu cho một đề: chia theo tỷ trọng của từng phần, trong mỗi phần ưu tiên câu chưa gặp rồi tới câu ít gặp.
 * sources: [{ id, name, ids, weight }]. Trả về [{ id, source }].
 */
export function selectExam(sources, count) {
  const timesSeen = id => score(id)?.seen ?? 0;
  const pools = sources.map(source => ({ source: source.id, weight: source.weight ?? 1, ids: shuffle(source.ids).sort((a, b) => timesSeen(a) - timesSeen(b)) }));
  const picked = [];
  while (picked.length < count && pools.some(pool => pool.ids.length)) {
    for (const pool of shuffle(pools)) {
      for (const id of pool.ids.splice(0, Math.min(pool.weight, count - picked.length))) picked.push({ id, source: pool.source });
    }
  }
  return shuffle(picked);
}

/** Một đề có giờ: chọn lại được, chỉ biết đúng sai khi nộp. Giờ tính theo đồng hồ nên vẫn chạy khi rời app. */
export class ExamSession {
  constructor(state) { Object.assign(this, state); }

  static create(entries, { lang, minutes }) {
    const now = Date.now();
    return new ExamSession({
      lang, entries, questions: entries.map(({ id }) => createQuestion(id)), answers: entries.map(() => null),
      index: 0, startedAt: now, deadline: now + minutes * 60 * SECOND, finishedAt: null,
    });
  }

  get total() { return this.entries.length; }
  get finished() { return this.finishedAt !== null; }
  /** Sau câu cuối là trang xem lại trước khi nộp. */
  get isReview() { return this.index >= this.total; }
  get secondsLeft() { return Math.max(0, Math.ceil((this.deadline - Date.now()) / SECOND)); }
  get secondsUsed() { return Math.round((Math.min(this.finishedAt, this.deadline) - this.startedAt) / SECOND); }
  get unanswered() { return this.answers.filter(answer => answer === null).length; }

  isCorrect(i) { return this.answers[i] !== null && this.questions[i].options[this.answers[i]] === this.questions[i].answer; }
  get correct() { return this.entries.filter((_, i) => this.isCorrect(i)).length; }

  choose(option) { if (!this.finished && !this.isReview) { this.answers[this.index] = option; this.#save(); } }
  goTo(index) { this.index = Math.min(this.total, Math.max(0, index)); this.#save(); }

  /** Đề đang làm được ghi lại, vì điện thoại có thể đóng trang khi chuyển sang app khác. */
  #save() {
    try {
      if (this.finished) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, JSON.stringify(this));
    } catch { /* không ghi được thì chỉ mất khả năng làm tiếp */ }
  }
  /** Đề đang dở từ lần trước, null nếu không có hoặc nội dung đã đổi. */
  static load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return saved?.entries.every(({ id }) => hasItem(id)) ? new ExamSession(saved) : null;
    } catch { return null; }
  }

  /** Câu bỏ trống tính là sai trong điểm, nhưng không ghi vào lịch ôn. */
  submit() {
    if (this.finished) return;
    this.finishedAt = Date.now();
    this.entries.forEach(({ id }, i) => { if (this.answers[i] !== null && getItem(id)) recordAnswer(id, this.isCorrect(i), true); });
    recordTest({ lang: this.lang, at: this.finishedAt, total: this.total, correct: this.correct });
    this.#save();
  }

  /** Kết quả từng phần, phần yếu nhất đứng đầu: [{ source, correct, total }]. */
  bySource() {
    const results = new Map();
    this.entries.forEach(({ source }, i) => {
      const entry = results.get(source) ?? { source, correct: 0, total: 0 };
      entry.total += 1;
      entry.correct += Number(this.isCorrect(i));
      results.set(source, entry);
    });
    return [...results.values()].sort((a, b) => percent(a.correct, a.total) - percent(b.correct, b.total));
  }
}

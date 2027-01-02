import assert from 'node:assert/strict';
import test from 'node:test';
import './setup.mjs';
import { allLanguages, createQuestion, getItem } from '../src/core/catalog.js';

const all = allLanguages().flatMap(({ meta, path, listenings }) => listenings.list.map(listening => ({ lang: meta.id, path, listening, context: `${meta.id} ${listening.name}` })));

test('mỗi bài nghe có tóm tắt, bản dịch từng câu và nằm trong đúng một bài học', () => {
  for (const { path, listening, context } of all) {
    assert.ok(listening.name && listening.summary && listening.lines.length >= 5, context);
    for (const { text, translation } of listening.lines) assert.ok(text && translation, context);
    assert.equal(path.lessons.filter(lesson => lesson.listenings.includes(listening)).length, 1, context);
  }
});

test('mỗi bài nghe có ba câu hỏi, bốn phương án khác nhau, có giải thích và có mức', () => {
  for (const { listening, context } of all) {
    assert.equal(listening.questions.length, 3, context);
    for (const { id, prompt, answer, distractors, explanation } of listening.questions) {
      assert.ok(prompt && explanation && getItem(id).level, id);
      assert.equal(new Set([answer, ...distractors]).size, 4, id);
      assert.ok(createQuestion(id).options.includes(answer), id);
    }
  }
});

test('đáp án đúng không hay dài hơn hẳn phương án sai, để không đoán được khi chưa nghe', () => {
  for (const { meta, listenings } of allLanguages()) {
    const questions = listenings.list.flatMap(listening => listening.questions);
    const longest = questions.filter(({ answer, distractors }) => answer.length > Math.max(...distractors.map(text => text.length)));
    assert.ok(longest.length <= questions.length * 0.4, `${meta.id}: ${longest.length}/${questions.length}`);
  }
});

test('bài nhiều vai thì câu nào cũng có vai, và vai nào cũng nói', () => {
  for (const { listening: { speakers, lines }, context } of all) {
    const voices = [...new Set(lines.map(({ who }) => who))].sort();
    assert.deepEqual(voices, speakers ? speakers.map((_, i) => i) : [undefined], context);
  }
});

test('câu tiếng Trung có pinyin, kanji nào trong câu tiếng Nhật cũng có cách đọc', () => {
  for (const { lang, listening, context } of all) {
    for (const { pinyin, furigana } of listening.lines) {
      if (lang === 'zh') assert.ok(pinyin && !/\p{Script=Han}/u.test(pinyin), context);
      if (lang === 'ja') assert.doesNotMatch(furigana.replace(/[\p{Script=Han}\u3005\d]+\[[\u3040-\u30ff]+\]/gu, ''), /[\p{Script=Han}[\]]/u, context);
    }
  }
});

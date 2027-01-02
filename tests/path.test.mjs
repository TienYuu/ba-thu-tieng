import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';
import './setup.mjs';
import { CONFIG } from '../src/config.js';
import { allLanguages, findItems, getItem, getLanguage } from '../src/core/catalog.js';
import { dailyPlan, setStartLevel } from '../src/core/plan.js';
import { recordAnswer } from '../src/core/progress.js';
import { exportState, importState } from '../src/core/store.js';

beforeEach(() => importState('{"c":{}}'));
const planIds = key => dailyPlan().steps.find(step => step.key === key).start().ids;
const levelsOf = ids => [...new Set(ids.map(id => getItem(id).level))];

test('mỗi mục học thuộc đúng một mức, mỗi thẻ thuộc đúng một bài', () => {
  for (const { meta, path } of allLanguages()) {
    const ids = path.lessons.flatMap(lesson => lesson.ids);
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], meta.id);
    assert.deepEqual(findItems({ lang: meta.id }).filter(id => !getItem(id).level), [], meta.id);
    assert.equal(new Set(path.lessons.map(lesson => lesson.id)).size, path.lessons.length);
    for (const lesson of path.lessons) assert.ok((lesson.cards.length || lesson.readings.length || lesson.listenings.length) && lesson.name, lesson.id);
  }
});

test('lọc theo mức: các mức cộng lại đủ mọi mục', () => {
  for (const { meta, path } of allLanguages()) {
    const total = path.levels.reduce((sum, level) => sum + findItems({ lang: meta.id, level: level.id }).length, 0);
    assert.equal(total, findItems({ lang: meta.id }).length);
  }
});

test('kế hoạch lấy mục mới từ mức bắt đầu, đổi mức thì đổi theo và được sao lưu', () => {
  assert.deepEqual(levelsOf(planIds('ru')), ['a0']);
  assert.deepEqual(levelsOf(planIds('en')), ['b1']);
  setStartLevel('ru', 'a2');
  setStartLevel('en', 'c1');
  importState(exportState());
  assert.deepEqual(levelsOf(planIds('ru')), ['a2']);
  assert.deepEqual(levelsOf(planIds('en')), ['c1']);
  setStartLevel('en', 'khong-co');
  assert.equal(getLanguage('en').path.start().id, 'b1');
});

test('học hết mức này thì sang mức sau, học hết mức cao nhất thì quay về mức thấp', () => {
  const { path } = getLanguage('en');
  const learn = id => path.levels.find(level => level.id === id).ids.forEach(item => recordAnswer(item, true, true));
  for (const [level, next] of [['b1', 'b2'], ['b2', 'c1'], ['c1', 'c2'], ['c2', 'a0'], ['a0', 'a1'], ['a1', 'a2']]) {
    learn(level);
    assert.equal(path.currentLesson().level.id, next);
    assert.deepEqual(levelsOf(planIds('en')), [next]);
  }
  learn('a2');
  assert.equal(path.currentLesson(), undefined);
});

test('ngữ pháp trong kế hoạch không vượt mức của từ đang học', () => {
  const words = getLanguage('zh').path.inOrder(findItems({ lang: 'zh', group: 'word', skill: 'choice' }));
  words.slice(0, CONFIG.plan.wordsBeforeGrammar).forEach(id => recordAnswer(id, true, true));
  findItems({ lang: 'zh', group: 'grammar', level: 'start' }).forEach(id => recordAnswer(id, true, true));
  const { extra } = dailyPlan().steps.find(step => step.key === 'zh').start();
  assert.deepEqual(extra.filter(id => getItem(id).kind === 'blank'), []);
});

/** Mức tối thiểu của mỗi bậc. Thêm ngôn ngữ mới cũng phải đạt. */
const FLOOR = { first: { words: 48, grammar: 1, dialogues: 1, readings: 1, classics: 0, listenings: 3 }, other: { words: 96, grammar: 3, dialogues: 2, readings: 2, classics: 1, listenings: 3 } };

test('các ngôn ngữ có cùng số bậc, và bậc nào cũng đủ từ, ngữ pháp, hội thoại, bài đọc, tác phẩm, bài nghe', () => {
  // Ngôn ngữ đang được thêm dần (meta.isGrowing) có thể chưa đủ bậc, nhưng phải đúng thứ tự từ bậc đầu.
  const shortNames = path => path.levels.map(level => level.name.split(' (')[0]);
  const names = shortNames(getLanguage('ru').path);
  for (const { meta, path } of allLanguages()) {
    assert.equal(path.levels.length < names.length, Boolean(meta.isGrowing), `số bậc: ${meta.id} ${path.levels.length}`);
    if (meta.isGrowing) assert.deepEqual(shortNames(path), names.slice(0, path.levels.length));
  }
  for (const { meta, path, topics } of allLanguages()) {
    path.levels.forEach((level, i) => {
      const { lessons } = level;
      const ids = new Set(level.ids);
      const readings = lessons.flatMap(lesson => lesson.readings);
      const found = {
        words: findItems({ lang: meta.id, level: level.id, skill: 'speak' }).length,
        grammar: topics.filter(topic => ids.has(topic.questions[0].id)).length,
        dialogues: lessons.flatMap(lesson => lesson.dialogues).length,
        readings: readings.filter(reading => !reading.isClassic).length,
        classics: readings.filter(reading => reading.isClassic).length,
        listenings: lessons.flatMap(lesson => lesson.listenings).length,
      };
      for (const [part, least] of Object.entries(FLOOR[i ? 'other' : 'first'])) assert.ok(found[part] >= least, `${meta.id} ${level.name}: ${part} ${found[part]}, cần ${least}`);
    });
  }
});

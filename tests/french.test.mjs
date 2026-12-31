import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';
import './setup.mjs';
import { createQuestion, findItems, getItem, getLanguage } from '../src/core/catalog.js';
import { dailyPlan, isEnabled, togglePart } from '../src/core/plan.js';
import { exportState, importState } from '../src/core/store.js';
import { comparable } from '../src/core/util.js';

beforeEach(() => importState('{"c":{}}'));
const french = getLanguage('fr');
const formsOf = (name, tense) => french.conjugate(french.verbs.find(verb => verb.infinitive === name), { id: tense }).map(([subject, form]) => french.joined(subject, form));

test('tiếng Pháp có sẵn trong kế hoạch như các thứ tiếng khác, tắt được và lựa chọn được sao lưu', () => {
  const keys = () => dailyPlan().steps.map(step => step.key);
  assert.ok(keys().includes('fr'));
  togglePart('fr');
  importState(exportState());
  assert.ok(!isEnabled('fr') && !keys().includes('fr'));
});

test('chia động từ: je thành j’ trước nguyên âm, phân từ hợp với chủ ngữ khi dùng être', () => {
  assert.deepEqual(formsOf('habiter', 'present'), ['j’habite', 'tu habites', 'il habite', 'nous habitons', 'vous habitez', 'ils habitent']);
  assert.deepEqual(formsOf('partir', 'passecompose'), ['il est parti', 'elle est partie', 'ils sont partis', 'elles sont parties']);
  assert.equal(formsOf('prendre', 'passecompose')[0], 'j’ai pris');
  assert.equal(formsOf('être', 'imparfait')[0], 'j’étais');
  assert.equal(formsOf('venir', 'futurproche')[2], 'il va venir');
  assert.equal(formsOf('aller', 'futursimple')[0], 'j’irai');
  assert.equal(formsOf('avoir', 'conditionnel')[3], 'nous aurions');
  assert.deepEqual(formsOf('avoir', 'subjonctif'), ['que j’aie', 'que tu aies', 'qu’il ait', 'que nous ayons', 'que vous ayez', 'qu’ils aient']);
  assert.equal(formsOf('venir', 'plusqueparfait')[1], 'elle était venue');
});

test('chữ có dấu và dấu nháy gõ được bằng bàn phím trong app', () => {
  const keys = new Set([...french.keyboard.join(''), ' ']);
  for (const id of findItems({ lang: 'fr', skill: 'type' })) {
    for (let i = 0; i < 6; i++) assert.deepEqual([...comparable(createQuestion(id).answer)].filter(char => !keys.has(char)), [], id);
  }
  assert.equal(comparable('aujourd\'hui'), comparable('Aujourd’hui'));
});

test('luyện nói bỏ qua chỗ không nghe ra khác nhau', () => {
  const say = (sentence, heard) => french.checkSpeech(sentence.split(' '), [heard]);
  assert.equal(say('Ils parlent bien français.', 'il parle bien français').score, 1);
  assert.equal(say('J’ai trois livres.', 'j\'ai 3 livre').score, 1);
  assert.ok(!say('Le vin est bon.', 'le vent est bon').words[1].isRight);
});

test('mỗi từ trong bài đọc và tác phẩm chạm vào đều có nghĩa', () => {
  for (const reading of french.readings.list) {
    for (const { text, form } of reading.paragraphs.flatMap(paragraph => paragraph.pieces)) {
      assert.ok(form || !/\p{L}/u.test(text), `${reading.name}: ${text}`);
      if (form) assert.ok(french.readings.lookUp(form, reading).meaning, form);
    }
  }
  assert.equal(getItem('fw-la-maison').data.gender, 'giống cái');
});

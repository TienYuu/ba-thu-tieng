'use strict';
{
const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
let msgT; const say = t => { $('#msg').textContent = t; clearTimeout(msgT); msgT = setTimeout(() => $('#msg').textContent = '', 3500); };

/* ---------- Dữ liệu ---------- */
const ZH = ZH_DATA.trim().split('\n').map(l => { const [n, ch, v, trad, py, hv, vi, ex, t] = l.split('|');
  return { id: 'zh' + n, n: +n, ch, vars: v.split(' ').filter(x => x && x !== trad), trad, py, hv, vi, ex: ex.split(/, (?=[\u3400-\u9fff])/).filter(Boolean), g: t - 1 }; });
const RL = RU_LETTERS.split('\n').map(l => { const [ch, name, snd, ipa, w, wvi, g] = l.split('|'); return { id: 'rl' + ch[0], ch, name, snd, ipa, w, wvi, g: g - 1, note: RU_NOTES[ch[0]] }; });
const RV = RU_VERBS.split('\n').map((l, i) => { const [inf, vi, f, k] = l.split('|'); return { i, inf, vi, f: f.split(' '), k, stem: inf.slice(0, -2) }; });
const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-');
const phrases = (data, pre) => data.flatMap((b, g) => b.split('\n').map(l => { const [p, vi, s, svi, note] = l.split('|'); return { id: pre + slug(p), p, vi, g, svi, note, s: s.replace(/[{}]/g, ''), gap: s.replace(/\{.+?\}/, '___'), mark: s.replace('{', '<b>').replace('}', '</b>') }; }));
const PV = phrases(PV_DATA, 'ep-'), ID = phrases(ID_DATA, 'ei-');
const bold = s => ({ s: s.replace(/[{}]/g, ''), gap: s.replace(/\{.+?\}/, '___'), mark: s.replace('{', '<b>').replace('}', '</b>'), form: s.match(/\{(.+?)\}/)[1] });
const bareRu = s => s.replace(/\u0301/g, '').toLowerCase();
const HZ = HZ_DATA.flatMap((b, g) => b.split('\n').map(l => { const [p, py, hv, vi, s, svi, spy, rads] = l.split('|'); return { id: 'hz-' + p, p, py, hv, vi, g, svi, spy, rads: rads.split(',').map(Number), ...bold(s) }; }));
const RW = RW_DATA.flatMap((b, g) => b.split('\n').map(l => { const [p, vi, s, svi, note, gen] = l.split('|'); return { id: 'rw-' + bareRu(p).replace(/ /g, '-'), p, vi, g, svi, note, gen, ...bold(s) }; }));
const TONE = { 'ā': 1, 'ē': 1, 'ī': 1, 'ō': 1, 'ū': 1, 'ǖ': 1, 'á': 2, 'é': 2, 'í': 2, 'ó': 2, 'ú': 2, 'ǘ': 2, 'ǎ': 3, 'ě': 3, 'ǐ': 3, 'ǒ': 3, 'ǔ': 3, 'ǚ': 3, 'à': 4, 'è': 4, 'ì': 4, 'ò': 4, 'ù': 4, 'ǜ': 4 };
const PY = PY_SETS.map(([name, items, note], i) => { const set = { i, name, note, tones: name.startsWith('Bốn thanh') }; set.items = items.split(', ').map((x, j) => { const [ch, py, ...vi] = x.split(' '); return { id: `py${i}-${j}`, ch, py, vi: vi.join(' '), tone: TONE[[...py].find(c => TONE[c])], set }; }); return set; });
const I = {}; // id -> mục học. w: 'draw' (viết tay) hoặc 'type' (gõ), để trống là trắc nghiệm
const put = (id, lang, g, d, w) => I[id] = { id, lang, g, d, w };
ZH.forEach(x => put(x.id, 'zh', x.g, x));
RL.forEach(x => put(x.id, 'ru', 0, x));
RU_LESSONS.forEach((l, k) => RV.forEach(v => put(`rv-${l.id}-${v.i}`, 'ru', k + 1, v)));
EN.forEach((t, i) => { put('eu' + i, 'en', t.g, t); t.q.forEach((q, j) => put(`eq${i}-${j}`, 'en', t.g, { t, q })); });
PV.forEach(x => put(x.id, 'en', 3, x)); ID.forEach(x => put(x.id, 'en', 4, x));
ZH.forEach(x => put('w' + x.id, 'zh', x.g, x, 'draw'));
RL.forEach(x => put('w' + x.id, 'ru', 0, x, 'draw'));
const WORDS = [...RL.map(x => ({ id: 'rt' + x.ch[0], w: x.w, vi: x.wvi })), ...RV.map(v => ({ id: 'rt-v' + v.i, w: v.inf, vi: v.vi }))];
WORDS.forEach(x => put(x.id, 'ru', 0, x, 'type'));
RU_LESSONS.forEach((l, k) => RV.forEach(v => put(`rf-${l.id}-${v.i}`, 'ru', k + 1, v, 'type')));
PY.forEach(s => s.items.forEach(x => put(x.id, 'zh', 3, x)));
HZ.forEach(x => put(x.id, 'zh', 4, x));
RW.forEach(x => { put(x.id, 'ru', 4, x); put('rtw-' + x.id.slice(3), 'ru', 4, { w: x.p, vi: x.vi }, 'type'); });
GRAMMAR.forEach((t, i) => t.q.forEach((q, j) => put(`eg${i}-${j}`, 'en', 5, { t, q })));
const LISTS = { pv: { list: PV, topics: PV_TOPICS, lang: 'en', unit: 'cụm', ph: 'Tìm: take, off, hoãn' }, id: { list: ID, topics: ID_TOPICS, lang: 'en', unit: 'cụm', ph: 'Tìm: ice, dễ, bí mật' },
  hz: { list: HZ, topics: HZ_TOPICS, lang: 'zh', unit: 'từ', ph: 'Tìm: 学, xue, học' }, rw: { list: RW, topics: RW_TOPICS, lang: 'ru', unit: 'từ', ph: 'Tìm: дом, nhà' } };
const LANG = {
  zh: { name: 'Tiếng Trung', what: 'Pinyin, bộ thủ, từ vựng', glyph: '水', groups: ['Bộ phổ biến nhất', 'Bộ thường gặp', 'Bộ ít gặp', 'Pinyin', 'Từ vựng HSK 1'], tts: 'zh-CN' },
  ru: { name: 'Tiếng Nga', what: 'Chữ cái, từ vựng, các thì', glyph: 'Ж', groups: ['Bảng chữ cái', ...RU_LESSONS.map(l => l.name), 'Từ vựng'], tts: 'ru-RU' },
  en: { name: 'Tiếng Anh', what: 'Các thì, ngữ pháp, cụm từ', glyph: 'Aa', groups: [...EN_G, 'Phrasal verb', 'Idiom', 'Ngữ pháp TOEIC'], tts: 'en-US' } };
// kind: 'm' trắc nghiệm, 'w' mọi dạng viết, 'draw', 'type', 'all'
const idsOf = (lang, gs, kind = 'm') => Object.values(I).filter(x => (lang === 'all' || x.lang === lang) && (!gs || gs.includes(x.g)) && (kind === 'all' || (kind === 'm' ? !x.w : kind === 'w' ? x.w : x.w === kind))).map(x => x.id);

/* ---------- Lưu trữ và ôn ngắt quãng ---------- */
const STEP_KEYS = ['review', 'py', 'zh', 'ru', 'en', 'write', 'listen'];
const KEY = 'ba-thu-tieng-v1', GAP = [0, 1, 3, 7, 14, 30, 60];
let S = { c: {}, log: {}, tests: [], set: { lv: 1, off: [] }, day: { d: 0, done: [] }, bk: 0, bkz: 0, t0: 0 };
const clean = o => { // chỉ nhận dữ liệu đúng dạng, dùng cho cả file sao lưu
  const r = { c: {}, log: {}, tests: [], set: { lv: [0, 1, 2].includes(o?.set?.lv) ? o.set.lv : 1, off: ['zh', 'ru', 'en', 'write', 'listen'].filter(k => o?.set?.off?.includes?.(k)) }, day: { d: +o?.day?.d || 0, done: STEP_KEYS.filter(k => o?.day?.done?.includes?.(k)) }, bk: +o?.bk || 0, bkz: +o?.bkz || 0, t0: +o?.t0 || 0 }, num = a => Array.isArray(a) && a.every(Number.isFinite);
  for (const [k, v] of Object.entries(o?.c || {})) if (Object.hasOwn(I, k) && num(v) && v.length === 4) r.c[k] = [Math.min(6, Math.max(1, v[0] | 0)), v[1], v[2], v[3]];
  for (const [k, v] of Object.entries(o?.log || {})) if (/^\d+$/.test(k) && num(v) && v.length === 2) r.log[k] = v;
  for (const t of Array.isArray(o?.tests) ? o.tests : []) if ((t.l === 'all' || Object.hasOwn(LANG, t.l)) && num([t.d, t.n, t.ok])) r.tests.push({ l: t.l, d: t.d, n: t.n, ok: t.ok });
  if (!r.t0) r.t0 = Math.min(today(), ...Object.keys(r.log).map(Number));
  return r; };
try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch { S.t0 = today(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { say('Không lưu được tiến độ trên trình duyệt này.'); } };
// thẻ: [hộp 1-6, ngày ôn, số lần trả lời, số lần đúng]
const grade = (id, ok, first) => {
  const t = today(), c = S.c[id];
  if (!c) S.c[id] = [1, t + 1, 1, +ok];
  else { c[2]++; c[3] += +ok;
    if (!ok) { c[0] = 1; c[1] = t + 1; }
    else if (first && c[1] <= t) { c[0] = Math.min(6, c[0] + 1); c[1] = t + GAP[c[0]]; } }
  const l = S.log[t] ||= [0, 0]; l[0]++; l[1] += +ok; save(); };
const due = lang => idsOf(lang, null, 'all').filter(id => S.c[id] && S.c[id][1] <= today());
const seen = ids => ids.filter(id => S.c[id]).length;
const state = id => { const c = S.c[id]; return !c ? '' : c[0] >= 4 ? 'm' : 'l'; };

/* ---------- Phát âm bằng giọng có sẵn trên máy ---------- */
const tts = self.speechSynthesis; tts?.getVoices();
const speak = (text, lang, slow) => {
  if (!tts) return say('Trình duyệt này không có giọng đọc.');
  const vs = tts.getVoices(), two = lang.slice(0, 2), v = vs.find(x => x.lang.replace('_', '-') === lang) || vs.find(x => x.lang.startsWith(two));
  if (vs.length && !v) return say(`Máy chưa có giọng ${LANG[two].name}. Tải thêm trong Cài đặt, mục Chuyển văn bản thành giọng nói.`);
  const u = new SpeechSynthesisUtterance(text.replace(/\u0301/g, '')); u.lang = lang; if (v) u.voice = v; u.rate = slow ? .55 : .85; tts.cancel(); tts.speak(u); };
const spk = (t, lang) => `<button class="btn" style="background:color-mix(in srgb,var(--on) 18%,transparent);color:var(--on)" data-say="${esc(t)}" data-lang="${LANG[lang].tts}">Nghe</button>`;

/* ---------- Tạo câu hỏi ---------- */
const mk = (right, wrong, o) => { const opts = shuffle([right, ...[...new Set(wrong)].filter(w => w !== right).slice(0, 3)]); return { ...o, right, opts }; };
const others = (list, x, key) => { const near = shuffle(list.filter(y => y !== x && y.g === x.g)), far = shuffle(list.filter(y => y.g !== x.g)); return [...near, ...far].map(y => y[key]); };
const NEAR_V = [['会', '能'], ['看', '看见'], ['多少', '几'], ['哪', '哪儿', '怎么', '怎么样'], ['去', '回', '来'], ['些', '一点儿'], ['不', '没有'], ['在', '住', '有'], ['个', '本'], ['他', '她'], ['大', '多'], ['小', '少'], ['说', '叫'], ['很', '太', '都'], ['饭店', '商店'], ['привет', 'здравствуйте'], ['пока', 'до свидания'], ['друг', 'подруга'], ['муж', 'мужчина'], ['идти', 'ехать'], ['сейчас', 'сегодня'], ['здесь', 'дома'], ['хорошо', 'да'], ['страна', 'россия'], ['понимать', 'видеть'], ['хороший', 'вкусный', 'красивый', 'интересный'], ['плохой', 'старый']];
const near = new Map(); [...NEAR, ...NEAR_V].forEach(g => g.forEach(a => g.forEach(b => { if (!near.has(a)) near.set(a, new Set()); near.get(a).add(b); })));
const key = x => bareRu(x.p);
const rival = (list, x, k) => { const L = I[x.id].lang, toks = y => L === 'zh' ? [...y.p] : L === 'ru' ? [y.p[0]] : y.p.split(' ').filter(w => w.length > 1 && !['the', 'your', 'in', 'a'].includes(w)), ws = toks(x);
  const pool = shuffle(list.filter(y => y !== x && !near.get(key(x))?.has(key(y)) && (L !== 'zh' || y.py !== x.py))), twin = pool.filter(y => toks(y).some(w => ws.includes(w))), topic = pool.filter(y => y.g === x.g);
  return [...new Set([...twin.slice(0, 2), ...topic, ...pool])].map(y => y[k]); };
const listOf = it => it.lang === 'zh' ? HZ : it.lang === 'ru' ? RW : it.g === 3 ? PV : ID;
const canL = id => /^(py|hz-|rl|rw-|ep-|ei-)/.test(id); // có câu hỏi nghe
function phraseQ(it, lis) { // từ vựng, phrasal verb, idiom
  const d = it.d, L = it.lang, list = listOf(it), P = k => rival(list, d, k), pe = esc(d.p);
  const ex = L === 'zh' ? `<b>${pe}</b> ${esc(d.py)} (${esc(d.hv)}): ${esc(d.vi)}.<br>${d.mark}<br>${esc(d.spy)}<br><span class="dim">${esc(d.svi)}</span>` : `<b>${pe}</b>: ${esc(d.vi)}.<br>${d.mark}<br><span class="dim">${esc(d.svi)}</span>${d.note ? '<br>' + esc(d.note) : ''}`;
  if (lis) {
    if (L === 'en') return mk(d.svi, P('svi'), { au: d.s, say: d.s, ex, ask: 'Câu vừa nghe nghĩa là gì?' });
    const m = Math.random();
    if (L === 'ru' && m < .3) return { kind: 'type', right: d.p, au: d.p, say: d.p, ex, ask: 'Nghe rồi gõ lại' };
    return m < .65 ? mk(d.p, P('p'), { au: d.p, say: d.p, ex, ask: 'Từ nào vừa được đọc?', two: 1, han: L === 'zh' }) : mk(d.vi, P('vi'), { au: d.p, say: d.p, ex, ask: 'Từ vừa nghe nghĩa là gì?' });
  }
  const o = { ex, say: d.s }, cloze = L === 'en' || (L === 'zh' ? d.form === d.p : d.form.toLowerCase() === bareRu(d.p)), m = Math.random() * (L === 'zh' ? 4 : 3) | 0, han = L === 'zh';
  if (m === 3) return mk(d.py, P('py'), { ...o, t: d.p, ask: 'Pinyin là gì?', two: 1 });
  if (m === 0) return mk(d.vi, P('vi'), { ...o, t: d.p, ask: L === 'en' ? 'Cụm này nghĩa là gì?' : 'Từ này nghĩa là gì?' });
  if (m === 1 || !cloze) return mk(d.p, P('p'), { ...o, t: d.vi, ask: L === 'en' ? 'Chọn cụm đúng nghĩa' : 'Chọn từ đúng nghĩa', two: L !== 'en', han });
  return mk(L === 'ru' ? d.form : d.p, L === 'ru' ? P('p').map(bareRu) : P('p'), { ...o, t: d.gap, sub: d.svi, ask: L === 'en' ? 'Cụm nào hợp với chỗ trống?' : 'Từ nào hợp với chỗ trống?', two: L !== 'en', han });
}
function pinyinQ(d) {
  const ex = `<b>${d.ch}</b> ${d.py}: ${esc(d.vi)}. Thanh ${d.tone}.${d.set.note ? ' ' + d.set.note : ''}`;
  if (d.set.tones && Math.random() < .3) return { t: d.py, ask: 'Đây là thanh mấy?', right: `Thanh ${d.tone}`, opts: [1, 2, 3, 4].map(n => `Thanh ${n}`), two: 1, ex, say: d.ch };
  return { au: d.ch, say: d.ch, ex, ask: d.set.tones ? 'Bạn nghe thấy thanh nào?' : 'Bạn nghe thấy âm nào?', right: d.py, opts: d.set.items.map(x => x.py), two: 1 };
}
function writing(it) {
  const { d, id } = it;
  if (it.lang === 'zh') return { kind: 'draw', ch: d.ch, t: `${d.vi}`, ask: `Viết bộ ${d.hv} (${d.py})`, say: d.ch, ex: `<b>${d.ch}</b> ${d.py}, bộ ${d.hv}: ${d.vi}.` };
  if (it.w === 'draw') return { kind: 'draw', ch: d.ch[2], big: d.ch[2], ask: 'Viết tay chữ thường này', say: d.w, ex: `<b>${d.ch[2]}</b> viết tay là <span class="hand">${d.ch[2]}</span>.${RU_HAND[d.ch[0]] ? ' ' + RU_HAND[d.ch[0]] : ''}` };
  if (id.startsWith('rt')) return { kind: 'type', right: d.w, t: d.vi, ask: 'Gõ từ này bằng tiếng Nga', say: d.w, ex: `<b>${d.w}</b>: ${d.vi}.` };
  const k = Math.random() * 6 | 0, g = it.g, [s, right] = g === 1 ? [RU_SUBJ[k], d.f[k]] : g === 3 ? [RU_SUBJ[k], `${RU_BE[k]} ${d.inf}`] : pick([['он', d.stem + 'л'], ['она́', d.stem + 'ла'], ['они́', d.stem + 'ли'], ['мы', d.stem + 'ли'], ['вы', d.stem + 'ли']]);
  return { kind: 'type', right, t: `${s} ___`, ask: `${d.inf} (${d.vi}), ${RU_LESSONS[g - 1].name.toLowerCase()}`, say: `${s} ${right}`, ex: `${s} <b>${right}</b>` };
}
function question(id, lis) {
  const it = I[id], d = it.d, L = it.lang;
  if (it.w) return writing(it);
  if (d.set) return pinyinQ(d);
  if (d.mark) return phraseQ(it, lis);
  if (L === 'zh') {
    const ex = `<b>${d.ch}</b> ${d.py}, bộ ${d.hv}: ${d.vi}.${d.ex.length ? ' Ví dụ: ' + d.ex.join(', ') + '.' : ''}`, m = Math.random() * 4 | 0, o = { ex, say: d.ch };
    if (m === 0) return mk(d.vi, others(ZH, d, 'vi'), { ...o, big: d.ch, ask: 'Bộ này nghĩa là gì?' });
    if (m === 1) return mk(d.ch, others(ZH, d, 'ch'), { ...o, t: `${d.vi} (bộ ${d.hv})`, ask: 'Chọn đúng bộ thủ', gl: 1 });
    if (m === 2) return mk(d.py, others(ZH, d, 'py'), { ...o, big: d.ch, ask: 'Pinyin là gì?', two: 1 });
    return mk(d.hv, others(ZH, d, 'hv'), { ...o, big: d.ch, ask: 'Âm Hán Việt là gì?', two: 1 });
  }
  if (id.startsWith('rl')) {
    const ex = `<b>${d.ch}</b> đọc là ${d.snd}. Ví dụ: ${d.w} (${d.wvi}).${d.note ? ' ' + d.note : ''}`, m = Math.random() * 3 | 0, o = { ex, say: d.w };
    if (lis) return mk(bareRu(d.w), others(RL, d, 'w').map(bareRu), { ...o, au: d.w, ask: 'Từ nào vừa được đọc?', two: 1 });
    if (m === 0) return mk(d.snd, others(RL, d, 'snd'), { ...o, big: d.ch, ask: 'Chữ này đọc thế nào?' });
    if (m === 1) return mk(d.ch, others(RL, d, 'ch'), { ...o, t: `Âm: ${d.snd}`, ask: 'Chọn đúng chữ cái', gl: 1 });
    const c = d.ch[2], w = d.w.replace(/\u0301/g, ''), k = w.toLowerCase().indexOf(c), vow = 'аеёиоуыэюя';
    const pool = shuffle(RL.map(x => x.ch[2]).filter(x => x !== c && vow.includes(x) === vow.includes(c)));
    return mk(c, pool, { ...o, t: w.slice(0, k) + '_' + w.slice(k + 1), ask: `Điền chữ còn thiếu: ${d.wvi}`, gl: 1 });
  }
  if (L === 'ru') {
    if (it.g === 1) { const k = Math.random() * 6 | 0; return mk(d.f[k], shuffle(d.f), { t: `${RU_SUBJ[k]} ___`, ask: `${d.inf} (${d.vi}), thì hiện tại`, say: RU_SUBJ[k] + ' ' + d.f[k], ex: `${RU_SUBJ[k]} <b>${d.f[k]}</b>. Động từ nhóm ${d.k}.` }); }
    if (it.g === 2) { const [s, e, why] = pick([['он', 'л', 'giống đực'], ['она́', 'ла', 'giống cái'], ['они́', 'ли', 'số nhiều'], ['мы', 'ли', 'số nhiều'], ['вы', 'ли', 'вы luôn dùng đuôi số nhiều'], ['Анна', 'ла', 'giống cái'], ['Ива́н', 'л', 'giống đực']]);
      return mk(d.stem + e, ['л', 'ла', 'ло', 'ли'].map(x => d.stem + x), { t: `${s} ___`, ask: `${d.inf} (${d.vi}), thì quá khứ`, say: s + ' ' + d.stem + e, ex: `${s} <b>${d.stem + e}</b>: ${why}, đuôi -${e}.` }); }
    const k = Math.random() * 6 | 0, r = `${RU_BE[k]} ${d.inf}`, w = shuffle(RU_BE.filter((_, i) => i !== k)).slice(0, 2).map(b => `${b} ${d.inf}`);
    return mk(r, [...w, `${RU_BE[k]} ${d.f[k]}`], { t: `${RU_SUBJ[k]} ___`, ask: `${d.inf} (${d.vi}), thì tương lai`, say: RU_SUBJ[k] + ' ' + r, ex: `${RU_SUBJ[k]} <b>${r}</b>: быть chia theo ngôi, động từ chính giữ nguyên thể.` });
  }
  if (id.startsWith('eu')) return mk(d.name, others(EN, d, 'name'), { t: d.use, ask: 'Đây là cách dùng của thì nào?', ex: `<b>${d.name}</b>: ${d.f[0]}. ${d.ex}`, say: d.ex });
  const [s, r, w, ex] = d.q; return mk(r, shuffle(w), { t: s, ask: 'Chọn dạng đúng', ex: `<b>${esc(r)}</b>. ${ex} (${d.t.name})`, say: s.includes('___') ? s.replace('___', r) : s });
}

/* ---------- Phiên quiz ---------- */
let Q = null, C = null; // Q: quiz đang chạy, C: loạt thẻ mới
const ask = id => question(id, canL(id) && (Q.mode === 'l' || (Q.mode === 'all' && Math.random() < .4)));
const startQuiz = (ids, o) => { if (!ids.length) return say('Chưa có câu nào phù hợp.'); Q = { list: [...ids], i: 0, ok: 0, n: ids.length, miss: [], did: new Set(), ...o }; Q.q = ask(Q.list[0]); go('run'); };
const learn = (ids, lang, back, more) => { if (!ids.length) return say('Bạn đã học hết phần này.'); C = { ids, lang, i: 0, back, ...more }; go('cards'); };
const go = h => location.hash === '#' + h ? render() : location.hash = h;
function settle(ok) {
  const id = Q.list[Q.i]; grade(id, ok, !Q.did.has(id)); Q.did.add(id);
  if (Q.i < Q.n) Q.ok += +ok;
  if (!ok) { if (!Q.miss.includes(id)) Q.miss.push(id); const re = Q.re ||= {}; if (!Q.test && (re[id] = (re[id] || 0) + 1) < 3) Q.list.push(id); } // mỗi mục hỏi lại nhiều nhất hai lần
}
function answer(v) {
  if (Q.pick !== undefined || Q.q.kind) return;
  Q.pick = v; settle(Q.q.opts[v] === Q.q.right); render(); $('#next')?.focus({ preventScroll: true }); $('#next')?.scrollIntoView({ block: 'nearest' });
}
function next() {
  if (Q.q.kind) { if (Q.res === undefined) return; settle(Q.res); }
  Q.i++; delete Q.pick; delete Q.res;
  if (Q.i >= Q.list.length) { if (Q.test) { S.tests.push({ l: Q.lang, d: Date.now(), n: Q.n, ok: Q.ok }); save(); } if (Q.plan) markDone(Q.plan); Q.done = 1; } else Q.q = ask(Q.list[Q.i]);
  render(); scrollTo(0, 0);
}

/* ---------- Kế hoạch mỗi ngày ---------- */
const LV = [['Nhẹ', 3, 10, 2, 4], ['Vừa', 5, 20, 4, 6], ['Nhiều', 8, 30, 6, 10]]; // mục mới mỗi thứ tiếng, số mục ôn, số chữ viết, số câu nghe
const isDone = k => S.day.d === today() && S.day.done.includes(k);
const markDone = k => { if (S.day.d !== today()) S.day = { d: today(), done: [] }; if (!isDone(k)) S.day.done.push(k); save(); };
const unseen = l => l.filter(x => !S.c[x.id]).map(x => x.id), letters = [...RL].sort((a, b) => a.g - b.g), rads = [...ZH].sort((a, b) => a.g - b.g);
const zhNew = n => { const a = unseen(rads), b = unseen(HZ), k = Math.max(Math.ceil(n * .6), n - b.length); return [...a.slice(0, k), ...b.slice(0, n - Math.min(k, a.length))]; };
const ruNew = n => [...unseen(letters), ...unseen(RW)].slice(0, n);
const enNew = n => { const a = unseen(PV), b = unseen(ID), o = []; while (o.length < n && (a.length || b.length)) o.push(((o.length % 3 === 2 && b.length) || !a.length ? b : a).shift()); return o; };
const enMore = n => { const q = idsOf('en', [0, 1, 2, 5]).filter(x => !x.startsWith('eu')), u = q.filter(x => !S.c[x]); return shuffle(u.length ? u : q).slice(0, n); };
const pyNext = () => PY.find(s => s.items.some(x => !S.c[x.id]));
const writeNew = n => { const on = ['ru', 'zh'].filter(l => !S.set.off.includes(l)); return on.flatMap(l => { const a = (l === 'ru' ? letters : rads).filter(x => !S.c['w' + x.id]); return [...a.filter(x => S.c[x.id]), ...a.filter(x => !S.c[x.id])].slice(0, Math.ceil(n / on.length)).map(x => 'w' + x.id); }); };
const heard = () => idsOf('all').filter(x => S.c[x] && canL(x) && !S.set.off.includes(I[x].lang));
function plan() {
  const [, n, rv, wr, ls] = LV[S.set.lv], off = k => S.set.off.includes(k), du = due('all').length, out = [], add = (k, name, ok, sub) => { const done = isDone(k); if (ok || done) out.push({ k, name, sub: done ? 'Xong' : sub, done }); };
  add('review', 'Ôn lại', du, `${Math.min(du, rv)} mục đến hạn`);
  out.busy = du > rv * 3; const go = !out.busy;
  if (!off('zh')) { const s = pyNext(); add('py', 'Pinyin', go && s, s?.name); const z = zhNew(n); add('zh', 'Tiếng Trung', go && z.length, `${z.length} bộ thủ và từ mới`); }
  if (!off('ru')) { const z = ruNew(n); add('ru', 'Tiếng Nga', go && z.length, `${z.length} ${z[0]?.startsWith('rl') ? 'chữ cái' : 'từ'} mới`); }
  if (!off('en')) { const z = enNew(n); add('en', 'Tiếng Anh', go && z.length, `${z.length} cụm, 3 câu ngữ pháp`); }
  if (!off('write')) { const z = writeNew(wr); add('write', 'Tập viết', go && z.length, `${z.length} chữ`); }
  if (!off('listen')) add('listen', 'Nghe', true, `${ls} câu từ mục đã học`);
  return out;
}
const needBackup = () => Object.keys(S.c).length >= 20 && today() - (S.bk || S.t0) >= 7 && today() >= S.bkz;
const dayText = d => new Date(d * 864e5).toLocaleDateString('vi-VN', { timeZone: 'UTC' });

/* ---------- Màn hình ---------- */
const head = (lang, title, sub, back) => `<header class="head ${lang}"><button data-go="${back}">‹ Quay lại</button><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</header>`;
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const bar = p => `<div class="bar"><i style="width:${p}%"></i></div>`;
let setup = { lang: 'all', gs: null, n: 10, only: 0, kind: 0 }, tab = { zh: 0, zw: 0, ru: 0, en: 0, pv: -1, id: -1, hz: -1, rw: -1 }, W = null, deferred = null;
const KIND = ['m', 'l', 'w', 'all'];
const tabs = (k, names, cur = tab[k]) => `<div class="chips">${names.map((n, i) => { const v = LISTS[k] ? i - 1 : i; return `<button aria-pressed="${v === cur}" data-act="tab" data-k="${k}" data-i="${v}">${n}</button>`; }).join('')}</div>`;
const fresh = (ids, n) => { const a = ids.filter(x => !S.c[x]); return (a.length ? a : shuffle(ids)).slice(0, n); };
const V = {
  home() {
    const st = plan(), nx = st.find(x => !x.done), n = st.filter(x => x.done).length;
    return `<div class="pad stack"><div class="row sp"><h1 style="font-size:24px">Học hôm nay</h1><button data-go="plan" style="padding:0;font-weight:700;text-decoration:underline">Điều chỉnh</button></div>${st.busy ? `<p>Còn ${due('all').length} mục đến hạn, nên hôm nay tạm dừng mục mới. Ôn xong bớt thì mục mới sẽ quay lại.</p>` : ''}
      ${st.length ? `<div class="steps">${st.map(x => `<button class="${x.done ? 'ok' : ''}" data-act="step" data-k="${x.k}"><i aria-hidden="true"></i><b>${x.name}</b><span>${x.sub}</span></button>`).join('')}</div>` : '<p>Bạn đã tắt hết các phần. Bấm Điều chỉnh để bật lại.</p>'}
      ${nx ? `<button class="btn" data-act="step" data-k="${nx.k}">${n ? 'Học tiếp' : 'Bắt đầu'}: ${nx.name}</button>` : st.length ? '<p><b>Xong kế hoạch hôm nay.</b></p><button class="btn o" data-act="more">Học thêm một lượt</button>' : ''}
      ${needBackup() ? `<div class="note"><p><b>Đã ${today() - (S.bk || S.t0)} ngày chưa sao lưu.</b> Tiến độ chỉ nằm trên máy này.</p><div class="row"><button class="btn" data-act="${framed ? 'copy' : 'file'}">Sao lưu ngay</button><button class="btn o" data-act="snooze">Để sau</button></div></div>` : ''}
      ${deferred ? '<button class="btn o" data-act="install">Cài lên màn hình chính</button>' : ''}</div>` +
      Object.entries(LANG).map(([k, l]) => { const ids = idsOf(k), s = seen(ids), wr = seen(idsOf(k, null, 'w')), du = due(k).length; return `<button class="band ${k}" data-go="${k}"><b class="g" aria-hidden="true">${l.glyph}</b><h2>${l.name}</h2><p>${l.what}</p>${bar(pct(s, ids.length))}<p>Đã học ${s}/${ids.length}${wr ? `, viết ${wr}` : ''}${du ? `, cần ôn ${du}` : ''}</p></button>`; }).join('');
  },
  plan() {
    const on = k => !S.set.off.includes(k);
    return head('all', 'Điều chỉnh kế hoạch', '', 'home') + `<div class="pad stack"><h3>Mức mỗi ngày</h3><div class="chips">${LV.map((l, i) => `<button aria-pressed="${i === S.set.lv}" data-act="lv" data-i="${i}">${l[0]}</button>`).join('')}</div><p class="dim">${LV[S.set.lv][1]} mục mới cho mỗi thứ tiếng, ôn tối đa ${LV[S.set.lv][2]} mục, viết ${LV[S.set.lv][3]} chữ, nghe ${LV[S.set.lv][4]} câu.</p>
      <h3>Phần muốn học</h3><div class="chips">${[['zh', 'Tiếng Trung'], ['ru', 'Tiếng Nga'], ['en', 'Tiếng Anh'], ['write', 'Tập viết'], ['listen', 'Nghe']].map(([k, n]) => `<button aria-pressed="${on(k)}" data-act="toggle" data-k="${k}">${n}</button>`).join('')}</div><p class="dim">Phần tắt đi sẽ không có mục mới. Mục đã học vẫn được nhắc ôn.</p><button class="btn" data-go="home">Xong</button></div>`;
  },
  zh() {
    const T = tab.zh, wr = tab.zw === 1, list = ZH.filter(x => x.g === T), left = list.filter(x => !S.c[(wr ? 'w' : '') + x.id]).length;
    const top = sub => head('zh', 'Tiếng Trung', sub, 'home') + `<div class="pad stack zh">${tabs('zw', ['Bộ thủ', 'Tập viết', 'Pinyin', 'Từ vựng'])}`;
    if (tab.zw === 2) return top('Bốn thanh và các âm dễ nhầm') + `<div class="tones">${TONES.map(([n, d], i) => `<div>${contour(i + 1)}<b>${n}</b><span>${d}</span></div>`).join('')}</div><p>Thanh nhẹ không có dấu, đọc ngắn và nhẹ: ma trong 妈妈 māma. Hai thanh 3 đứng liền nhau thì chữ đầu đọc thành thanh 2: 你好 đọc là ní hǎo.</p>
      ${pyNext() ? `<button class="btn c" data-act="learnpy">Học: ${pyNext().name}</button>` : ''}<button class="btn o" data-act="quizpy">Quiz nghe pinyin</button><p class="dim">Chạm từng ô để nghe và so sánh.</p>${PY.map(s => `<div class="stack" style="gap:8px"><h3>${s.name}</h3><div class="grid">${s.items.map(x => `<button class="cell ${state(x.id)}" data-say="${x.ch}" data-lang="zh-CN" aria-label="Nghe ${x.py}"><b lang="zh-CN">${x.ch}</b><span style="font-size:17px;font-weight:600">${x.py}</span></button>`).join('')}</div>${s.note ? `<p class="dim">${s.note}</p>` : ''}</div>`).join('')}</div>`;
    if (tab.zw === 3) return top(`${HZ.length} từ HSK 1, có âm Hán Việt`) + vocab('hz') + '</div>';
    return top(wr ? `Đã tập viết ${seen(idsOf('zh', null, 'w'))}/214 bộ` : `Đã học ${seen(idsOf('zh', [0, 1, 2]))}/214 bộ`) + `${tabs('zh', LANG.zh.groups.slice(0, 3).map((g, i) => `${g} (${ZH.filter(x => x.g === i).length})`))}
      ${wr ? `<button class="btn c" data-act="wset" data-l="zh">${left ? `Tập viết ${Math.min(5, left)} bộ mới` : 'Tập viết lại 5 bộ'}</button><button class="btn o" data-act="wquiz" data-l="zh" data-i="${T}">Quiz viết theo trí nhớ</button>`
        : `<button class="btn c" data-act="learnzh" ${left ? '' : 'disabled'}>${left ? `Học ${Math.min(8, left)} bộ mới` : 'Đã học hết nhóm này'}</button><button class="btn o" data-act="quizg" data-l="zh" data-i="${T}">Quiz nhóm này</button>`}
      <input id="find" type="search" aria-label="Tìm bộ thủ" placeholder="Tìm trong 214 bộ: nước, thủy, shui, 水"><div class="grid" id="g">${zhCells(list)}</div><p class="dim">${wr ? 'Chạm một ô để xem thứ tự nét và tập viết. ' : ''}Nét màu dưới ô: đang học. Ô tô kín: đã nhớ lâu.</p></div>`;
  },
  ru() {
    const T = tab.ru, all = idsOf('ru', [0], 'draw'), words = WORDS.map(x => x.id);
    return head('ru', 'Tiếng Nga', 'Học chữ cái trước, rồi viết, rồi tới các thì', 'home') + `<div class="pad stack ru">${tabs('ru', ['Chữ cái', 'Viết tay', 'Gõ từ', 'Các thì', 'Từ vựng'])}` + [
      () => RU_GROUPS.map((g, i) => { const l = RL.filter(x => x.g === i), left = l.filter(x => !S.c[x.id]).length; return `<div class="row sp"><h3>${g}</h3><button data-act="learnru" data-i="${i}" style="font-weight:700;text-decoration:underline">${left ? `Học ${left} chữ` : 'Xem lại'}</button></div><div class="grid">${l.map(x => `<button class="cell ${state(x.id)}" data-act="show" data-id="${x.id}"><b>${x.ch}</b>${esc(x.snd.split(/[,(]/)[0])}</button>`).join('')}</div>`; }).join('') + '<button class="btn o" data-act="quizg" data-l="ru" data-i="0">Quiz 33 chữ cái</button>',
      () => `<p>Người Nga viết tay khác chữ in khá nhiều: т viết như m, д như g, и như u. Tô theo mẫu trước, rồi tự viết để app chấm.</p><button class="btn c" data-act="wset" data-l="ru">${seen(all) < 33 ? `Tập viết ${Math.min(5, 33 - seen(all))} chữ mới` : 'Tập viết lại 5 chữ'}</button><button class="btn o" data-act="wquiz" data-l="ru" data-i="0">Quiz viết tay</button><div class="grid">${RL.map(x => `<button class="cell ${state('w' + x.id)}" data-act="wone" data-id="w${x.id}" aria-label="Tập viết ${x.ch[2]}"><b class="hand">${x.ch[2]}</b>${x.ch}</button>`).join('')}</div>`,
      () => `<p>Gõ bằng bàn phím Nga có sẵn trong app, không cần cài thêm. Không phải gõ dấu trọng âm, е và ё đều được chấp nhận.</p><button class="btn c" data-act="typeset">Gõ ${seen(words) < words.length ? '8 từ mới' : 'lại 8 từ'}</button><table>${WORDS.map(x => `<tr><td><b>${x.w}</b></td><td>${x.vi}</td><td class="dim">${S.c[x.id] ? `Đúng ${S.c[x.id][3]}/${S.c[x.id][2]}` : ''}</td></tr>`).join('')}</table>`,
      () => `<div>${RU_LESSONS.map((l, i) => `<button class="item" data-go="ru-${l.id}"><span><b>${l.name}</b><br><span class="dim">${l.sum}</span></span><span>${seen(idsOf('ru', [i + 1]))}/12</span></button>`).join('')}</div>`,
      () => vocab('rw') + '<button class="btn o" data-act="typew">Gõ lại từ đã học</button>'][T]() + '</div>';
  },
  en() {
    const T = tab.en;
    return head('en', 'Tiếng Anh', ['12 thì, câu hỏi theo kiểu TOEIC Part 5', `${PV.length} phrasal verb`, `${ID.length} idiom`, `${GRAMMAR.length} chủ điểm hay gặp trong Part 5`][T], 'home') + `<div class="pad stack en">${tabs('en', ['12 thì', 'Phrasal verb', 'Idiom', 'Ngữ pháp TOEIC'])}` + (T === 3 ? `<button class="btn c" data-act="quizgr">Quiz trộn 14 câu</button><div>${GRAMMAR.map((g, i) => { const c = g.q.map((_, j) => S.c[`eg${i}-${j}`]).filter(Boolean), a = c.reduce((s, x) => s + x[2], 0), o = c.reduce((s, x) => s + x[3], 0); return `<button class="item" data-go="gr-${i}"><span><b>${g.name}</b><br><span class="dim">${g.sum}</span></span><span>${a ? `Đúng ${pct(o, a)}%` : 'Chưa làm'}</span></button>`; }).join('')}</div>` : T ? vocab(T === 1 ? 'pv' : 'id') : `<button class="btn c" data-act="diag">Kiểm tra xem quên thì nào</button>${EN_G.map((g, i) => `<h2>${g}</h2><div>${EN.map((t, k) => t.g !== i ? '' : (() => { const ids = [`eu${k}`, ...t.q.map((_, j) => `eq${k}-${j}`)], c = ids.map(x => S.c[x]).filter(Boolean), a = c.reduce((s, x) => s + x[2], 0), o = c.reduce((s, x) => s + x[3], 0); return `<button class="item" data-go="en-${k}"><span><b>${t.name}</b><br><span class="dim">${t.vi}</span></span><span>${a ? `Đúng ${pct(o, a)}%` : 'Chưa làm'}</span></button>`; })()).join('')}</div>`).join('')}
      <h2>Các cặp dễ nhầm</h2>${EN_PAIRS.map(p => `<div><h3>${p[0]}</h3><table><tr><td>${p[1]}</td><td class="dim">${p[2]}</td></tr><tr><td>${p[3]}</td><td class="dim">${p[4]}</td></tr></table></div>`).join('')}`) + '</div>';
  },
  write() {
    if (!W) return V.home(); const it = I[W.ids[W.i]], d = it.d, L = it.lang, zh = L === 'zh', st = steps(it), free = W.step === st.length - 1, main = zh ? d.ch : d.ch[2];
    const forms = zh ? [d.ch, ...d.vars, d.trad, ...d.ex.map(e => e.split(' ')[0])].filter((c, i, a) => c && a.indexOf(c) === i && !NOSTROKE.includes(c)) : [], f = W.form || main, exm = zh && d.ex.find(e => e.startsWith(f + ' '));
    return `<header class="head ${L}" style="padding-bottom:14px"><div class="row sp"><button data-go="${W.back}">‹ Thoát</button><span>${W.ids.length > 1 ? `Chữ ${W.i + 1}/${W.ids.length}` : ''}</span></div><h2>${zh ? (free || f === main || !exm ? `Bộ ${d.hv}, ${d.py}: ${d.vi}` : `${exm}, có bộ ${d.hv}`) : `${W.up ? d.ch[0] : d.ch[2]}, đọc là ${d.snd}`}</h2></header>
      <div class="pad stack ${L}"><div class="chips">${st.map((s, i) => `<button aria-pressed="${i === W.step}" data-act="wstep" data-i="${i}">${s}</button>`).join('')}</div><div class="paper" id="pad"><p>Đang mở khung viết</p></div>
      <div id="fb" role="status">${zh || !RU_HAND[d.ch[0]] || W.up ? '' : `<p>${RU_HAND[d.ch[0]]}</p>`}</div><div class="row" id="act">${zh ? (W.step === 0 ? '<button class="btn o" data-act="replay">Xem lại</button><button class="btn c" data-act="wstep" data-i="1">Tô theo</button>' : `<button class="btn o" data-act="wstep" data-i="${W.step}">Viết lại</button>${free ? '<button class="btn o" data-act="giveup">Không nhớ</button>' : '<button class="btn c" data-act="wstep" data-i="2">Tự viết</button>'}`) : inkBtns}</div>
      ${zh && !free && forms.length > 1 ? `<p class="dim">Tập cả dạng khác và chữ chứa bộ này</p><div class="chips">${forms.map(c => `<button lang="zh-CN" style="font-size:24px" aria-pressed="${c === f}" data-act="wform" data-c="${c}">${c}</button>`).join('')}</div>` : ''}</div>`;
  },
  cards() {
    if (!C) return V.home(); const it = I[C.ids[C.i]], last = C.i === C.ids.length - 1;
    return head(C.lang, `Thẻ ${C.i + 1}/${C.ids.length}`, '', C.back) + `<div class="pad stack ${C.lang}">${detail(it)}<div class="row"><button class="btn o" data-act="prev" ${C.i ? '' : 'disabled'}>Thẻ trước</button><button class="btn c" data-act="fwd">${last ? 'Làm quiz' : 'Thẻ tiếp'}</button></div></div>`;
  },
  quiz() {
    const L = setup.lang, gs = L === 'all' ? [] : LANG[L].groups, pr = (x, y) => `aria-pressed="${x === y}"`;
    return `<div class="pad stack"><h1>Quiz</h1><h3>Ngôn ngữ</h3><div class="chips"><button ${pr(L, 'all')} data-act="set" data-k="lang" data-v="all">Cả ba</button>${Object.entries(LANG).map(([k, l]) => `<button ${pr(L, k)} data-act="set" data-k="lang" data-v="${k}">${l.name}</button>`).join('')}</div>
      ${gs.length ? `<h3>Phần</h3><div class="chips"><button ${pr(setup.gs, null)} data-act="set" data-k="gs" data-v="">Tất cả</button>${gs.map((g, i) => `<button ${pr(setup.gs, i)} data-act="set" data-k="gs" data-v="${i}">${g}</button>`).join('')}</div>` : ''}
      <h3>Dạng câu</h3><div class="chips">${['Trắc nghiệm', 'Nghe', 'Viết', 'Trộn'].map((t, i) => `<button ${pr(setup.kind, i)} data-act="set" data-k="kind" data-v="${i}">${t}</button>`).join('')}</div><h3>Lấy câu từ</h3><div class="chips">${['Mọi mục', 'Mục đã học', 'Mục hay sai'].map((t, i) => `<button ${pr(setup.only, i)} data-act="set" data-k="only" data-v="${i}">${t}</button>`).join('')}</div>
      <h3>Số câu</h3><div class="chips">${[10, 20, 40].map(n => `<button ${pr(setup.n, n)} data-act="set" data-k="n" data-v="${n}">${n}</button>`).join('')}</div>
      <button class="btn" data-act="begin">Bắt đầu quiz</button>${S.tests.length ? `<h2>Kết quả gần đây</h2><table>${S.tests.slice(-8).reverse().map(t => `<tr><td>${t.l === 'all' ? 'Cả ba' : LANG[t.l].name}</td><td>${new Date(t.d).toLocaleDateString('vi-VN')}</td><td><b>${t.ok}/${t.n}</b></td></tr>`).join('')}</table>` : ''}</div>`;
  },
  run() {
    if (!Q) return V.quiz();
    if (Q.done) return `<div class="ask all"><button data-go="${Q.back}" style="justify-self:start">‹ Xong</button><div class="m"><div class="big d">${Q.ok}/${Q.n}</div><p class="t">${Q.ok === Q.n ? 'Đúng hết.' : `Sai ${Q.miss.length} mục. Ngày mai các mục này sẽ quay lại.`}</p></div></div><div class="pad stack">${Q.plan ? (() => { const nx = plan().find(x => !x.done); return nx ? `<button class="btn" data-act="step" data-k="${nx.k}">Bước tiếp: ${nx.name}</button>` : '<p><b>Xong kế hoạch hôm nay.</b></p>'; })() : ''}${Q.miss.length ? `<button class="btn${Q.plan ? ' o' : ''}" data-act="again">Làm lại câu sai</button>` : ''}<button class="btn o" data-go="${Q.back}">Quay lại</button>${Q.miss.length ? `<h2>Xem lại</h2><ul>${Q.miss.map(id => `<li>${question(id).ex}</li>`).join('')}</ul>` : ''}</div>`;
    const q = Q.q, L = I[Q.list[Q.i]].lang, p = Q.pick, extra = Q.i >= Q.n;
    return `<div class="ask ${L}${q.kind ? ' low' : ''}"><div class="row"><button data-go="${Q.back}">‹ Thoát</button><div style="flex:1">${bar(pct(Math.min(Q.i, Q.n), Q.n))}</div><span>${extra ? 'Làm lại câu sai' : `${Q.i + 1}/${Q.n}`}</span></div><div class="m"><p>${esc(q.ask)}</p>${q.au && p === undefined ? `<div class="row"><button class="btn lis" data-say="${esc(q.au)}" data-lang="${LANG[L].tts}">Nghe lại</button><button class="btn lis" data-say="${esc(q.au)}" data-lang="${LANG[L].tts}" data-slow="1">Nghe chậm</button></div><button data-act="skip" style="text-decoration:underline">Không nghe được, bỏ qua câu này</button>` : q.au ? `<p class="t">${esc(q.au)}</p>` : q.big ? `<div class="big">${q.big}</div>` : `<p class="t">${esc(q.t)}</p>`}${q.sub ? `<p>${esc(q.sub)}</p>` : ''}</div></div>
      ${q.kind ? writeBody(q, L) : `<div class="pad stack"><div class="opts ${q.gl ? 'two gl' : q.two ? 'two' : ''}${q.han ? ' han' : ''}">${q.opts.map((o, i) => `<button class="opt ${p === undefined ? '' : o === q.right ? 'y' : i === p ? 'n' : ''}" data-act="ans" data-i="${i}">${esc(o)}</button>`).join('')}</div>
      ${p === undefined ? '' : `<div role="status"><h3>${q.opts[p] === q.right ? 'Đúng' : 'Chưa đúng'}</h3><p>${q.ex}</p></div><div class="row"><button class="btn o" style="width:auto" data-say="${esc(q.say)}" data-lang="${LANG[L].tts}">Nghe</button><button class="btn" id="next" data-act="next">Tiếp</button></div>`}</div>`}`;
  },
  stats() {
    const t = today(), days = [...Array(7)].map((_, i) => t - 6 + i), mx = Math.max(1, ...days.map(d => S.log[d]?.[0] || 0)); let st = 0; for (let d = S.log[t] ? t : t - 1; S.log[d]; d--) st++;
    return `<div class="pad stack"><h1>Tiến độ</h1><p>${st ? `Bạn đã học ${st} ngày liên tiếp.` : 'Trả lời một câu để bắt đầu chuỗi ngày học.'}</p><h3>Số câu đã trả lời trong 7 ngày</h3><div class="week">${days.map(d => { const n = S.log[d]?.[0] || 0; return `<div>${n}<i style="height:${n / mx * 80}px"></i>${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][(d + 4) % 7]}</div>`; }).join('')}</div>
      ${Object.entries(LANG).map(([k, l]) => `<h2>${l.name}</h2><table>${l.groups.map((g, i) => { const ids = idsOf(k, [i]); return `<tr><td>${g}</td><td>Đã học ${seen(ids)}/${ids.length}</td><td>Nhớ lâu ${ids.filter(x => state(x) === 'm').length}</td></tr>`; }).join('')}${{ zh: [['Tập viết', 'draw']], ru: [['Viết tay', 'draw'], ['Gõ', 'type']], en: [] }[k].map(([n, w]) => { const ids = idsOf(k, null, w); return `<tr><td>${n}</td><td>Đã học ${seen(ids)}/${ids.length}</td><td>Nhớ lâu ${ids.filter(x => state(x) === 'm').length}</td></tr>`; }).join('')}</table>`).join('')}
      <h2>Sao lưu</h2><p class="dim">${S.bk ? `Lần gần nhất: ${dayText(S.bk)}. ` : ''}App nhắc mỗi tuần một lần. Tiến độ chỉ nằm trên máy này. Hãy lưu một bản trước khi xóa dữ liệu trình duyệt hoặc đổi điện thoại.</p>${framed ? '' : '<button class="btn" data-act="file">Tải file sao lưu</button>'}<button class="btn o" data-act="copy">Sao chép mã sao lưu</button>
      <label for="bk"><b>Khôi phục từ mã hoặc file</b></label><textarea id="bk" rows="3" placeholder="Dán mã sao lưu vào đây"></textarea><input type="file" id="bf" accept=".json,application/json" aria-label="Chọn file sao lưu"><button class="btn o" data-act="restore">Khôi phục, ghi đè tiến độ hiện tại</button></div>`;
  }
};
const NOSTROKE = ['乀', '⺄', '巜', '龵', '牜', '⺧', '⺩', '⺪', '⺫', '⺶', '⺷', '⺻', '⻊', '⻗', '籥']; // chưa có dữ liệu nét
const steps = it => it.lang === 'zh' ? ['Xem nét', 'Tô theo', 'Tự viết'] : 'ЪЫЬ'.includes(it.d.ch[0]) ? ['Chữ thường', 'Tự viết'] : ['Chữ thường', 'Chữ hoa', 'Tự viết'];
const inkBtns = '<button class="btn o" data-act="undo">Hoàn tác</button><button class="btn o" data-act="clear">Xóa hết</button><button class="btn c" data-act="judge">Chấm</button>';
const TONES = [['Thanh 1', 'Cao và đều, như thanh ngang nhưng cao hơn'], ['Thanh 2', 'Đi lên, như thanh sắc'], ['Thanh 3', 'Xuống thấp rồi lên nhẹ, gần thanh hỏi'], ['Thanh 4', 'Rơi nhanh từ cao xuống, dứt khoát']];
const contour = n => `<svg viewBox="0 0 60 44" width="60" height="44" aria-hidden="true"><path d="M4 6H56M4 22H56M4 38H56" stroke="currentColor" opacity=".18"/><path d="${['M8 8H52', 'M8 24L52 7', 'M8 24Q24 46 34 36T52 16', 'M8 7L52 38'][n - 1]}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const vocab = k => { const L = LISTS[k], cur = L.list.filter(x => tab[k] < 0 || x.g === tab[k]), left = cur.filter(x => !S.c[x.id]).length;
  return `${tabs(k, ['Tất cả', ...L.topics])}<button class="btn c" data-act="learnv" data-k="${k}" ${left ? '' : 'disabled'}>${left ? `Học ${Math.min(8, left)} ${L.unit} mới` : 'Đã học hết phần này'}</button><button class="btn o" data-act="quizv" data-k="${k}">Quiz phần này</button>
    <input id="findp" data-k="${k}" type="search" aria-label="Tìm ${L.unit}" placeholder="${L.ph}"><div id="pl">${phraseRows(cur)}</div>`; };
const phraseRows = l => l.map(x => `<button class="item" data-act="show" data-id="${x.id}"><span><b${x.py ? ' style="font-size:20px"' : ''}>${esc(x.p)}</b>${x.py ? ` ${esc(x.py)}` : ''}<br><span class="dim">${esc(x.vi)}</span></span><span class="dot ${state(x.id)}">${{ l: 'Đang học', m: 'Nhớ lâu' }[state(x.id)] || ''}</span></button>`).join('') || '<p>Không tìm thấy cụm nào.</p>';
const KEYS = ['йцукенгшщзхъ', 'фывапролджэё', 'ячсмитьбю'];
const writeBody = (q, L) => `<div class="pad stack ${L}">${q.kind === 'draw' ? `<div class="paper" id="pad"><p>Đang mở khung viết</p></div><div id="fb" role="status"></div><div class="row" id="act">${L === 'zh' ? '<button class="btn o" data-act="giveup">Không nhớ</button>' : inkBtns}</div>`
  : `<input id="typed" lang="ru" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Câu trả lời tiếng Nga"><div id="fb" role="status"></div><div class="row" id="act"><button class="btn o" data-act="hint">Gợi ý 1 chữ</button><button class="btn c" data-act="check">Kiểm tra</button></div><div class="kb" id="kb">${KEYS.map((r, i) => `<div>${[...r].map(c => `<button data-act="key" data-c="${c}">${c}</button>`).join('')}${i === 2 ? '<button data-act="key" data-c="" class="wide" aria-label="Xóa một chữ">Xóa</button>' : ''}</div>`).join('')}<div><button data-act="key" data-c=" " class="wide">Dấu cách</button></div></div>`}</div>`;
const zhCells = l => l.map(x => `<button class="cell ${state((tab.zw === 1 ? 'w' : '') + x.id)}" data-act="${tab.zw === 1 ? 'wone' : 'show'}" data-id="${tab.zw === 1 ? 'w' : ''}${x.id}"><b lang="zh-CN">${x.ch}</b>${x.hv}</button>`).join('') || '<p>Không tìm thấy bộ nào.</p>';
function detail(it) {
  const d = it.d;
  const hear = (s, l) => `<button data-say="${esc(s)}" data-lang="${LANG[l].tts}" style="padding:0;font-weight:700;text-decoration:underline">Nghe câu</button>`;
  if (d.set) return `<div class="card zh"><div class="big" lang="zh-CN" style="font-size:84px">${d.ch}</div>${contour(d.tone)}<p class="d" style="font-size:32px">${d.py}</p><p class="p">Thanh ${d.tone}: ${esc(d.vi)}</p>${spk(d.ch, 'zh')}</div><p>${d.set.name}: ${d.set.items.map(x => x.py).join(', ')}.</p>${d.set.note ? `<p>${d.set.note}</p>` : ''}`;
  if (d.mark && it.lang === 'zh') return `<div class="card zh"><div lang="zh-CN" style="font-size:${d.p.length > 2 ? 60 : 84}px;line-height:1.2">${d.p}</div><p class="p">${esc(d.py)}</p><p class="p">${esc(d.vi)}</p>${spk(d.p, 'zh')}</div><table><tr><th>Hán Việt</th><td>${esc(d.hv)}</td></tr><tr><th>Ví dụ</th><td><span lang="zh-CN" style="font-size:20px">${d.mark}</span><br>${esc(d.spy)}<br><span class="dim">${esc(d.svi)}</span><br>${hear(d.s, 'zh')}</td></tr><tr><th>Bộ thủ</th><td><div class="chips">${[...d.p].map((c, i) => d.rads[i] ? `<button data-act="show" data-id="zh${d.rads[i]}">${c}: ${ZH[d.rads[i] - 1].ch} ${ZH[d.rads[i] - 1].hv}</button>` : '').join('')}</div></td></tr></table>`;
  if (d.mark) return `<div class="card ${it.lang}"><p class="d" style="font-size:24px">${esc(d.p)}</p><p class="p">${esc(d.vi)}</p>${d.gen ? `<p>${d.gen}</p>` : ''}${spk(d.p, it.lang)}</div><table><tr><th>Ví dụ</th><td>${d.mark}<br><span class="dim">${esc(d.svi)}</span><br>${hear(d.s, it.lang)}</td></tr>${d.note ? `<tr><th>Lưu ý</th><td>${esc(d.note)}</td></tr>` : ''}</table>`;
  if (it.lang === 'zh') return `<div class="card zh"><div class="big" lang="zh-CN">${d.ch}</div><p class="p">${d.py}, bộ ${d.hv}</p><p class="p">${d.vi}</p>${spk(d.ch, 'zh')}</div><table>${d.trad ? `<tr><th>Phồn thể</th><td>${d.trad}</td></tr>` : ''}${d.vars.length ? `<tr><th>Dạng khác</th><td style="font-size:22px">${d.vars.join('  ')}</td></tr>` : ''}<tr><th>Số thứ tự</th><td>${d.n}</td></tr>${d.ex.length ? `<tr><th>Có trong</th><td>${d.ex.map(e => { const [c, ...r] = e.split(' '); return `<span style="font-size:24px">${c}</span> ${r.join(' ')}`; }).join('<br>')}</td></tr>` : ''}</table>`;
  return `<div class="card ru"><div class="big">${d.ch}</div><p class="p">${d.snd}</p><p>Tên chữ: ${d.name}. IPA: ${d.ipa}</p>${spk(d.w, 'ru')}</div><table><tr><th>Ví dụ</th><td><span style="font-size:22px">${d.w}</span><br>${d.wvi}</td></tr>${d.note ? `<tr><th>Lưu ý</th><td>${d.note}</td></tr>` : ''}</table>`;
}
const ruLesson = i => { const l = RU_LESSONS[i];
  const row = v => i === 0 ? v.f.map((f, k) => `<tr><td>${RU_SUBJ[k]}</td><td><b>${f}</b></td></tr>`).join('') : i === 1 ? [['он', 'л'], ['она́', 'ла'], ['оно́', 'ло'], ['они́', 'ли']].map(([s, e]) => `<tr><td>${s}</td><td><b>${v.stem}${e}</b></td></tr>`).join('') : RU_BE.map((b, k) => `<tr><td>${RU_SUBJ[k]}</td><td><b>${b}</b> ${v.inf}</td></tr>`).join('');
  return head('ru', l.name, l.sum, 'ru') + `<div class="pad stack ru"><ul>${l.points.map(p => `<li>${p}</li>`).join('')}</ul><button class="btn c" data-act="quizg" data-l="ru" data-i="${i + 1}">Quiz thì này</button><button class="btn o" data-act="wquiz" data-l="ru" data-i="${i + 1}">Tập gõ dạng đúng</button><h2>12 động từ mẫu</h2>${RV.map((v, k) => `<details ${k ? '' : 'open'}><summary style="padding:10px 0;font-weight:600">${v.inf}, ${v.vi}</summary><table>${row(v)}</table></details>`).join('')}</div>`; };
const enLesson = k => { const t = EN[k]; return head('en', t.name, t.vi, 'en') + `<div class="pad stack en"><div class="card en"><p class="d" style="font-size:20px">${t.f[0]}</p><p>${t.ex}</p>${spk(t.ex, 'en')}</div><table><tr><th>Dùng khi</th><td>${t.use}</td></tr><tr><th>Phủ định</th><td>${t.f[1]}</td></tr><tr><th>Câu hỏi</th><td>${t.f[2]}</td></tr><tr><th>Dấu hiệu</th><td>${t.sign}</td></tr><tr><th>Dễ sai</th><td>${t.trap}</td></tr></table><button class="btn c" data-act="quiztense" data-i="${k}">Quiz thì này</button></div>`; };
const grLesson = i => { const g = GRAMMAR[i]; return head('en', g.name, g.sum, 'en') + `<div class="pad stack en"><ul>${g.points.map(p => `<li>${p}</li>`).join('')}</ul><button class="btn c" data-act="quizgr" data-i="${i}">Làm 8 câu Part 5</button></div>`; };
function render() {
  const h = location.hash.slice(1) || 'home', m = h.match(/^(ru|en|gr)-(.+)$/); let html;
  if (m?.[1] === 'gr' && GRAMMAR[m[2]]) html = grLesson(+m[2]); else if (m?.[1] === 'en' && EN[m[2]]) html = enLesson(+m[2]); else if (m?.[1] === 'ru' && RU_LESSONS.some(l => l.id === m[2])) html = ruLesson(RU_LESSONS.findIndex(l => l.id === m[2])); else html = (Object.hasOwn(V, h) ? V[h] : V.home)();
  app.innerHTML = html; const on = ['quiz', 'stats'].includes(h) ? h : 'home';
  $('#nav').hidden = (h === 'run' && Q && !Q.done) || (h === 'write' && !!W); mount(h);
  if (h === 'run' && Q && !Q.done && Q.q.au && Q.pick === undefined && !Q.q.said) { Q.q.said = 1; speak(Q.q.au, LANG[I[Q.list[Q.i]].lang].tts); }
  document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#' + on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}

/* ---------- Khung viết ---------- */
let P = null, mark = 0; // P: khung đang mở
async function mount(h) {
  P = null; const my = ++mark, box = $('#pad'); $('#typed')?.focus({ preventScroll: true }); if (!box) return;
  const run = h === 'run', it = run ? I[Q.list[Q.i]] : I[W.ids[W.i]], zh = it.lang === 'zh', last = run || W.step === steps(it).length - 1;
  const ch = run ? Q.q.ch : zh ? (last ? it.d.ch : W.form || it.d.ch) : it.d.ch[W.up ? 0 : 2], mode = last ? 'free' : zh && W.step === 0 ? 'anim' : 'trace';
  try { const p = await Pads[zh ? 'zh' : 'ru'](box, ch, mode, r => judged(r, zh, last, run), zh && ch !== it.d.ch); if (my === mark) P = p; }
  catch { if (my === mark) box.innerHTML = '<p>Chưa tải được dữ liệu nét chữ. Hãy mở app một lần khi có mạng.</p>'; }
}
function judged(r, zh, last, run) {
  const fb = $('#fb'), act = $('#act');
  if (!last) { fb.innerHTML = zh ? `<h3>Đủ ${r.n} nét</h3><p>${r.miss ? `Lệch ${r.miss} lần. ` : ''}Giờ thử tự viết, không có mẫu.</p>` : r.ok ? `<h3>Khớp mẫu</h3>` : '<h3>Chưa khớp mẫu</h3><p>Tô kín cả chữ và đừng ra ngoài nét mẫu.</p>';
    if (zh || r.ok) act.innerHTML = `<button class="btn o" data-act="wstep" data-i="${W.step}">Viết lại</button><button class="btn c" data-act="wstep" data-i="${W.step + 1}">Bước tiếp</button>`; return; }
  result(r.ok, zh ? (r.ok ? (r.miss ? `Lệch ${r.miss} lần trên ${r.n} nét.` : 'Đúng thứ tự mọi nét.') : `Lệch ${r.miss} lần trên ${r.n} nét. Mục này sẽ quay lại ngày mai.`) : r.ok ? 'Nét xanh là chữ mẫu.' : 'Nét xanh là chữ mẫu. App chấm theo hình nên có lúc nhầm. Nếu bạn thấy đã đúng, bấm Tính là đúng.', !zh && !r.ok, run);
}
function result(ok, text, appeal, run) {
  if (run) Q.res = ok; else W.res = ok;
  $('#fb').innerHTML = `<h3>${ok ? 'Đúng' : 'Chưa đúng'}</h3>${text ? `<p>${text}</p>` : ''}${run ? `<p>${Q.q.ex}</p>` : ''}`;
  $('#act').innerHTML = `${run ? `<button class="btn o" data-say="${esc(Q.q.say)}" data-lang="${LANG[I[Q.list[Q.i]].lang].tts}">Nghe</button>` : `<button class="btn o" data-act="wstep" data-i="${W.step}">Viết lại</button>`}${appeal ? `<button class="btn o" data-act="${run ? 'okrun' : 'okwrite'}">Tính là đúng</button>` : ''}<button class="btn" id="next" data-act="${run ? 'next' : 'wnext'}">Tiếp</button>`;
  $('#next').scrollIntoView({ block: 'nearest' });
}
const openWrite = (ids, back, plan) => { W = { ids, i: 0, step: 0, back, plan }; if (dlg.open) dlg.close(); go('write'); };
const plain = s => s.toLowerCase().replace(/\u0301/g, '').replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

/* ---------- Thao tác ---------- */
const framed = (() => { try { return self !== top; } catch { return true; } })();
const sample = (ids, n) => shuffle(ids).slice(0, n);
const A = {
  step({ k }) {
    const [, n, rv, wr, ls] = LV[S.set.lv], o = { plan: k, back: 'home' };
    if (k === 'review') return startQuiz(sample(due('all'), rv), { ...o, lang: 'all' });
    if (k === 'py') { const s = pyNext(); return s ? learn(s.items.map(x => x.id), 'zh', 'home', o) : A.quizpy(); }
    if (k === 'zh') return learn(zhNew(n), 'zh', 'home', o);
    if (k === 'ru') return learn(ruNew(n), 'ru', 'home', o);
    if (k === 'en') return learn(enNew(n), 'en', 'home', { ...o, extra: enMore(3) });
    if (k === 'write') { const w = writeNew(wr); return w.length ? openWrite(w, 'home', k) : say('Bạn đã tập viết hết.'); }
    const pool = heard(); pool.length < 4 ? say('Học vài mục mới trước, rồi quay lại phần nghe.') : startQuiz(sample(pool, ls), { ...o, lang: 'all', mode: 'l' }); },
  more() { S.day = { d: today(), done: [] }; save(); render(); scrollTo(0, 0); },
  lv(e) { S.set.lv = +e.i; save(); render(); }, toggle({ k }) { const o = S.set.off; S.set.off = o.includes(k) ? o.filter(x => x !== k) : [...o, k]; save(); render(); },
  snooze() { S.bkz = today() + 2; save(); render(); },
  skip() { Q.list.splice(Q.i, 1); if (Q.i < Q.n) Q.n--; Q.i--; delete Q.res; delete Q.pick; if (!Q.list.length) { Q = null; return go('home'); } Q.q = {}; next(); },
  learnpy() { learn(pyNext().items.map(x => x.id), 'zh', 'zh'); }, quizpy() { startQuiz(sample(idsOf('zh', [3]), 12), { lang: 'zh', back: 'zh', test: 1, mode: 'l' }); },
  quizgr(e) { startQuiz(e.i ? shuffle(GRAMMAR[e.i].q.map((_, j) => `eg${e.i}-${j}`)) : shuffle(GRAMMAR.flatMap((g, i) => sample(g.q.map((_, j) => `eg${i}-${j}`), 2))), { lang: 'en', back: e.i ? 'gr-' + e.i : 'en', test: 1 }); },
  typew() { const a = RW.filter(x => S.c[x.id]).map(x => 'rtw-' + x.id.slice(3)); a.length ? startQuiz(sample(a, 10), { lang: 'ru', back: 'ru' }) : say('Học vài từ mới trước đã.'); },
  tab(e) { tab[e.k] = +e.i; render(); },
  wset(e) { const zh = e.l === 'zh'; openWrite(fresh(idsOf(e.l, [zh ? tab.zh : 0], 'draw'), 5), e.l); },
  wone(e) { openWrite([e.id], I[e.id].lang); },
  wquiz(e) { const ids = idsOf(e.l, [+e.i], +e.i && e.l === 'ru' ? 'type' : 'draw'), a = ids.filter(x => S.c[x]); startQuiz(sample(a.length >= 5 ? a : ids, 10), { lang: e.l, back: location.hash.slice(1), test: 1 }); },
  typeset() { startQuiz(shuffle(fresh(WORDS.map(x => x.id), 8)), { lang: 'ru', back: 'ru' }); },
  wstep(e) { W.step = +e.i; const it = I[W.ids[W.i]]; W.up = it.lang === 'ru' && W.step === 1 && steps(it).length === 3; delete W.res; render(); scrollTo(0, 0); },
  wform(e) { W.form = e.c; W.step = 0; render(); },
  wnext() { if (W.res !== undefined) grade(W.ids[W.i], W.res, true); delete W.res; delete W.form; W.up = false; W.step = 0; if (++W.i >= W.ids.length) { const n = W.ids.length, b = W.back; if (W.plan) markDone(W.plan); W = null; say(`Đã tập viết ${n} chữ. App sẽ nhắc bạn ôn lại.`); go(b); } else { render(); scrollTo(0, 0); } },
  okwrite() { W.res = true; A.wnext(); }, okrun() { Q.res = true; next(); },
  replay() { P?.replay(); }, undo() { P?.undo(); }, clear() { P?.clear(); }, judge() { if (P && !P.judge()) say('Hãy viết chữ vào khung trước.'); },
  giveup() { if (!P) return; P.reveal(); result(false, 'Xem lại thứ tự nét. Mục này sẽ quay lại ngày mai.', false, location.hash === '#run'); },
  key(e) { const i = $('#typed'); if (Q.res !== undefined) return; const a = i.selectionStart, b = i.selectionEnd; if (e.c) i.setRangeText(e.c, a, b, 'end'); else if (a !== b) i.setRangeText('', a, b, 'end'); else if (a) i.setRangeText('', a - 1, a, 'end'); i.focus({ preventScroll: true }); },
  hint() { if (Q.res !== undefined) return; const i = $('#typed'), r = Q.q.right.toLowerCase().replace(/\u0301/g, ''), v = i.value.toLowerCase(); let n = 0; while (n < v.length && plain(v[n]) === plain(r[n] || '')) n++; i.value = r.slice(0, n + 1); Q.hinted = 1; i.focus({ preventScroll: true }); },
  check() { if (Q.res !== undefined) return; const i = $('#typed'); if (!i.value.trim()) return say('Hãy gõ câu trả lời trước.'); const ok = plain(i.value) === plain(Q.q.right), h = Q.hinted; delete Q.hinted; i.readOnly = true; i.className = ok ? 'y' : 'n'; $('#kb').hidden = true;
    result(ok && !h, ok ? (h ? 'Bạn có dùng gợi ý nên mục này sẽ quay lại ngày mai.' : '') : '', false, true); if (ok && h) $('#fb h3').textContent = 'Đúng, có gợi ý'; },
  learnv({ k }) { const L = LISTS[k]; learn(unseen(L.list.filter(x => tab[k] < 0 || x.g === tab[k])).slice(0, 8), L.lang, L.lang); },
  quizv({ k }) { const L = LISTS[k]; startQuiz(sample(L.list.filter(x => tab[k] < 0 || x.g === tab[k]).map(x => x.id), 15), { lang: L.lang, back: L.lang, test: 1 }); },
  learnzh() { learn(ZH.filter(x => x.g === tab.zh && !S.c[x.id]).slice(0, 8).map(x => x.id), 'zh', 'zh'); },
  learnru(e) { const l = RL.filter(x => x.g === +e.i), n = l.filter(x => !S.c[x.id]); learn((n.length ? n : l).map(x => x.id), 'ru', 'ru'); },
  prev() { C.i--; render(); },
  fwd() { if (++C.i < C.ids.length) { render(); scrollTo(0, 0); } else { C.i--; startQuiz([...shuffle(C.ids), ...shuffle([...C.ids, ...(C.extra || [])])], { lang: C.lang, back: C.back, plan: C.plan, mode: 'all' }); } },
  show(e) { const it = I[e.id]; dlg.className = it.lang; dlg.innerHTML = `<div class="pad stack">${detail(it)}${!I['w' + it.id] ? '' : `<button class="btn c" data-act="wone" data-id="w${it.id}">Tập viết</button>`}<button class="btn o" data-act="close">Đóng</button></div>`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; },
  close() { dlg.close(); },
  quizg(e) { startQuiz(sample(idsOf(e.l, [+e.i]), 12), { lang: e.l, back: location.hash.slice(1), test: 1 }); },
  quiztense(e) { startQuiz(shuffle([`eu${e.i}`, ...EN[e.i].q.map((_, j) => `eq${e.i}-${j}`)]), { lang: 'en', back: 'en-' + e.i }); },
  diag() { startQuiz(shuffle(EN.flatMap((t, k) => sample(t.q.map((_, j) => `eq${k}-${j}`), 2))), { lang: 'en', back: 'en', test: 1 }); },
  set(e) { if (e.k === 'lang') { setup.lang = e.v; setup.gs = null; } else setup[e.k] = e.v === '' ? null : +e.v; render(); },
  begin() {
    const { lang, gs, n, only } = setup, mode = KIND[setup.kind], kd = mode === 'l' ? 'm' : mode, f0 = ids => mode === 'l' ? ids.filter(canL) : ids, f = ids => only === 0 ? ids : ids.filter(x => S.c[x] && (only === 1 || S.c[x][3] / S.c[x][2] < .7)), own = l => f(f0(idsOf(l, gs === null ? null : [gs], kd)));
    if (lang !== 'all') return startQuiz(sample(own(lang), n), { lang, back: 'quiz', test: 1, mode });
    const pools = ['zh', 'ru', 'en'].map(l => shuffle(own(l))), out = []; while (out.length < n && pools.some(p => p.length)) for (const p of pools) if (p.length && out.length < n) out.push(p.pop());
    startQuiz(shuffle(out), { lang, back: 'quiz', test: 1, mode }); },
  ans(e) { answer(+e.i); }, next,
  again() { startQuiz(shuffle(Q.miss), { lang: Q.lang, back: Q.back, mode: Q.mode }); },
  copy() { navigator.clipboard?.writeText(JSON.stringify(S)).then(() => { S.bk = today(); save(); render(); say('Đã sao chép mã sao lưu. Hãy dán vào ghi chú hoặc email.'); }, () => say('Trình duyệt không cho sao chép.')) ?? say('Trình duyệt không cho sao chép.'); },
  file() { const a = document.createElement('a'), d = new Date(); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `ba-thu-tieng-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); S.bk = today(); save(); render(); say('Đã tải file sao lưu.'); },
  async restore() { try { const f = $('#bf').files[0], o = JSON.parse(f ? await f.text() : $('#bk').value); if (!o || typeof o.c !== 'object') throw 0; S = clean(o); S.bk = today(); save(); render(); say(`Đã khôi phục ${Object.keys(S.c).length} mục.`); } catch { say('Mã hoặc file không hợp lệ. Tiến độ hiện tại vẫn giữ nguyên.'); } },
  async install() { await deferred?.prompt(); deferred = null; render(); }
};
document.addEventListener('click', e => { const b = e.target.closest('button'); if (e.target === dlg) return dlg.close(); if (!b) return; const d = b.dataset;
  if (d.say) speak(d.say, d.lang, d.slow); else if (d.go) go(d.go); else if (d.act) A[d.act](d); });
const bare = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
document.addEventListener('input', e => {
  if (e.target.id === 'findp') { const k = e.target.dataset.k, raw = e.target.value.trim(), q = bare(raw); $('#pl').innerHTML = phraseRows(LISTS[k].list.filter(x => q ? x.p.includes(raw) || bare(` ${x.p} ${x.py || ''} ${(x.py || '').replace(/[ ']/g, '')} ${x.vi}`).includes(' ' + q) : tab[k] < 0 || x.g === tab[k])); return; }
  if (e.target.id !== 'find') return; const raw = e.target.value.trim(), q = bare(raw);
  $('#g').innerHTML = zhCells(!q ? ZH.filter(x => x.g === tab.zh) : ZH.filter(x => x.ch === raw || x.trad === raw || x.vars.includes(raw) || (' ' + bare(`${x.hv} ${x.py} ${x.vi}`)).includes(' ' + q))); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'typed') { e.preventDefault(); return Q.res === undefined ? A.check() : next(); }
  if (location.hash === '#run' && Q && !Q.done && /^[1-4]$/.test(e.key) && Q.q.opts?.[e.key - 1]) answer(e.key - 1); });
addEventListener('hashchange', () => { if (dlg.open) dlg.close(); render(); scrollTo(0, 0); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; render(); });
// Khi trang được cập nhật lúc đang mở, giữ nguyên bài đang làm
const hot = self.claude?.hot;
hot?.snapshot?.(() => ({ setup, tab, W, C, Q: Q && { ...Q, did: [...Q.did] } }));
const start = d => { if (d?.tab) { setup = { ...setup, ...d.setup }; tab = { ...tab, ...d.tab }; W = d.W; C = d.C; Q = d.Q && { ...d.Q, did: new Set(d.Q.did) }; if (Q) delete Q.res; if (W) delete W.res; } render(); };
hot?.ready ? hot.ready(start) : start(hot?.data);
if (!framed && 'serviceWorker' in navigator) {
  const first = !navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { if (first) say('Đã lưu xong. Từ giờ app chạy được khi không có mạng.'); }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!first) say('Đã tải bản mới. Đóng rồi mở lại app để dùng.'); });
  navigator.storage?.persist?.();
}
}

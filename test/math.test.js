const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../math.js');
let seed = 5; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
test('answers correct and kid-friendly', () => {
  for (const op of ['add', 'sub', 'mul', 'div']) for (const level of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const q = M.question({ ops: [op], level }, r);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0, q.text);
    if (op === 'div') assert.equal(q.a % q.b, 0); if (op === 'sub') assert.ok(q.a >= q.b);
    if (level === 1 && op === 'add') assert.ok(q.a <= 10 && q.b <= 10);
  }
});
test('times table mode', () => {
  for (let i = 0; i < 200; i++) { const q = M.question({ ops: ['mul'], table: 7 }, r); assert.ok(q.a === 7 || q.b === 7); assert.ok(q.answer <= 84); }
  const d = M.question({ ops: ['div'], table: 6 }, r); assert.equal(d.b, 6);
});
test('quiz no repeats, check, report', () => {
  const qs = M.quiz({ ops: ['add'], level: 1 }, 20, r); assert.equal(qs.length, 20); for (let i = 1; i < 20; i++) assert.notEqual(qs[i].key, qs[i - 1].key);
  const q = { answer: 12 }; assert.ok(M.check(q, ' 12 ')); assert.ok(!M.check(q, '12.0')); assert.ok(!M.check(q, ''));
  const rep = M.report([{ ok: true, ms: 2000 }, { ok: true, ms: 1000 }, { ok: false, ms: 3000, q: { text: '3 × 4' } }, { ok: true, ms: 2000 }]);
  assert.equal(rep.percent, 75); assert.equal(rep.bestStreak, 2); assert.equal(rep.avgSeconds, 2); assert.equal(rep.wrong.length, 1); assert.equal(rep.stars, 1);
});
test('missing numbers and stories', () => {
  for (let i = 0; i < 200; i++) { const q = M.question({ ops: ['add', 'sub', 'mul', 'div'], level: 2 }, r), m = M.missing(q, r); const [l, rest] = m.text.split(' = '); const filled = l.replace('?', m.answer).replace('−', '-').replace('×', '*').replace('÷', '/'); assert.equal(eval(filled), +rest, m.text); }
  const s = M.story({ a: 5, b: 3, op: 'sub', answer: 2, text: '5 − 3', key: '5−3' }, r); assert.match(s.text, /5 .*3.*left\?/); assert.equal(s.answer, 2);
});
test('learning stats, weak facts, focus quiz, grid', () => {
  const q1 = { key: '7×8', text: '7 × 8', answer: 56 }, q2 = { key: '2+2', text: '2 + 2', answer: 4 };
  let st = M.learn({}, [{ q: q1, ok: false }, { q: q1, ok: false }, { q: q2, ok: true }]);
  assert.deepEqual(st['7×8'], { right: 0, wrong: 2, text: '7 × 8 = 56' }); assert.equal(M.weak(st)[0].key, '7×8'); assert.equal(M.weak(st).length, 1);
  const f = M.build({ ops: ['add'], level: 1, focus: true }, 9, r, st); assert.equal(f.length, 9); assert.ok(f.some(x => x.key === '7×8' && x.answer === 56 && x.again));
  const g = M.grid(st); assert.equal(g[6][7], 0); assert.equal(g[7][6], 0); assert.equal(g[0][0], null);
});
test('worksheet and digits', () => {
  const w = M.worksheet({ ops: ['mul'], level: 1 }, 12, r); assert.equal(w.questions.length, 12); assert.match(w.questions[0], /^1\. .* = ____$/); assert.match(w.answers[11], /^12\) \d+$/);
  assert.equal(M.digits('12 + 30', 'ar'), '١٢ + ٣٠'); assert.equal(M.digits('45', 'ml'), '൪൫'); assert.equal(M.fromDigits('١٢'), '12'); assert.ok(M.check({ answer: 12 }, '١٢')); assert.ok(M.check({ answer: 45 }, '൪൫'));
});

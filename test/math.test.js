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

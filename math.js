/* Arithmetic question generator and scorer. Browser: window.MathPractice. Node: require('./math.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MathPractice = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var RANGES = { 1: [1, 10], 2: [2, 20], 3: [10, 100] }, SIGN = { add: '+', sub: '−', mul: '×', div: '÷' };
  function int(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }
  /** one question. opts: {ops:['add',...], level:1-3, table: n (optional, times-table mode)} */
  function question(opts, r) {
    r = r || Math.random; var ops = opts.ops && opts.ops.length ? opts.ops : ['add'], op = ops[Math.floor(r() * ops.length)], R = RANGES[opts.level] || RANGES[1], a, b, ans;
    if (opts.table) { op = op === 'div' ? 'div' : 'mul'; var k = int(r, 1, 12); if (op === 'mul') { a = opts.table; b = k; if (r() < 0.5) { a = k; b = opts.table; } } else { a = opts.table * k; b = opts.table; } }
    else if (op === 'add') { a = int(r, R[0], R[1]); b = int(r, R[0], R[1]); }
    else if (op === 'sub') { a = int(r, R[0], R[1]); b = int(r, R[0], R[1]); if (b > a) { var t = a; a = b; b = t; } }
    else if (op === 'mul') { var top = opts.level === 3 ? 12 : opts.level === 2 ? 10 : 5; a = int(r, 1, top); b = int(r, 1, opts.level === 3 ? 20 : top); }
    else { var d = int(r, 1, opts.level === 1 ? 5 : opts.level === 2 ? 10 : 12); ans = int(r, 1, opts.level === 3 ? 20 : 10); a = d * ans; b = d; }
    ans = op === 'add' ? a + b : op === 'sub' ? a - b : op === 'mul' ? a * b : a / b;
    return { a: a, b: b, op: op, answer: ans, text: a + ' ' + SIGN[op] + ' ' + b, key: a + SIGN[op] + b };
  }
  /** a set of n questions with no immediate repeats */
  function quiz(opts, n, r) { r = r || Math.random; var out = [], last = ''; while (out.length < n) { var q = question(opts, r); if (q.key === last) continue; out.push(q); last = q.key; } return out; }
  function check(q, input) { var v = String(input).trim(); return v !== '' && /^-?\d+$/.test(v) && +v === q.answer; }
  /** summary of answers [{q, given, ok, ms}] */
  function report(answers) {
    var ok = answers.filter(function (x) { return x.ok; }).length, ms = answers.reduce(function (s, x) { return s + (x.ms || 0); }, 0), best = 0, run = 0, wrong = [];
    answers.forEach(function (x) { run = x.ok ? run + 1 : 0; if (run > best) best = run; if (!x.ok) wrong.push(x); });
    return { total: answers.length, correct: ok, percent: answers.length ? Math.round(ok * 100 / answers.length) : 0, bestStreak: best, avgSeconds: answers.length ? Math.round(ms / answers.length / 100) / 10 : 0, wrong: wrong, stars: ok === answers.length && answers.length ? 3 : ok / (answers.length || 1) >= 0.8 ? 2 : ok / (answers.length || 1) >= 0.5 ? 1 : 0 };
  }
  return { RANGES: RANGES, SIGN: SIGN, question: question, quiz: quiz, check: check, report: report };
});

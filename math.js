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
  function check(q, input) { var v = fromDigits(String(input)).trim(); return v !== '' && /^-?\d+$/.test(v) && +v === q.answer; }
  /** summary of answers [{q, given, ok, ms}] */
  function report(answers) {
    var ok = answers.filter(function (x) { return x.ok; }).length, ms = answers.reduce(function (s, x) { return s + (x.ms || 0); }, 0), best = 0, run = 0, wrong = [];
    answers.forEach(function (x) { run = x.ok ? run + 1 : 0; if (run > best) best = run; if (!x.ok) wrong.push(x); });
    return { total: answers.length, correct: ok, percent: answers.length ? Math.round(ok * 100 / answers.length) : 0, bestStreak: best, avgSeconds: answers.length ? Math.round(ms / answers.length / 100) / 10 : 0, wrong: wrong, stars: ok === answers.length && answers.length ? 3 : ok / (answers.length || 1) >= 0.8 ? 2 : ok / (answers.length || 1) >= 0.5 ? 1 : 0 };
  }
  /** "missing number" version of a question: 7 + ? = 12 */
  function missing(q, r) { r = r || Math.random; var hideA = r() < 0.5, c = q.answer; var text = (hideA ? '?' : q.a) + ' ' + SIGN[q.op] + ' ' + (hideA ? q.b : '?') + ' = ' + c; return { a: q.a, b: q.b, op: q.op, answer: hideA ? q.a : q.b, text: text, key: 'm' + q.key + (hideA ? 'a' : 'b'), missing: true, full: q.text + ' = ' + c }; }
  var NAMES = ['Aisha', 'Omar', 'Meera', 'Arjun', 'Layla', 'Salim', 'Noor', 'Rahul'], THINGS = [['dates', '🌴'], ['pearls', '⚪'], ['marbles', '🔵'], ['stickers', '⭐'], ['mangoes', '🥭'], ['shells', '🐚']];
  /** a short story question built from the same numbers */
  function story(q, r) {
    r = r || Math.random; var n = NAMES[Math.floor(r() * NAMES.length)], m = NAMES[(NAMES.indexOf(n) + 1 + Math.floor(r() * (NAMES.length - 1))) % NAMES.length], t = THINGS[Math.floor(r() * THINGS.length)], text;
    if (q.op === 'add') text = n + ' has ' + q.a + ' ' + t[0] + ' ' + t[1] + ' and gets ' + q.b + ' more. How many now?';
    else if (q.op === 'sub') text = n + ' has ' + q.a + ' ' + t[0] + ' ' + t[1] + ' and gives ' + q.b + ' to ' + m + '. How many are left?';
    else if (q.op === 'mul') text = 'There are ' + q.a + ' bags with ' + q.b + ' ' + t[0] + ' ' + t[1] + ' in each. How many ' + t[0] + ' in all?';
    else text = n + ' shares ' + q.a + ' ' + t[0] + ' ' + t[1] + ' equally among ' + q.b + ' friends. How many does each friend get?';
    return Object.assign({}, q, { text: text, story: true, key: 's' + q.key, full: q.text + ' = ' + q.answer });
  }
  /** record answers into per-fact stats { key: { right, wrong, text } } */
  function learn(stats, answers) { stats = stats || {}; answers.forEach(function (x) { var k = x.q.key, s = stats[k] || { right: 0, wrong: 0, text: x.q.full || x.q.text + ' = ' + x.q.answer }; if (x.ok) s.right++; else s.wrong++; stats[k] = s; }); return stats; }
  /** facts with the most trouble first */
  function weak(stats, n) { return Object.keys(stats || {}).filter(function (k) { return stats[k].wrong > 0; }).sort(function (a, b) { var A = stats[a], B = stats[b]; return (B.wrong - B.right * 0.5) - (A.wrong - A.right * 0.5); }).slice(0, n || 10).map(function (k) { return Object.assign({ key: k }, stats[k]); }); }
  /** quiz with the chosen style; focus mixes in about a third of the weakest facts again */
  function build(opts, n, r, stats) {
    r = r || Math.random; var base = quiz(opts, n, r), style = opts.style || 'plain';
    var out = base.map(function (q) { return style === 'missing' ? missing(q, r) : style === 'story' ? story(q, r) : style === 'mix' ? (r() < 0.33 ? missing(q, r) : r() < 0.5 ? story(q, r) : q) : q; });
    if (opts.focus && stats) { var w = weak(stats, Math.ceil(n / 3)).filter(function (x) { return /^\d+[+−×÷]\d+$/.test(x.key); }); w.forEach(function (x, i) { var m = /^(\d+)([+−×÷])(\d+)$/.exec(x.key), op = { '+': 'add', '−': 'sub', '×': 'mul', '÷': 'div' }[m[2]], a = +m[1], b = +m[3]; var ans = op === 'add' ? a + b : op === 'sub' ? a - b : op === 'mul' ? a * b : a / b; out[(i * 3 + 1) % out.length] = { a: a, b: b, op: op, answer: ans, text: a + ' ' + SIGN[op] + ' ' + b, key: x.key, again: true }; }); }
    return out;
  }
  /** times table mastery 1–12 × 1–12 from stats: null (not tried), or share right 0..1 */
  function grid(stats) { var g = []; for (var a = 1; a <= 12; a++) { var row = []; for (var b = 1; b <= 12; b++) { var s1 = (stats || {})[a + '×' + b], s2 = (stats || {})[b + '×' + a], R = (s1 ? s1.right : 0) + (a !== b && s2 ? s2.right : 0), W = (s1 ? s1.wrong : 0) + (a !== b && s2 ? s2.wrong : 0); row.push(R + W ? R / (R + W) : null); } g.push(row); } return g; }
  /** a printable worksheet and its answers */
  function worksheet(opts, n, r) { var qs = build(opts, n, r); return { questions: qs.map(function (q, i) { return (i + 1) + '. ' + (q.story || q.missing ? q.text : q.text + ' = ____'); }), answers: qs.map(function (q, i) { return (i + 1) + ') ' + q.answer; }) }; }
  /** show digits in Arabic-Indic or Malayalam numerals */
  function digits(s, script) { var map = script === 'ar' ? '٠١٢٣٤٥٦٧٨٩' : script === 'ml' ? '൦൧൨൩൪൫൬൭൮൯' : null; return map ? String(s).replace(/\d/g, function (d) { return map[+d]; }) : String(s); }
  function fromDigits(s) { return String(s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[൦-൯]/g, function (d) { return '൦൧൨൩൪൫൬൭൮൯'.indexOf(d); }); }
  return { missing: missing, story: story, learn: learn, weak: weak, build: build, grid: grid, worksheet: worksheet, digits: digits, fromDigits: fromDigits, RANGES: RANGES, SIGN: SIGN, question: question, quiz: quiz, check: check, report: report };
});

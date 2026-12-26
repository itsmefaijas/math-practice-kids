(function () {
  'use strict';
  var M = window.MathPractice, $ = function (id) { return document.getElementById(id); }, qs = [], i = 0, answers = [], t0 = 0, qStart = 0, tick = null, sprint = false, streak = 0, locked = false, HK = 'math-kids-history';
  for (var t = 2; t <= 12; t++) { var o = document.createElement('option'); o.value = t; o.textContent = t + ' times table'; $('table').appendChild(o); }
  '7 8 9 4 5 6 1 2 3 ⌫ 0 ✓'.split(' ').forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.dataset.k = k; $('keys').appendChild(b); });
  function show(id) { ['setup', 'play', 'done'].forEach(function (x) { $(x).hidden = x !== id; }); }
  function hist() { try { return JSON.parse(localStorage.getItem(HK)) || []; } catch (e) { return []; } }
  function showHist() { var h = hist(); $('hist').textContent = h.length ? 'Last time: ' + h[0].correct + ' of ' + h[0].total + ' right (' + h[0].percent + '%). Games played: ' + h.length + '.' : ''; }
  function opts() { return { ops: Array.prototype.filter.call(document.querySelectorAll('[name=op]'), function (c) { return c.checked; }).map(function (c) { return c.value; }), level: +$('level').value, table: +$('table').value || 0 }; }
  function begin(list) {
    sprint = !list && $('mode').value === 'sprint'; var o = opts(); if (!o.ops.length) { o.ops = ['add']; document.querySelector('[name=op]').checked = true; }
    qs = list || M.quiz(o, sprint ? 200 : +$('mode').value); i = 0; answers = []; streak = 0; t0 = Date.now(); show('play'); clearInterval(tick);
    tick = setInterval(function () { var s = Math.floor((Date.now() - t0) / 1000); if (sprint) { $('timer').textContent = '⏱ ' + Math.max(0, 60 - s) + 's'; if (s >= 60) finish(); } else $('timer').textContent = '⏱ ' + s + 's'; }, 250);
    $('timer').textContent = sprint ? '⏱ 60s' : '⏱ 0s'; next();
  }
  function next() {
    if (i >= qs.length) return finish(); locked = false;
    $('q').textContent = qs[i].text + ' = ?'; $('ans').value = ''; $('fb').textContent = ''; $('fb').className = '';
    $('count').textContent = sprint ? 'Answered ' + answers.length : 'Question ' + (i + 1) + ' of ' + qs.length; $('prog').style.width = (sprint ? 0 : i * 100 / qs.length) + '%';
    $('streak').textContent = '🔥 ' + streak; qStart = Date.now(); try { $('ans').focus(); } catch (e) {}
  }
  function submit() {
    if (locked || $('play').hidden) return; var v = $('ans').value; if (v.trim() === '') return; var q = qs[i], ok = M.check(q, v); locked = true;
    answers.push({ q: q, given: v.trim(), ok: ok, ms: Date.now() - qStart }); streak = ok ? streak + 1 : 0;
    $('fb').textContent = ok ? (streak >= 5 && streak % 5 === 0 ? 'Brilliant! ' + streak + ' in a row!' : 'Correct!') : 'Not quite: ' + q.text + ' = ' + q.answer; $('fb').className = ok ? 'ok' : 'no';
    i++; setTimeout(next, ok ? 450 : 1400);
  }
  function finish() {
    clearInterval(tick); if ($('play').hidden) return; var r = M.report(answers); show('done');
    $('res').textContent = r.correct + ' of ' + r.total + ' right ' + new Array(r.stars + 1).join('⭐');
    $('resText').textContent = r.total ? 'That is ' + r.percent + '%. Best streak: ' + r.bestStreak + '. Average ' + r.avgSeconds + ' seconds per question.' : 'No answers this time.';
    var box = $('wrongBox'); box.textContent = '';
    if (r.wrong.length) { var h = document.createElement('h3'); h.textContent = 'Practise these again'; box.appendChild(h); var ul = document.createElement('ul'); r.wrong.forEach(function (w) { var li = document.createElement('li'); li.textContent = w.q.text + ' = ' + w.q.answer + ' (you said ' + w.given + ')'; ul.appendChild(li); }); box.appendChild(ul); }
    $('redo').hidden = !r.wrong.length; $('redo').onclick = function () { begin(r.wrong.map(function (w) { return w.q; })); };
    var hs = hist(); hs.unshift({ at: Date.now(), total: r.total, correct: r.correct, percent: r.percent }); try { localStorage.setItem(HK, JSON.stringify(hs.slice(0, 50))); } catch (e) {}
  }
  $('f').onsubmit = function (e) { e.preventDefault(); submit(); };
  $('keys').onclick = function (e) { var k = e.target.dataset && e.target.dataset.k; if (!k) return; if (k === '✓') submit(); else if (k === '⌫') $('ans').value = $('ans').value.slice(0, -1); else if ($('ans').value.length < 5) $('ans').value += k; };
  $('start').onclick = function () { begin(); }; $('again').onclick = function () { begin(); }; $('menu').onclick = function () { show('setup'); showHist(); }; $('stop').onclick = finish;
  $('table').onchange = function () { if ($('table').value) { document.querySelector('[value=mul]').checked = true; } };
  showHist();
})();

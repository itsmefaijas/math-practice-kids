(function () {
  'use strict';
  var M = window.MathPractice, $ = function (id) { return document.getElementById(id); }, qs = [], i = 0, answers = [], t0 = 0, qStart = 0, tick = null, sprint = false, streak = 0, locked = false, HK = 'math-kids-history', KK = 'math-kids-names', kids = ['Me'];
  try { kids = JSON.parse(localStorage.getItem(KK)) || kids; } catch (e) {}
  function kidKey(base) { var k = $('kid').value || 'Me'; return k === 'Me' ? base : base + '-' + k; }
  function paintKids(sel) { var box = $('kid'); box.textContent = ''; kids.forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = k; box.appendChild(o); }); if (sel) box.value = sel; }
  function stats() { try { return JSON.parse(localStorage.getItem(kidKey('math-kids-facts'))) || {}; } catch (e) { return {}; } }
  function fmt(t) { return M.digits(t, $('script').value); }
  function say(t) { if (!$('speak').checked || !window.speechSynthesis) return; var u = new SpeechSynthesisUtterance(t.replace(/−/g, ' minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/\?/g, ' what ').replace(/=/g, ' equals ')); u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); }
  function paintMastery() {
    var g = M.grid(stats()), box = $('grid12'); box.textContent = '';
    var corner = document.createElement('span'); corner.textContent = '×'; corner.className = 'h'; box.appendChild(corner);
    for (var b = 1; b <= 12; b++) { var hh = document.createElement('span'); hh.className = 'h'; hh.textContent = fmt(String(b)); box.appendChild(hh); }
    g.forEach(function (row, a) { var h = document.createElement('span'); h.className = 'h'; h.textContent = fmt(String(a + 1)); box.appendChild(h); row.forEach(function (v, b) { var c = document.createElement('span'); c.className = v == null ? 'na' : v >= 0.8 ? 'good' : v >= 0.5 ? 'mid' : 'bad'; c.title = (a + 1) + ' × ' + (b + 1) + ' = ' + (a + 1) * (b + 1) + (v == null ? ' · not tried' : ' · ' + Math.round(v * 100) + '% right'); c.textContent = fmt(String((a + 1) * (b + 1))); box.appendChild(c); }); });
    var ul = $('weakList'); ul.textContent = ''; M.weak(stats(), 8).forEach(function (w) { var li = document.createElement('li'); li.textContent = fmt(w.text) + ' · wrong ' + w.wrong + (w.wrong === 1 ? ' time' : ' times') + (w.right ? ', right ' + w.right : ''); ul.appendChild(li); }); if (!ul.children.length) ul.appendChild(document.createElement('li')).textContent = 'Nothing yet. Every fact answered right so far!';
  }
  function chart() { var h = hist().slice(0, 10).reverse(), box = $('chart'); box.textContent = ''; h.forEach(function (x) { var c = document.createElement('i'); c.style.height = Math.max(4, x.percent) + '%'; c.title = x.correct + ' of ' + x.total + ' (' + x.percent + '%)'; c.className = x.percent >= 80 ? 'good' : x.percent >= 50 ? 'mid' : 'bad'; box.appendChild(c); }); }
  for (var t = 2; t <= 12; t++) { var o = document.createElement('option'); o.value = t; o.textContent = t + ' times table'; $('table').appendChild(o); }
  '7 8 9 4 5 6 1 2 3 ⌫ 0 ✓'.split(' ').forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.dataset.k = k; $('keys').appendChild(b); });
  function show(id) { ['setup', 'play', 'done'].forEach(function (x) { $(x).hidden = x !== id; }); }
  function hist() { try { return JSON.parse(localStorage.getItem(kidKey(HK))) || []; } catch (e) { return []; } }
  function showHist() { var h = hist(); $('hist').textContent = h.length ? 'Last time: ' + h[0].correct + ' of ' + h[0].total + ' right (' + h[0].percent + '%). Games played: ' + h.length + '.' : ''; }
  function opts() { return { style: $('style').value, focus: $('focus').checked, ops: Array.prototype.filter.call(document.querySelectorAll('[name=op]'), function (c) { return c.checked; }).map(function (c) { return c.value; }), level: +$('level').value, table: +$('table').value || 0 }; }
  function begin(list) {
    sprint = !list && $('mode').value === 'sprint'; var o = opts(); if (!o.ops.length) { o.ops = ['add']; document.querySelector('[name=op]').checked = true; }
    qs = list || M.build(o, sprint ? 200 : +$('mode').value, null, stats()); i = 0; answers = []; streak = 0; t0 = Date.now(); show('play'); clearInterval(tick);
    tick = setInterval(function () { var s = Math.floor((Date.now() - t0) / 1000); if (sprint) { $('timer').textContent = '⏱ ' + Math.max(0, 60 - s) + 's'; if (s >= 60) finish(); } else $('timer').textContent = '⏱ ' + s + 's'; }, 250);
    $('timer').textContent = sprint ? '⏱ 60s' : '⏱ 0s'; next();
  }
  function next() {
    if (i >= qs.length) return finish(); locked = false;
    var qt = qs[i].story || qs[i].missing ? qs[i].text : qs[i].text + ' = ?'; $('q').textContent = fmt(qt); $('q').classList.toggle('story', !!qs[i].story); say(qt); $('ans').value = ''; $('fb').textContent = ''; $('fb').className = '';
    $('count').textContent = sprint ? 'Answered ' + answers.length : 'Question ' + (i + 1) + ' of ' + qs.length; $('prog').style.width = (sprint ? 0 : i * 100 / qs.length) + '%';
    $('streak').textContent = '🔥 ' + streak; qStart = Date.now(); try { $('ans').focus(); } catch (e) {}
  }
  function submit() {
    if (locked || $('play').hidden) return; var v = $('ans').value; if (v.trim() === '') return; var q = qs[i], ok = M.check(q, v); locked = true;
    answers.push({ q: q, given: v.trim(), ok: ok, ms: Date.now() - qStart }); streak = ok ? streak + 1 : 0;
    $('fb').textContent = ok ? (streak >= 5 && streak % 5 === 0 ? 'Brilliant! ' + streak + ' in a row!' : 'Correct!') : 'Not quite: ' + fmt(q.full || q.text + ' = ' + q.answer); $('fb').className = ok ? 'ok' : 'no';
    i++; setTimeout(next, ok ? 450 : 1400);
  }
  function finish() {
    clearInterval(tick); if ($('play').hidden) return; var r = M.report(answers); show('done');
    try { localStorage.setItem(kidKey('math-kids-facts'), JSON.stringify(M.learn(stats(), answers))); } catch (e) {}
    $('res').textContent = r.correct + ' of ' + r.total + ' right ' + new Array(r.stars + 1).join('⭐');
    $('resText').textContent = r.total ? 'That is ' + r.percent + '%. Best streak: ' + r.bestStreak + '. Average ' + r.avgSeconds + ' seconds per question.' : 'No answers this time.';
    var box = $('wrongBox'); box.textContent = '';
    if (r.wrong.length) { var h = document.createElement('h3'); h.textContent = 'Practise these again'; box.appendChild(h); var ul = document.createElement('ul'); r.wrong.forEach(function (w) { var li = document.createElement('li'); li.textContent = fmt(w.q.full || w.q.text + ' = ' + w.q.answer) + ' (you said ' + w.given + ')'; ul.appendChild(li); }); box.appendChild(ul); }
    $('redo').hidden = !r.wrong.length; $('redo').onclick = function () { begin(r.wrong.map(function (w) { return w.q; })); };
    var hs = hist(); hs.unshift({ at: Date.now(), total: r.total, correct: r.correct, percent: r.percent }); try { localStorage.setItem(kidKey(HK), JSON.stringify(hs.slice(0, 50))); } catch (e) {}
  }
  $('f').onsubmit = function (e) { e.preventDefault(); submit(); };
  $('keys').onclick = function (e) { var k = e.target.dataset && e.target.dataset.k; if (!k) return; if (k === '✓') submit(); else if (k === '⌫') $('ans').value = $('ans').value.slice(0, -1); else if ($('ans').value.length < 5) $('ans').value += k; };
  $('start').onclick = function () { begin(); }; $('again').onclick = function () { begin(); }; $('menu').onclick = function () { show('setup'); showHist(); chart(); paintMastery(); }; $('stop').onclick = finish;
  $('table').onchange = function () { if ($('table').value) { document.querySelector('[value=mul]').checked = true; } };
  $('addKid').onclick = function () { var n = (prompt('Child\'s name') || '').trim().slice(0, 20); if (!n || kids.indexOf(n) >= 0) return; kids.push(n); try { localStorage.setItem(KK, JSON.stringify(kids)); } catch (e) {} paintKids(n); showHist(); chart(); paintMastery(); };
  $('kid').onchange = function () { showHist(); chart(); paintMastery(); };
  $('script').onchange = paintMastery;
  $('print').onclick = function () { var o = opts(), w = M.worksheet(o, 20), sh = $('sheet'); sh.textContent = ''; var h = document.createElement('h2'); h.textContent = 'Maths worksheet' + ($('kid').value !== 'Me' ? ' · ' + $('kid').value : '') + ' · ' + new Date().toLocaleDateString(); sh.appendChild(h); var ol = document.createElement('div'); ol.className = 'wq'; w.questions.forEach(function (q) { var p = document.createElement('p'); p.textContent = fmt(q); ol.appendChild(p); }); sh.appendChild(ol); var k = document.createElement('p'); k.className = 'key'; k.textContent = 'Answers: ' + fmt(w.answers.join('   ')); sh.appendChild(k); document.body.classList.add('printSheet'); try { window.print(); } catch (e) {} setTimeout(function () { document.body.classList.remove('printSheet'); }, 600); };
  paintKids(); showHist(); chart(); paintMastery();
})();

/* Fills in the tables, popups and the TS outcome grid of the ReactBench post.
   Reads window.PW_REACTBENCH_DATA (assets/post_data.js, generated) and looks only inside #pw-reactbench.
   In index.html, each table is one line:  <div class="pw-widget" data-pw="NAME"></div>
   NAMEs: agree-hf, agree-pbe0, agree-d3bj, efficiency, ts-leaderboard, ts-grid.
   A settings popup is any  <button class="pw-pop" data-pop="GROUP:KEY">  (GROUP: spe, eff or ts).
   No outside libraries. To change a column heading, edit the text in this file. */
(function () {
  'use strict';
  var root = document.getElementById('pw-reactbench'), D = window.PW_REACTBENCH_DATA;
  if (!root || !D) return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var q = function (sel) { return root.querySelector(sel); };
  var each = function (sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); };
  var fill = function (name, htmlText) { each('[data-pw="' + name + '"]', function (el) { el.innerHTML = htmlText; }); };
  var wrap = function (t) { return '<div class="pw-tablewrap">' + t + '</div>'; };
  var sw = function (r) { return '<th scope="row" class="pw-sw pw-' + r.code.toLowerCase() + '"><span class="pw-dot"></span>' + esc(r.software) + '</th>'; };
  var pop = function (group, key, label) { return '<button type="button" class="pw-pop" data-pop="' + group + ':' + key + '">' + esc(label) + '</button>'; };

  /* ------------------------------------------------ Step 1: agreement tables, one per test case */
  var A = D.spe.agree, S = D.spe.structures;
  function agree(trial, cols, perCols) {
    var rows = A.filter(function (r) { return r[trial]; });
    var h = '<table><thead><tr><th>Software</th><th>Settings</th>' +
      cols.map(function (c) { return '<th class="pw-n">' + c[1] + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr>' + sw(r) + '<td>' + pop('spe', r.key, r.tier) + '</td>' +
          cols.map(function (c) { return '<td class="pw-n">' + esc(r[trial][c[0]]) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
    var d = '<table><thead><tr><th>Structure</th>' + perCols.map(function (pc) {
      return rows.filter(function (r) { return !pc[2] || pc[2](r); }).map(function (r) {
        return '<th class="pw-n">' + esc(r.code + ' ' + r.tier.toLowerCase()) + '<br>' + pc[1] + '</th>';
      }).join('');
    }).join('') + '</tr></thead><tbody>' + S.map(function (s) {
      return '<tr><td>' + esc(s.id) + '<span class="pw-role">' + esc(s.role) + '</span></td>' + perCols.map(function (pc) {
        return rows.filter(function (r) { return !pc[2] || pc[2](r); }).map(function (r) {
          return '<td class="pw-n">' + esc(s.v[r.key][pc[0]]) + '</td>';
        }).join('');
      }).join('') + '</tr>';
    }).join('') + '</tbody></table>';
    return wrap(h) + '<details class="pw-more"><summary>Values for each of the 13 structures</summary>' + wrap(d) + '</details>';
  }
  fill('agree-hf', agree('hf', [['e', 'Energy, largest deviation (E<sub>h</sub>)']], [['hf_e', 'energy (E<sub>h</sub>)']]));
  fill('agree-pbe0', agree('pbe0',
    [['e', 'Energy (E<sub>h</sub>)'], ['b', 'Barrier (kcal/mol)'], ['g', 'Gradient (E<sub>h</sub>/bohr)']],
    [['pbe0_e', 'energy (E<sub>h</sub>)'], ['pbe0_g', 'gradient (E<sub>h</sub>/bohr)']]));
  fill('agree-d3bj', agree('d3bj',
    [['e', 'D3BJ energy (E<sub>h</sub>)'], ['g', 'D3BJ gradient (E<sub>h</sub>/bohr)']],
    [['d3bj_e', 'energy (E<sub>h</sub>)'], ['d3bj_g', 'gradient (E<sub>h</sub>/bohr)', function (r) { return r.d3bj.g !== 'reference'; }]]));

  /* ------------------------------------------------ Step 2: efficiency table */
  var E = D.spe.eff;
  fill('efficiency', wrap('<table><thead><tr class="pw-grp"><th></th>' +
    '<th colspan="4" class="pw-codehead pw-sepl pw-orca"><span class="pw-dot"></span>ORCA 6.0.1 ' + pop('eff', 'orca', 'Default') + '<br>cores</th>' +
    '<th colspan="4" class="pw-codehead pw-sepl pw-nwchem"><span class="pw-dot"></span>NWChem 7.3.1 ' + pop('eff', 'nwchem', 'Default') + '<br>compute processes (cores used)</th></tr>' +
    '<tr><th>Step</th>' + E.cores.map(function (n, i) { return '<th class="pw-n' + (i ? '' : ' pw-sepl') + '">' + n + '</th>'; }).join('') +
    E.cores.map(function (n, i) { return '<th class="pw-n' + (i ? '' : ' pw-sepl') + '">' + n + ' (' + E.nw_slots[i] + ')</th>'; }).join('') + '</tr></thead><tbody>' +
    E.rows.map(function (r) {
      var cells = function (a) { return a.map(function (v, i) { return '<td class="pw-n' + (i ? '' : ' pw-sepl') + '">' + esc(v) + '</td>'; }).join(''); };
      return '<tr><th scope="row" class="pw-sw">' + esc(r.step) + '</th>' + cells(r.orca) + cells(r.nwchem) + '</tr>';
    }).join('') + '</tbody></table>'));

  /* ------------------------------------------------ Step 3: leaderboard */
  var frac = function (p) { return '<span class="pw-num">' + p[0] + '/' + p[1] + '</span><span class="pw-pct">' + Math.round(100 * p[0] / p[1]) + '%</span>'; };
  var lb = '<table><thead><tr class="pw-grp"><th></th><th></th><th class="pw-acc pw-sepl" colspan="3">Accuracy</th><th class="pw-cost pw-sepl" colspan="3">Cost per run (mean)</th></tr>' +
    '<tr><th>Software</th><th>Settings</th><th class="pw-c pw-acc pw-sepl">Valid TS</th><th class="pw-c pw-acc">Intended</th><th class="pw-c pw-acc">Lowest barrier</th>' +
    '<th class="pw-c pw-cost pw-sepl">Optimization cycles</th><th class="pw-c pw-cost">Gradient calls</th><th class="pw-c pw-cost">Hessian calls</th></tr></thead><tbody>';
  ['Default', 'Tuned'].forEach(function (tier) {
    lb += '<tr class="pw-tier"><th colspan="2" scope="rowgroup">' + tier + ' settings</th><td class="pw-sepl" colspan="3"></td><td class="pw-sepl" colspan="3"></td></tr>';
    D.ts.rows.filter(function (r) { return r.tier === tier; }).forEach(function (r) {
      lb += '<tr>' + sw(r) + '<td>' + pop('ts', r.key, r.tier) + '</td>' +
        '<td class="pw-c pw-sepl">' + frac(r.valid) + '</td><td class="pw-c">' + frac(r.intended) + '</td><td class="pw-c">' + frac(r.lowest) + '</td>' +
        '<td class="pw-c pw-sepl">' + r.cycles.toFixed(1) + '</td><td class="pw-c">' + r.gradients.toFixed(1) + '</td><td class="pw-c">' + r.hessians.toFixed(1) + '</td></tr>';
    });
  });
  fill('ts-leaderboard', wrap(lb + '</tbody></table>'));

  /* ------------------------------------------------ settings popups */
  var POPS = { spe: D.spe.popups, eff: E.popups, ts: D.ts.popups };
  var dlg = document.createElement('dialog');
  dlg.innerHTML = '<div class="pw-dlg-head"><p class="pw-dlg-title"></p><button type="button" class="pw-close" aria-label="Close">×</button></div><div class="pw-dlg-body"></div>';
  root.appendChild(dlg);
  root.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button.pw-pop') : null;
    if (!b || !root.contains(b)) return;
    var k = b.getAttribute('data-pop').split(':'), p = (POPS[k[0]] || {})[k[1]];
    if (!p) return;
    dlg.querySelector('.pw-dlg-title').textContent = p.title;
    var h = p.description.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
    var inputs = p.inputs || [{ heading: 'Input file', text: p.input }];
    inputs.forEach(function (inp) {
      h += '<p class="pw-dlg-sub">' + esc(inp.heading || ('Input file' + (inp.case ? ': ' + inp.case : ''))) + '</p><pre>' + esc(inp.text) + '</pre>';
    });
    dlg.querySelector('.pw-dlg-body').innerHTML = h;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || (e.target.closest && e.target.closest('.pw-close'))) { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  });

  /* ------------------------------------------------ Step 3: outcome grid and imaginary-mode viewer */
  var G = D.ts.grid, host = q('[data-pw="ts-grid"]');
  if (!host) return;
  var CLS = { valid: 'Converged, 1 imaginary mode', multi: 'Converged, more than 1 imaginary mode', failed: 'Did not converge', killed: 'Killed or crashed' };
  var IRC = { intended: 'intended', inverse_intended: 'intended' };
  var g = '<thead><tr><th class="pw-rl" colspan="2">Reaction / guess</th>' +
    G.cols.map(function (c) { return '<th>' + esc(c.code) + '<span>' + esc(c.tier) + '</span></th>'; }).join('') + '</tr></thead><tbody>';
  G.rxns.forEach(function (r) {
    r.guesses.forEach(function (gs, i) {
      g += '<tr class="' + (i === 0 ? 'pw-first' : '') + '">';
      if (i === 0) g += '<td class="pw-rxn" rowspan="' + r.guesses.length + '" title="' + esc(r.smiles[0] + ' → ' + r.smiles[1]) + '">' + esc(r.reaction.replace('khp_', '')) + '</td>';
      g += '<td class="pw-guess">' + esc(gs) + '</td>';
      G.cols.forEach(function (c) {
        var id = c.key + '|' + r.reaction + '|' + gs, x = G.cells[id];
        var tip = c.code + ' ' + c.tier.toLowerCase() + ', ' + r.reaction + ' ' + gs + ': ' + CLS[x.cls] +
          (x.imag.length ? '; imaginary: ' + x.imag.map(function (f) { return f.toFixed(0); }).join(', ') + ' cm⁻¹' : '');
        g += '<td class="pw-cell"><button type="button" class="pw-' + x.cls + '" data-id="' + esc(id) + '" title="' + esc(tip) + '" aria-label="' + esc(tip) + '"' +
          (x.cls === 'killed' ? ' disabled' : '') + '>' + (x.cls === 'failed' ? '×' : x.cls === 'killed' ? '–' : x.n_imag) + '</button></td>';
      });
      g += '</tr>';
    });
  });
  g += '</tbody><tfoot><tr><td class="pw-rl" colspan="2">Valid TS</td>' + G.cols.map(function (c) {
    var n = G.counts[c.key]; return '<td>' + n.valid + '/' + (n.valid + n.multi + n.failed + n.killed) + '</td>';
  }).join('') + '</tr></tfoot>';
  host.innerHTML = '<div class="pw-gridlayout"><div class="pw-gridwrap"><table class="pw-grid">' + g + '</table></div>' +
    '<div class="pw-viewer" aria-live="polite"><div class="pw-empty">Click a cell in the grid to see its imaginary mode.</div></div></div>';
  var viewer = host.querySelector('.pw-viewer');
  host.querySelector('.pw-grid').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null; if (b && !b.disabled) show(b);
  });

  var ATOM = { C: { r: 0.34, c: '#555b61' }, O: { r: 0.32, c: '#d6352b' }, H: { r: 0.21, c: '#e6e6e6' }, N: { r: 0.33, c: '#3355dd' } };
  var css = function (n) { return getComputedStyle(root).getPropertyValue(n).trim(); };
  var key = function (b) { return b[0] + '-' + b[1]; };
  var V = null, playing = true, phase = 0, last = null, raf = null;
  var vq = function (sel) { return viewer.querySelector(sel); };

  function show(btn) {
    each('.pw-cell button.pw-sel', function (b) { b.classList.remove('pw-sel'); });
    btn.classList.add('pw-sel');
    var id = btn.getAttribute('data-id'), parts = id.split('|'), ck = parts[0], rxn = parts[1], gs = parts[2];
    var col = G.cols.filter(function (c) { return c.key === ck; })[0], x = G.cells[id], s = G.structs[id];
    var r = G.rxns.filter(function (z) { return z.reaction === rxn; })[0];
    var facts = [CLS[x.cls], x.cycles + ' ' + (col.code === 'NWChem' ? 'steps' : 'cycles'), x.gradients + ' gradient calls'];
    if (x.cls === 'valid' && x.irc) facts.push('quick IRC: ' + (IRC[x.irc] || x.irc));
    if (x.dE !== null) facts.push('ΔE‡ ' + x.dE.toFixed(2) + ' kcal/mol');
    viewer.innerHTML =
      '<p class="pw-vtitle">' + esc(col.code + ' · ' + col.tier + ': ' + rxn + ' / ' + gs) + '</p>' +
      '<div class="pw-meta">' + esc(r.smiles[0] + ' → ' + r.smiles[1]) + '<br>' + esc(facts.join(' · ')) + '</div>' +
      '<div class="pw-modes">' + s.modes.map(function (m, i) { return '<button type="button" data-i="' + i + '" class="' + (i === 0 ? 'pw-on' : '') + '">' + m.freq.toFixed(1) + ' cm⁻¹</button>'; }).join('') + '</div>' +
      '<canvas></canvas>' +
      '<div class="pw-ctl"><button type="button" class="pw-play">' + (playing ? 'Pause' : 'Play') + '</button>' +
      '<label>Amplitude <input class="pw-amp" type="range" min="0.05" max="1" step="0.05" value="0.3"></label>' +
      '<label>Speed <input class="pw-spd" type="range" min="0.2" max="2" step="0.1" value="0.7"></label>' +
      '<label><input class="pw-lab" type="checkbox"> atom labels</label>' +
      '<button type="button" class="pw-reset">Reset view</button></div>' +
      '<div class="pw-bl"><span><i class="pw-swatch" style="border-color:var(--pw-stay)"></i>bond in reactant and product</span>' +
      '<span><i class="pw-swatch pw-d" style="border-color:var(--pw-brk)"></i>breaks</span><span><i class="pw-swatch pw-d" style="border-color:var(--pw-frm)"></i>forms</span></div>' +
      '<table class="pw-bonds"><tr><th>bond</th><th>in the reaction</th><th>reactant</th><th>now</th><th>product</th></tr>' +
      s.changes.map(function (c, i) {
        return '<tr><td class="' + (c.change === 'breaks' ? 'pw-brk' : 'pw-frm') + '">' + esc(c.bond) + '</td><td>' + esc(c.change) + '</td><td>' + c.dR.toFixed(2) + '</td><td data-now="' + i + '"></td><td>' + c.dP.toFixed(2) + '</td></tr>';
      }).join('') + '</table>' +
      '<p class="pw-note">' + (s.modes.length > 1 ? 'This structure has ' + s.modes.length + ' imaginary modes; pick one above. ' : '') +
      'Distances in Å. Drag the picture to rotate it. The + and − directions of a mode are arbitrary. Bonds that change are those between the test set’s reactant and product.</p>';
    var setR = {}, setP = {}, bonds = [];
    s.bondsR.forEach(function (b) { setR[key(b)] = 1; }); s.bondsP.forEach(function (b) { setP[key(b)] = 1; });
    s.bondsR.forEach(function (b) { bonds.push({ a: b[0], b: b[1], kind: setP[key(b)] ? 'stay' : 'brk' }); });
    s.bondsP.forEach(function (b) { if (!setR[key(b)]) bonds.push({ a: b[0], b: b[1], kind: 'frm' }); });
    V = { s: s, bonds: bonds, mi: 0, rot: [1, 0, 0, 0, 1, 0, 0, 0, 1], cv: vq('canvas'), now: viewer.querySelectorAll('[data-now]') };
    Array.prototype.forEach.call(viewer.querySelectorAll('.pw-modes button'), function (b) {
      b.onclick = function () {
        Array.prototype.forEach.call(viewer.querySelectorAll('.pw-modes button'), function (z) { z.classList.toggle('pw-on', z === b); });
        V.mi = +b.getAttribute('data-i'); draw();
      };
    });
    var drag = null;
    V.cv.addEventListener('pointerdown', function (e) { drag = [e.clientX, e.clientY]; V.cv.setPointerCapture(e.pointerId); });
    V.cv.addEventListener('pointerup', function () { drag = null; });
    V.cv.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = (e.clientX - drag[0]) * 0.01, dy = (e.clientY - drag[1]) * 0.01; drag = [e.clientX, e.clientY];
      V.rot = mul(mul(rotY(dx), rotX(dy)), V.rot); if (!playing) draw();
    });
    vq('.pw-play').onclick = function () { playing = !playing; vq('.pw-play').textContent = playing ? 'Pause' : 'Play'; last = null; if (playing) loop(); else draw(); };
    vq('.pw-reset').onclick = function () { V.rot = [1, 0, 0, 0, 1, 0, 0, 0, 1]; draw(); };
    vq('.pw-amp').oninput = vq('.pw-lab').onchange = function () { if (!playing) draw(); };
    if (window.matchMedia('(max-width:900px)').matches) viewer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (playing) loop(); else draw();
  }
  function rotX(t) { var c = Math.cos(t), s = Math.sin(t); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(t) { var c = Math.cos(t), s = Math.sin(t); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(a, b) { var o = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) o.push(a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]); return o; }
  function apply(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function draw() {
    if (!V || !V.cv.isConnected) return;
    var s = V.s, cv = V.cv, mode = s.modes[V.mi].v, amp = +vq('.pw-amp').value, k = amp * Math.sin(phase);
    var col = { stay: css('--pw-stay'), brk: css('--pw-brk'), frm: css('--pw-frm') };
    var dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var c2 = cv.getContext('2d'); c2.setTransform(dpr, 0, 0, dpr, 0, 0); c2.clearRect(0, 0, w, h);
    var real = s.xyz.map(function (x, i) { return [x[0] + k * mode[i][0], x[1] + k * mode[i][1], x[2] + k * mode[i][2]]; });
    s.changes.forEach(function (c, i) {
      var a = real[c.atoms[0]], b = real[c.atoms[1]];
      if (V.now[i]) V.now[i].textContent = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]).toFixed(2);
    });
    var ext = 0; s.xyz.forEach(function (x) { ext = Math.max(ext, Math.hypot(x[0], x[1], x[2])); });
    var sc = Math.min(w, h) / (2 * (ext + 1.3));
    var scr = real.map(function (x) { var r = apply(V.rot, x); return [w / 2 + sc * r[0], h / 2 - sc * r[1], r[2]]; });
    var items = [];
    V.bonds.forEach(function (b) { items.push({ z: (scr[b.a][2] + scr[b.b][2]) / 2 - 0.01, b: b }); });
    scr.forEach(function (p, i) { items.push({ z: p[2], i: i }); });
    items.sort(function (x, y) { return x.z - y.z; });
    var showLab = vq('.pw-lab').checked;
    items.forEach(function (it) {
      if (it.b) {
        var a = scr[it.b.a], b = scr[it.b.b];
        c2.beginPath(); c2.moveTo(a[0], a[1]); c2.lineTo(b[0], b[1]);
        c2.lineWidth = it.b.kind === 'stay' ? 0.16 * sc : 0.11 * sc; c2.strokeStyle = col[it.b.kind]; c2.lineCap = 'round';
        c2.setLineDash(it.b.kind === 'stay' ? [] : [0.14 * sc, 0.2 * sc]); c2.stroke(); c2.setLineDash([]);
      } else {
        var p = scr[it.i], at = ATOM[s.el[it.i]] || { r: 0.3, c: '#b0b' }, r = at.r * sc;
        var gr = c2.createRadialGradient(p[0] - r * 0.35, p[1] - r * 0.35, r * 0.1, p[0], p[1], r);
        gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, at.c); gr.addColorStop(1, at.c);
        c2.beginPath(); c2.arc(p[0], p[1], r, 0, 2 * Math.PI); c2.fillStyle = gr; c2.fill(); c2.lineWidth = 1; c2.strokeStyle = '#222'; c2.stroke();
        if (showLab) {
          c2.font = '600 ' + Math.max(10, 0.26 * sc) + 'px system-ui,sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle';
          c2.fillStyle = s.el[it.i] === 'H' ? '#111' : '#fff'; c2.fillText(s.el[it.i] + it.i, p[0], p[1]);
        }
      }
    });
  }
  function loop() {
    if (raf) cancelAnimationFrame(raf);
    var tick = function (t) {
      if (!playing) { raf = null; return; }
      var spd = vq('.pw-spd');
      if (last !== null) phase += (t - last) / 1000 * 2 * Math.PI * +(spd ? spd.value : 0.7);
      last = t; draw(); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  window.addEventListener('resize', function () { if (!playing) draw(); });
})();

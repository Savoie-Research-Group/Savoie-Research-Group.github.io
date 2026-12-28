/* Radial reaction network on a canvas, lit from the centre outward by a "wave" that follows scroll.
   Data: window.NET_HBL / window.NET_SA, written by tools/build_data.py (ring and angle per species
   and reaction come from the original network pages; only the ring radii are chosen here). */
(function () {
  "use strict";
  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (t) => t * t * (3 - 2 * t);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* rings 0..3 keep their number, ring 4 (few species) lights with ring 3, the outer ring comes after */
  function eff(ring, outer) {
    if (ring <= 3) return ring;
    if (ring <= 4) return 3 + (ring - 3) * 0.4;
    return 3.4 + (ring - 4) * (1 / Math.max(1, outer - 4));
  }

  function glowSprite(color) {
    const c = document.createElement("canvas"); c.width = c.height = 96;
    const g = c.getContext("2d"), gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, color); gr.addColorStop(0.25, color + "88"); gr.addColorStop(1, color + "00");
    g.fillStyle = gr; g.fillRect(0, 0, 96, 96);
    return c;
  }

  function Net(cfg) {
    const D = cfg.data, cv = cfg.canvas, ctx = cv.getContext("2d"), C = cfg.colors, OUT = D.outer;
    const S = new Map(), RX = new Map();
    const nodes = [], edges = [];
    let W = 0, H = 0, cx = 0, cy = 0, sc = 1, dpr = 1, wide = true;
    let wave = cfg.waves[0], target = wave, stage = 0, visible = false, raf = 0;
    let sel = null, hover = null, route = null, featured = null;
    const glow = glowSprite(C.accent), glow2 = glowSprite(C.route);

    const Rn = (ring) => { const a = cfg.rn, i = Math.floor(ring), f = ring - i; return i >= a.length - 1 ? a[a.length - 1] : a[i] + (a[i + 1] - a[i]) * f; };
    const polar = (ring, ang) => { const r = Rn(ring); return [r * Math.cos(ang), r * Math.sin(ang)]; };

    for (const s of D.species) {
      const n = { sp: s, ring: s.ring, a: s.a, e: eff(s.ring, OUT), outer: s.ring === OUT, copy: false, lit: 0, halo: 0 };
      [n.x, n.y] = polar(n.ring, n.a); S.set(s.id, n); nodes.push(n);
      if (s.oa != null) {
        const c = { sp: s, ring: OUT, a: s.oa, e: eff(OUT, OUT), outer: true, copy: true, lit: 0, halo: 0 };
        [c.x, c.y] = polar(OUT, s.oa); n.twin = c; nodes.push(c);
      }
      n.fin = []; n.fout = [];
    }
    /* Every link is interpolated in ring coordinates (radius and angle), never as a straight chord, so a long
       link bends around the centre like the short ones. */
    const wrap = (d) => { while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
    function curve(r1, a1, r2, a2) {
      const pts = [], N = 22;
      if (r1 < 1e-6) a1 = a2; if (r2 < 1e-6) a2 = a1;
      const da = wrap(a2 - a1);
      for (let i = 0; i <= N; i++) { const t = i / N, u = smooth(t), r = r1 + (r2 - r1) * t, a = a1 + da * u; pts.push(r * Math.cos(a), r * Math.sin(a)); }
      return pts;
    }
    /* one smooth curve through three points given as [radius, angle], sampled from t0 to t1 (the middle point is at 0.5) */
    function curve3(p0, p1, p2, t0, t1) {
      const a0 = p0[1], a1 = a0 + wrap(p1[1] - a0), a2 = a1 + wrap(p2[1] - a1), pts = [], N = 22;
      const q = (v0, v1, v2, t) => v0 * (2 * (t - 0.5) * (t - 1)) + v1 * (-4 * t * (t - 1)) + v2 * (2 * t * (t - 0.5));
      for (let i = 0; i <= N; i++) { const t = t0 + (t1 - t0) * i / N, r = Math.max(0, q(p0[0], p1[0], p2[0], t)), a = q(a0, a1, a2, t); pts.push(r * Math.cos(a), r * Math.sin(a)); }
      return pts;
    }
    for (const r of D.reactions) {
      const q = { rx: r, e: eff(r.ring, OUT), lit: 0, halo: 0, edges: [] };
      q.rr = Rn(r.ring); [q.x, q.y] = polar(r.ring, r.a); RX.set(r.id, q);
      /* A reactant and a product on the same side of the reaction point (same ring, or both inside or both
         outside it) would make the line turn back at the point. Those are drawn as one curve from reactant to
         product that passes through the point. */
      const A = S.get(r.re[0]), side = (n) => Math.sign(Rn(n.ring) - q.rr);
      const outNode = (id) => { const n = S.get(id); return n && n.twin && n.sp.role === "partner" ? n.twin : n; };
      const prN = r.pr.map(outNode).filter(Boolean);
      const sameSide = (n) => A && side(A) !== 0 && side(n) === side(A);
      const allSame = r.re.length === 1 && prN.length > 0 && prN.every(sameSide);
      const P = (n) => [Rn(n.ring), n.a], PD = [q.rr, r.a];
      const add = (id, kind) => {
        let n = S.get(id); if (!n) return;
        if (kind === "out") n = outNode(id);
        const rn = Rn(n.ring); let pts;
        if (kind === "in" && allSame) pts = curve3(P(A), PD, P(prN[0]), 0, 0.5);
        else if (kind === "out" && allSame) pts = curve3(P(A), PD, P(n), 0.5, 1);
        else if (kind === "out" && sameSide(n)) { const rm = q.rr + (q.rr - Rn(A.ring)) * 0.45; pts = curve3(PD, [Math.max(0, rm), r.a + wrap(n.a - r.a) / 2], P(n), 0, 1); }
        else pts = kind === "out" ? curve(q.rr, r.a, rn, n.a) : curve(rn, n.a, q.rr, r.a);
        const e = { q, n, kind, pts };
        q.edges.push(e); edges.push(e);
        if (kind === "out") S.get(id).fin.push(r.id); else if (kind === "in") S.get(id).fout.push(r.id);
      };
      r.re.forEach((id) => add(id, "in")); r.he.forEach((id) => add(id, "help")); r.pr.forEach((id) => add(id, "out"));
    }

    /* lowest highest-barrier route from the start species (and co-reactants) to every species */
    const cost = new Map(), pred = new Map();
    for (const s of D.species) if (s.role === "start" || s.role === "partner") cost.set(s.id, 0);
    for (let it = 0, ch = true; ch && it < 60; it++) {
      ch = false;
      for (const r of D.reactions) {
        let c = r.ga, ok = true;
        for (const id of r.re.concat(r.he)) { if (!cost.has(id)) { ok = false; break; } c = Math.max(c, cost.get(id)); }
        if (!ok) continue;
        for (const p of r.pr) if (!cost.has(p) || c < cost.get(p) - 1e-9) { cost.set(p, c); pred.set(p, r.id); ch = true; }
      }
    }
    function routeTo(id) {
      const s = S.get(id).sp;
      if (s.route) return { steps: s.route.steps.slice(), max: s.route.max };
      if (!pred.has(id)) return null;
      const steps = [], seen = new Set();
      (function go(x) { const rid = pred.get(x); if (!rid || seen.has(rid)) return; seen.add(rid); const r = RX.get(rid).rx; r.re.concat(r.he).forEach(go); steps.push(rid); })(id);
      return { steps, max: cost.get(id) };
    }
    function routeSets(rt, endId) {
      const rset = new Set(rt.steps), sset = new Set([endId]);
      for (const rid of rt.steps) RX.get(rid).rx.re.forEach((x) => sset.add(x));
      return { rset, sset };
    }
    /* every route to the target that the tables list (best first), else the single lowest one */
    let targetRoutes = [];
    if (cfg.feature) {
      const t = D.species.find((s) => s.role === "target");
      if (t) {
        targetRoutes = (D.routes || []).map((rt) => Object.assign({ steps: rt.steps.slice(), max: rt.max, start: rt.start, end: t.id }, routeSets(rt, t.id))).sort((a, b) => a.max - b.max || a.steps.length - b.steps.length);
        if (!targetRoutes.length) { const rt = routeTo(t.id); if (rt) targetRoutes = [Object.assign(rt, { end: t.id }, routeSets(rt, t.id))]; }
        featured = { end: t.id };
      }
    }
    function featuredNow() {       // union of the routes that pass the barrier filter
      const rs = targetRoutes.filter((rt) => rt.max <= cut + 1e-9); if (!rs.length) return null;
      const rset = new Set(), sset = new Set();
      rs.forEach((rt) => { rt.rset.forEach((x) => rset.add(x)); rt.sset.forEach((x) => sset.add(x)); });
      return { rset, sset, best: rs[0], n: rs.length };
    }

    /* barrier filter: a reaction is shown when its barrier is at or below the cutoff and all its reactants can
       be reached from the start through such reactions */
    let cut = Infinity, nShown = D.reactions.length;
    function applyCut() {
      nShown = 0;
      for (const n of nodes) n.off = cut < Infinity && !(cost.has(n.sp.id) && cost.get(n.sp.id) <= cut + 1e-9);
      for (const q of RX.values()) {
        q.off = cut < Infinity && !(q.rx.ga <= cut + 1e-9 && q.rx.re.concat(q.rx.he).every((id) => cost.has(id) && cost.get(id) <= cut + 1e-9));
        if (!q.off) nShown++;
      }
    }

    const label = (s) => s.n || s.s;
    const rxText = (r) => r.re.concat(r.he).map((i) => label(S.get(i).sp)).join(" + ") + " → " + r.pr.map((i) => label(S.get(i).sp)).join(" + ");

    /* ---------- skeletal drawing for the details panel ---------- */
    function molSvg(s) {
      const A = s.at, B = s.bo; if (!A.length) return "";
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const a of A) { x0 = Math.min(x0, a[1]); x1 = Math.max(x1, a[1]); y0 = Math.min(y0, a[2]); y1 = Math.max(y1, a[2]); }
      const Wd = 250, Hd = 130, k = Math.min((Wd - 60) / Math.max(x1 - x0, 0.01), (Hd - 44) / Math.max(y1 - y0, 0.01), 26);
      const X = (a) => Wd / 2 + (a[1] - (x0 + x1) / 2) * k, Y = (a) => Hd / 2 - (a[2] - (y0 + y1) / 2) * k;
      const deg = A.map(() => 0); B.forEach((b) => { deg[b[0]]++; deg[b[1]]++; });
      let o = "";
      for (const b of B) {
        const ax = X(A[b[0]]), ay = Y(A[b[0]]), bx = X(A[b[1]]), by = Y(A[b[1]]), L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L;
        const offs = b[2] === 2 ? [-2.2, 2.2] : b[2] === 3 ? [-3.4, 0, 3.4] : [0];
        for (const f of offs) o += `<line x1="${(ax + nx * f).toFixed(1)}" y1="${(ay + ny * f).toFixed(1)}" x2="${(bx + nx * f).toFixed(1)}" y2="${(by + ny * f).toFixed(1)}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`;
      }
      A.forEach((a, i) => {
        if (a[0] === "C" && !a[4] && !a[5] && deg[i] > 0) return;
        const h = a[3] ? "H" + (a[3] > 1 ? `<tspan dy="3" font-size="9">${a[3]}</tspan><tspan dy="-3"></tspan>` : "") : "";
        const q = a[4] ? (a[4] > 0 ? "+" : "−") : "", rad = a[5] ? "•" : "";
        o += `<circle cx="${X(a).toFixed(1)}" cy="${Y(a).toFixed(1)}" r="9" fill="#0d0f15"/><text x="${X(a).toFixed(1)}" y="${(Y(a) + 4.5).toFixed(1)}" text-anchor="middle" font-family="IBM Plex Sans,Arial,sans-serif" font-size="13" font-weight="500" fill="${a[0] === "O" ? "#ff8f7a" : a[0] === "S" ? "#ffd866" : "currentColor"}">${a[0]}${h}${rad}${q}</text>`;
      });
      return `<svg viewBox="0 0 ${Wd} ${Hd}" aria-hidden="true">${o}</svg>`;
    }

    function showInfo() {
      const el = cfg.infoEl;
      if (!sel) { el.hidden = true; el.innerHTML = ""; return; }
      const s = sel.sp, n = S.get(s.id), rt = route;
      const roleTxt = { start: "start species", partner: "co-reactant", target: "target" }[s.role] || (sel.outer ? cfg.outerName : cfg.innerName);
      let h = `<button class="x" aria-label="Close">×</button><h4>${esc(label(s))}</h4>` + (s.n ? `<p class="smi">${esc(s.s)}</p>` : "") + molSvg(s) +
        `<dl><dt>Kind</dt><dd>${roleTxt}</dd><dt>Formula</dt><dd>${esc(s.f)}</dd><dt>Formed by</dt><dd>${n.fin.length} reaction${n.fin.length === 1 ? "" : "s"}</dd><dt>Consumed by</dt><dd>${n.fout.length}</dd></dl>`;
      const all = s.role === "target" ? targetRoutes.filter((x) => x.max <= cut + 1e-9) : [];
      if (all.length > 1) {
        h += `<p class="sub">${all.length} routes lead here · pick one</p><ol class="routes">`;
        all.forEach((x, i) => { h += `<li data-i="${i}" class="${x === rt ? "on" : ""}"><b>${x.max.toFixed(1)}</b>from ${esc(x.start)} · ${x.steps.length} step${x.steps.length === 1 ? "" : "s"}</li>`; });
        h += `</ol>`;
      }
      const forming = n.fin.map((rid) => RX.get(rid)).filter((x) => !x.off).sort((x, y) => x.rx.ga - y.rx.ga);
      if (forming.length && s.role !== "partner") {
        h += `<p class="sub">Formed by ${forming.length} reaction${forming.length === 1 ? "" : "s"}</p><ol class="forming">`;
        for (const x of forming) h += `<li><b>${x.rx.ga.toFixed(1)}</b>${esc(rxText(x.rx))}</li>`;
        h += `</ol>`;
      }
      if (s.role === "start" || s.role === "partner") h += `<p class="sub">Where the search begins</p>`;
      else if (rt && rt.steps.length) {
        h += `<p class="sub">${all.length > 1 ? "Selected route" : "Lowest route from " + esc(cfg.startName)} · highest barrier ${rt.max.toFixed(1)}</p><ol>`;
        for (const rid of rt.steps) { const r = RX.get(rid).rx; h += `<li><b>${r.ga.toFixed(1)}</b>${esc(rxText(r))}</li>`; }
        h += `</ol><p class="smi" style="margin-top:8px">barriers in kcal/mol</p>`;
      } else h += `<p class="sub">No route from ${esc(cfg.startName)} through confirmed reactions</p>`;
      el.innerHTML = h; el.hidden = false;
      el.querySelector(".x").onclick = () => select(null);
      el.querySelectorAll(".routes li").forEach((li) => { li.onclick = () => { route = all[+li.dataset.i]; showInfo(); }; });
    }
    function select(n) {
      sel = n && n.copy ? S.get(n.sp.id) : n; route = null;
      if (sel && sel.sp.role === "target" && targetRoutes.length) route = targetRoutes.find((x) => x.max <= cut + 1e-9) || targetRoutes[0];
      else if (sel) { const rt = routeTo(sel.sp.id); route = rt ? Object.assign(rt, routeSets(rt, sel.sp.id)) : { steps: [], rset: new Set(), sset: new Set([sel.sp.id]) }; }
      showInfo();
    }

    /* ---------- layout ---------- */
    function resize() {
      const r = cv.getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      wide = W > 860;
      cx = wide ? W * 0.635 : W * 0.5; cy = wide ? H * 0.485 : H * 0.27;
      sc = wide ? Math.min(H * 0.4, W * 0.335) : Math.min(W * 0.47, H * 0.22);
    }

    /* ---------- drawing ---------- */
    function strokePts(pts) { ctx.beginPath(); ctx.moveTo(cx + pts[0] * sc, cy + pts[1] * sc); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(cx + pts[i] * sc, cy + pts[i + 1] * sc); ctx.stroke(); }
    function nodeColor(n) { const s = n.sp; return s.role === "start" ? C.start : s.role === "target" ? C.target : s.role === "partner" ? C.partner : n.outer ? C.frag : C.node; }
    function nodeR(n) { const s = n.sp, k = clamp(sc / 330, 0.62, 1.25); return (s.role === "start" || s.role === "target" ? 6.5 : s.role === "partner" ? (n.copy ? 2.6 : 4.6) : n.outer ? 2.1 : 3.1) * k; }

    function draw(t) {
      const maxW = cfg.waves[cfg.waves.length - 1], full = smooth(clamp((wave - (maxW - 1)) / 0.9));
      const pulse = 0.82 + 0.18 * Math.sin(t / 420);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const litOf = (e) => smooth(clamp((wave - e + 0.6) / 0.75));
      const haloOf = (e) => Math.exp(-((wave - e) * (wave - e)) / 0.2) * (1 - full) * pulse;
      for (const n of nodes) { n.lit = n.sp.role === "start" ? 1 : n.sp.role === "partner" && !n.copy ? Math.max(0.75, litOf(n.e)) : litOf(n.e); n.halo = haloOf(n.e); }
      for (const q of RX.values()) { q.lit = litOf(q.e); q.halo = haloOf(q.e); }
      const feat = !sel && featured && full > 0.5 ? featuredNow() : null;
      const act = sel ? route : feat, dim = act ? (sel ? 0.22 : 0.5) : 1;

      // guide rings
      ctx.lineWidth = 1;
      for (let k = 1; k <= OUT; k++) { if (k === 4 && cfg.rn[4] - cfg.rn[3] < 0.1) continue; const e = eff(k, OUT), a = 0.035 + 0.05 * litOf(e) + 0.16 * haloOf(e); ctx.strokeStyle = C.guide; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(cx, cy, Rn(k) * sc, 0, TAU); ctx.stroke(); }

      // dust: everything not yet reached, as faint points
      ctx.fillStyle = C.frag;
      for (const n of nodes) if (n.lit < 0.98) { ctx.globalAlpha = 0.13 * (1 - n.lit); ctx.beginPath(); ctx.arc(cx + n.x * sc, cy + n.y * sc, 1.2, 0, TAU); ctx.fill(); }

      // edges
      ctx.lineCap = "round";
      for (const e of edges) {
        const l = Math.min(e.q.lit, e.n.lit); if (l < 0.02 || e.q.off) continue;
        const far = e.n.outer, base = (far ? 0.085 : e.kind === "help" ? 0.1 : 0.2) * (1 + 0.6 * full);
        ctx.globalAlpha = base * l * dim; ctx.strokeStyle = far ? C.edgeFar : C.edge; ctx.lineWidth = far ? 0.7 : 0.95; strokePts(e.pts);
        const h = Math.min(e.q.halo, far ? e.n.halo : 1) * l;
        if (h > 0.05 && !sel) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.34 * h; ctx.strokeStyle = C.accent; ctx.lineWidth = 2.4; strokePts(e.pts); ctx.globalAlpha = 0.5 * h; ctx.lineWidth = 0.9; strokePts(e.pts); ctx.globalCompositeOperation = "source-over"; }
      }
      // reaction points
      ctx.fillStyle = C.edge;
      for (const q of RX.values()) if (q.lit > 0.05 && !q.off) { ctx.globalAlpha = 0.34 * q.lit * dim; ctx.beginPath(); ctx.arc(cx + q.x * sc, cy + q.y * sc, 1.05, 0, TAU); ctx.fill(); }

      // route (selected, or the featured one at the end)
      if (act && act.rset) {
        const a = sel ? 1 : smooth(clamp((full - 0.5) * 2));
        ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.shadowColor = C.route; ctx.shadowBlur = 14; ctx.strokeStyle = C.route;
        const best = act.best ? act.best.rset : act.rset;
        for (const rid of act.rset) for (const e of RX.get(rid).edges) {
          const on = e.kind !== "out" || act.sset.has(e.n.sp.id), top = best.has(rid);
          ctx.globalAlpha = (on ? (top ? 0.95 : 0.55) : 0.22) * a; ctx.lineWidth = on ? (top ? 2.4 : 1.4) : 1; strokePts(e.pts);
        }
        ctx.restore();
      }
      if (sel) { // direct neighbours of the selected species
        ctx.save(); ctx.strokeStyle = C.accent; ctx.lineWidth = 1.3; ctx.globalAlpha = 0.8;
        for (const rid of sel.fout.concat(sel.fin)) if (!route.rset.has(rid) && !RX.get(rid).off) for (const e of RX.get(rid).edges) strokePts(e.pts);
        ctx.restore();
      }

      // species
      for (const n of nodes) {
        if (n.lit < 0.02) continue;
        if (n.off && n !== sel) { ctx.globalAlpha = 0.16 * n.lit; ctx.fillStyle = C.frag; ctx.beginPath(); ctx.arc(cx + n.x * sc, cy + n.y * sc, nodeR(n) * 0.7, 0, TAU); ctx.fill(); continue; }
        const x = cx + n.x * sc, y = cy + n.y * sc, r = nodeR(n), inAct = act && act.sset && act.sset.has(n.sp.id) && !n.copy;
        const special = n.sp.role === "start" || n.sp.role === "target" || (n.sp.role === "partner" && !n.copy);
        let h = n.halo * n.lit; if (special && !sel) h = Math.max(h, 0.5 * pulse * (n.sp.role === "target" ? full : 1 - 0.5 * full));
        if (inAct) h = 1;
        if (h > 0.04 && (!sel || inAct)) { const g = (n.outer ? 9 : 17) * (special ? 1.7 : 1) * clamp(sc / 330, 0.7, 1.2); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = Math.min(1, 0.85 * h); ctx.drawImage(inAct ? glow2 : glow, x - g, y - g, g * 2, g * 2); ctx.globalCompositeOperation = "source-over"; }
        ctx.globalAlpha = n.lit * (inAct || n === sel ? 1 : (n.outer ? 0.75 : 0.95) * (sel ? 0.4 : special ? 1 : dim * 0.5 + 0.5));
        ctx.fillStyle = inAct ? C.route : nodeColor(n); ctx.beginPath(); ctx.arc(x, y, r * (inAct ? 1.25 : 1), 0, TAU); ctx.fill();
        if (!n.sp.reached && !special && !n.outer && n.lit > 0.5) { ctx.globalAlpha = 0.5 * n.lit; ctx.strokeStyle = C.bg; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, TAU); ctx.stroke(); }
      }
      if (sel) { const x = cx + sel.x * sc, y = cy + sel.y * sc; ctx.globalAlpha = 1; ctx.strokeStyle = C.route; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, nodeR(sel) + 6, 0, TAU); ctx.stroke(); }
      if (hover && hover !== sel) { const x = cx + hover.x * sc, y = cy + hover.y * sc; ctx.globalAlpha = 0.9; ctx.strokeStyle = C.accent; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, nodeR(hover) + 5, 0, TAU); ctx.stroke(); }

      // labels
      ctx.textBaseline = "middle";
      for (const n of nodes) {
        const s = n.sp, special = s.role === "start" || s.role === "target" || (s.role === "partner" && !n.copy);
        const inAct = act && act.sset && act.sset.has(s.id) && !n.copy;
        let a = 0;
        if (special) a = s.role === "target" ? Math.max(n.lit * 0.9, 0) : 1;
        else if (inAct || n === sel) a = 1;
        else if (cfg.labelNamed && s.n && !n.outer && !sel && !n.off) a = 0.55 * n.lit * (wide ? 1 : 0);
        if (a < 0.05 || (n.copy)) continue;
        if (n.off && !special && n !== sel) continue;
        const txt = s.role === "start" && cfg.startLabel ? (cfg.startLabel[s.id] || label(s)) : label(s);
        if (!special && !s.n && txt.length > 22 && n !== sel) continue;
        const x = cx + n.x * sc, y = cy + n.y * sc, big = special || inAct || n === sel;
        ctx.font = (big ? "500 13px " : "400 11px ") + '"IBM Plex Mono", ui-monospace, monospace';
        const right = Math.cos(n.a) >= -0.2 || Rn(n.ring) < 0.02; ctx.textAlign = right ? "left" : "right";
        const ox = (nodeR(n) + 7) * (right ? 1 : -1);
        ctx.globalAlpha = a * 0.85; ctx.lineWidth = 3.5; ctx.strokeStyle = C.bg; ctx.lineJoin = "round"; ctx.strokeText(txt, x + ox, y);
        ctx.globalAlpha = a; ctx.fillStyle = inAct ? C.route : special ? nodeColor(n) : C.label; ctx.fillText(txt, x + ox, y);
      }
      ctx.globalAlpha = 1;
    }

    function frame(t) {
      raf = 0; if (!visible) return;
      const d = target - wave; wave = Math.abs(d) < 0.002 ? target : wave + d * 0.085;
      draw(t); raf = requestAnimationFrame(frame);
    }

    /* ---------- interaction ---------- */
    function pick(ev) {
      const r = cv.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top; let best = null, bd = 1e9;
      for (const n of nodes) { if (n.lit < 0.35 || (n.off && n.sp.role === "species")) continue; const dx = cx + n.x * sc - mx, dy = cy + n.y * sc - my, reach = n.outer ? 22 : 15, d = dx * dx + dy * dy; if (d < reach * reach && d < bd) { bd = d; best = n; } }
      return best;
    }
    cv.addEventListener("pointermove", (ev) => {
      hover = pick(ev); cv.style.cursor = hover ? "pointer" : "default";
      const tip = cfg.tipEl; if (!hover) { tip.hidden = true; return; }
      const r = cv.getBoundingClientRect(); tip.textContent = label(hover.sp) + (hover.sp.n ? "  ·  " + hover.sp.s : ""); tip.hidden = false;
      tip.style.left = Math.min(ev.clientX - r.left, W - 200) + "px"; tip.style.top = ev.clientY - r.top + "px";
    });
    cv.addEventListener("pointerleave", () => { hover = null; cfg.tipEl.hidden = true; });
    let down = null;
    cv.addEventListener("pointerdown", (ev) => { down = [ev.clientX, ev.clientY]; });
    cv.addEventListener("pointerup", (ev) => {
      if (!down || Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) > 8) { down = null; return; } down = null;
      const n = pick(ev); select(n && sel && n.sp.id === sel.sp.id ? null : n);
    });

    cfg.chips.forEach((txt, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = txt; b.onclick = () => cfg.onJump(i); cfg.chipsEl.appendChild(b); });
    const chipEls = [...cfg.chipsEl.children], caps = cfg.caps, n = cfg.waves.length;
    const lens = document.createElement("i"); lens.className = "lens"; cfg.chipsEl.insertBefore(lens, cfg.chipsEl.firstChild);
    let lensAt = -1;
    const moveLens = (i) => { const b = chipEls[i]; if (!b || !b.offsetWidth) return; lensAt = i; lens.style.width = b.offsetWidth + "px"; lens.style.transform = `translateX(${b.offsetLeft}px)`; lens.style.opacity = 1; };

    if (cfg.filterEl) {
      const gas = D.reactions.map((r) => r.ga), lo = Math.floor(Math.min(...gas) / 5) * 5, hi = Math.ceil(Math.max(...gas) / 5) * 5;
      cfg.filterEl.innerHTML = `<label><span>Barrier filter</span><output></output></label><input type="range" min="${lo}" max="${hi}" step="1" value="${hi}" aria-label="Show reactions with a barrier at or below this value, in kcal/mol"><small></small>`;
      const inp = cfg.filterEl.querySelector("input"), out = cfg.filterEl.querySelector("output"), cnt = cfg.filterEl.querySelector("small");
      const set = () => { const v = +inp.value; cut = v >= hi ? Infinity : v; applyCut(); out.textContent = cut === Infinity ? "all" : "≤ " + v + " kcal/mol"; cnt.textContent = nShown + " of " + D.reactions.length + " reactions reachable"; if (sel) select(sel.off && sel.sp.role === "species" ? null : sel); };
      inp.addEventListener("input", set); set();
      this.setCut = (v) => { inp.value = v; set(); };
    }
    applyCut();
    this.debugClick = (id) => {
      const n0 = S.get(id); if (!n0) return null; const n = n0.twin && n0.sp.role !== "partner" ? n0.twin : n0;
      const r = cv.getBoundingClientRect(), x = r.left + cx + n.x * sc, y = r.top + cy + n.y * sc, top = document.elementFromPoint(x, y);
      const pk = pick({ clientX: x, clientY: y }); select(pk); this._dbg = "pick=" + (pk ? pk.sp.id : "null");
      draw(0);
      return `${id} at ${x.toFixed(0)},${y.toFixed(0)} lit ${n.lit.toFixed(2)} top=${top ? top.tagName + "." + top.className : "none"} sel=${sel ? sel.sp.id : "none"} ${this._dbg}`;
    };
    this.pick = (id) => { if (S.has(id)) { select(S.get(id)); draw(0); } };
    this.resize = () => { resize(); if (lensAt >= 0) moveLens(lensAt); };
    this.setVisible = (v) => { if (v === visible) return; visible = v; if (v) { resize(); if (!raf) raf = requestAnimationFrame(frame); } };
    this.setProgress = (p, instant) => {
      const sf = clamp(p, 0, 0.9999) * n, i = Math.floor(sf), f = sf - i;
      target = i === 0 ? cfg.waves[0] : cfg.waves[i - 1] + (cfg.waves[i] - cfg.waves[i - 1]) * smooth(clamp(f / 0.42));
      if (instant) { wave = target; resize(); draw(0); }
      if (i !== stage) { stage = i; if (sel) select(null); }
      chipEls.forEach((b, k) => b.classList.toggle("on", k === i));
      if (lensAt !== i || instant) moveLens(i);
      caps.forEach((c, k) => {
        let op = 0, ty = 0;
        if (k === i) { const fin = k === 0 ? 1 : smooth(clamp((f - 0.05) / 0.17)), fout = k === n - 1 ? 1 : smooth(clamp((1 - f) / 0.1)); op = fin * fout; ty = (1 - fin) * 40 - (1 - fout) * 40; }
        c.style.opacity = op.toFixed(3); c.style.setProperty("--ty", ty.toFixed(1) + "px"); c.style.visibility = op < 0.01 ? "hidden" : "visible";
      });
    };
    resize();
  }
  window.RxnNet = Net;
})();

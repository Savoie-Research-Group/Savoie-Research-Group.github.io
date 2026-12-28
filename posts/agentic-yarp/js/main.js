/* Scroll engine: theme cross-fade, in/out motion of [data-fx] blocks, pinned "scrub" sections
   (words, swap, arch, net), counters, hero.  No libraries.
   Debug: index.html?at=<section id>:<progress 0..1>  or  ?shot=<pixels>  jumps there without animation
   (used for headless screenshots, where the page cannot be scrolled). */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (t) => t * t * (3 - 2 * t);
  const qs = new URLSearchParams(location.search), SHOT = qs.has("shot") || qs.has("at");
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (SHOT) document.documentElement.classList.add("shot");
  const scroller = SHOT ? document.body : document.scrollingElement || document.documentElement;
  const scrollY = () => scroller.scrollTop;
  const scrollTo = (y, soft) => { if (soft && !REDUCED && !SHOT) window.scrollTo({ top: y, behavior: "smooth" }); else scroller.scrollTop = y; };
  let VH = innerHeight;

  /* ---------- themes ---------- */
  const THEMES = {
    ink: ["#0c0e13", "#f1ebdd", "#ffb454"], paper: ["#f2ecdf", "#17181c", "#c2452d"], clay: ["#bf4329", "#fdf3e4", "#ffd9a0"],
    deep: ["#0f273c", "#e6eef5", "#6fd3ff"], sage: ["#d9e2cc", "#1b281e", "#2c6a44"], night: ["#06080c", "#e9f1f4", "#5ef2d6"],
    plum: ["#0d0914", "#f3ecf7", "#ffc857"], mustard: ["#e6dccb", "#1f1b15", "#8a4a2b"], forest: ["#0a1411", "#e3efe6", "#7fe0a3"],
  };
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  let theme = "";
  function setTheme(name) {
    if (name === theme || !THEMES[name]) return; theme = name;
    const [bg, fg, acc] = THEMES[name], st = document.body.style;
    st.setProperty("--bg", bg); st.setProperty("--fg", fg); st.setProperty("--acc", acc);
    st.setProperty("--mute", rgba(fg, 0.64)); st.setProperty("--line", rgba(fg, 0.2)); st.setProperty("--card", rgba(fg, 0.055));
  }

  /* ---------- hero ---------- */
  const ringsG = $("#heroRingsG");
  (function buildRings() {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let o = ""; const NS = "";
    [70, 150, 235, 325, 420].forEach((r, k) => {
      o += `<circle class="r" r="${r}"/>`;
      const n = [0, 9, 22, 34, 48][k] || 0;
      for (let i = 0; i < n; i++) { const a = rnd() * 6.283, hi = rnd() < 0.1; o += `<circle class="${hi ? "h" : "d"}" cx="${(r * Math.cos(a)).toFixed(1)}" cy="${(r * Math.sin(a)).toFixed(1)}" r="${hi ? 3.2 : 1.6 + rnd() * 1.2}" opacity="${hi ? 0.9 : (0.25 + rnd() * 0.4).toFixed(2)}"/>`; }
    });
    ringsG.innerHTML = o;
  })();
  const ASK = ["what are the degradation pathways of chemical A?", "explore how HBL rearranges, up to depth 3", "find routes from DMSO to sulfurous acid; MS shows CH3S(O)OH", "run the KHP benchmark and refine at DFT on the grid"];
  (function typer() {
    const el = $("#askText"); if (REDUCED || SHOT) { el.textContent = ASK[0]; return; }
    let k = 0, i = 0, dir = 1;
    (function tick() {
      const s = ASK[k]; i += dir; el.textContent = s.slice(0, i);
      let wait = dir > 0 ? 38 + Math.random() * 40 : 14;
      if (dir > 0 && i >= s.length) { dir = -1; wait = 2200; } else if (dir < 0 && i <= 0) { dir = 1; k = (k + 1) % ASK.length; wait = 350; }
      setTimeout(tick, wait);
    })();
  })();

  /* ---------- split words ---------- */
  $$("[data-words]").forEach((p) => { p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" "); });


  /* ---------- top bar: progress line and the list of sections ---------- */
  const navSecs = $$("[data-nav]"), tnList = $("#tnList"), topnav = $("#topnav");
  let awakeT = 0;
  navSecs.forEach((sec, i) => {
    const li = document.createElement("li"), a = document.createElement("a");
    a.href = "#" + sec.id; a.innerHTML = `<b>${String(i + 1).padStart(2, "0")}</b><span>${sec.dataset.nav}</span>`;
    a.onclick = (e) => { e.preventDefault(); scrollTo(docTop(sec) + (sec.classList.contains("scrub") ? 2 : 0), true); topnav.classList.add("awake"); clearTimeout(awakeT); awakeT = setTimeout(() => topnav.classList.remove("awake"), 2600); };
    li.appendChild(a); tnList.appendChild(li);
  });
  tnList.style.setProperty("--n", navSecs.length);
  const tnItems = [...tnList.children];

  /* ---------- KHP: this run against the reference (dft/results/pathways.txt of the KHP test, kcal/mol) ---------- */
  const KHP = [["OC1CCOO1", 34.89, 36.71], ["O.O=CCC=O", 47.02, 48.02], ["C=CC=O.OO", 52.38, 52.6], ["C=C.O=COO", 54.9, 55.99], ["O=CCC(O)O", 59.98, null],
    ["O=C1CCOO1.[H][H]", 61.85, 64.07], ["O=CCOCO", 63.38, 65.42], ["OC=CCOO", 65.98, 72.95], ["C=COCOO", 66.43, 77.16], ["C=COO.C=O", 66.78, 70.37],
    ["C=C=O.COO", 70.13, 77.47], ["OOC1CCO1", 70.16, null], ["O=C=CCOO.[H][H]", 78.23, 77.82], ["CC(=O)COO", 78.45, 110.05], ["OOCC1CO1", 79.78, null],
    ["CCOO.[C-]#[O+]", 81.83, 83.3], ["CC(C=O)OO", 83.41, 85.2], ["OOOC1CC1", 87.87, null], ["O=CC=COO.[H][H]", 93.51, 97.98], ["OOC1CC1O", 93.91, null], ["C1COOOC1", 103.71, 97.38]];
  (function khpChart() {
    const host = $("#khpRows"); if (!host) return;
    const lo = 30, hi = 115, X = (v) => ((v - lo) / (hi - lo) * 100).toFixed(2) + "%";
    let h = `<div class="khp-row axis"><span></span><div class="trk">${[40, 60, 80, 100].map((v) => `<u style="left:${X(v)}">${v}</u>`).join("")}</div><span></span></div>`;
    KHP.forEach(([smi, ours, ref], i) => {
      const d = ref == null ? null : ours - ref, cls = ref == null ? "new" : Math.abs(d) <= 4 ? "ok" : d < 0 ? "low" : "high";
      const txt = ref == null ? "new" : (d > 0 ? "+" : "−") + Math.abs(d).toFixed(1);
      h += `<div class="khp-row ${cls}" style="--i:${i};--o:${X(ours)};--r:${X(ref == null ? ours : ref)}"><span class="smi" title="${smi}">${smi.replace("[C-]#[O+]", "CO").replace("[H][H]", "H2")}</span><div class="trk">` +
        (ref == null ? "" : `<i class="bar"></i><i class="ref"></i>`) + `<i class="ours"></i></div><span class="d">${txt}</span></div>`;
    });
    host.innerHTML = h;
  })();

  /* ---------- measuring ---------- */
  function docTop(el) { let y = 0; while (el && el !== document.body) { y += el.offsetTop; el = el.offsetParent; } return y; }
  const themed = $$("[data-theme]"), scrubs = $$(".scrub"), fx = $$("[data-fx]").map((el) => ({ el, kind: el.dataset.fx || "up" }));
  const counters = $$("[data-count]").map((el) => ({ el, to: +el.dataset.count, done: false }));
  let secBox = [], docH = 1, navTop = [];
  const orbBox = $("#orbs");
  function measure() {
    VH = innerHeight;
    secBox = themed.map((el) => ({ el, top: docTop(el), h: el.offsetHeight }));
    scrubs.forEach((el) => { el._top = docTop(el); el._h = el.offsetHeight; });
    fx.forEach((f) => { f.top = docTop(f.el); f.h = f.el.offsetHeight; const sib = f.el.parentElement ? [...f.el.parentElement.children].filter((c) => c.hasAttribute("data-fx")) : []; f.lag = sib.length > 2 ? (sib.indexOf(f.el) % 4) * 0.035 : 0; });
    counters.forEach((c) => { c.top = docTop(c.el); });
    docH = Math.max(1, scroller.scrollHeight - VH);
    nets.forEach((n) => n.net.resize());
    navTop = navSecs.map((sec) => docTop(sec));
    if (orbBox) { orbBox._t = docTop(orbBox.parentElement); orbBox._hh = orbBox.parentElement.offsetHeight; }
  }

  /* ---------- networks ---------- */
  const nets = [];
  const NETCFG = {
    hbl: { data: window.NET_HBL, rn: [0, 0.2, 0.44, 0.66, 0.76, 1], waves: [0, 1, 2, 3.2, 4.4, 6], chips: ["HBL", "Depth 1", "Depth 2", "Depth 3", "Fragments", "Whole map"],
      startName: "HBL", startLabel: {}, innerName: "isomer of HBL", outerName: "fragment", feature: false, labelNamed: false,
      colors: { bg: "#06080c", node: "#dff8f4", frag: "#7c8aa5", start: "#ffffff", partner: "#7cc7ff", target: "#7dffb0", accent: "#5ef2d6", route: "#ffd166", edge: "#9fd8d0", edgeFar: "#7c8aa5", guide: "#9fd8d0", label: "#c9d6dc" } },
    sa: { data: window.NET_SA, rn: [0.1, 0.3, 0.47, 0.63, 0.78, 1], waves: [0, 1, 2, 3.2, 4.4, 6], chips: ["Start", "Depth 1", "Depth 2", "Depths 3–4", "By-products", "Routes"],
      startName: "DMSO or MSIA", startLabel: {}, innerName: "sulfur species", outerName: "sulfur-free product", feature: true, labelNamed: true,
      colors: { bg: "#0d0914", node: "#ffe9ad", frag: "#8e84a8", start: "#ffffff", partner: "#7cc7ff", target: "#7dffb0", accent: "#ffc857", route: "#7dffb0", edge: "#e3cfa0", edgeFar: "#8e84a8", guide: "#e3cfa0", label: "#d8cfe2" } },
  };
  if (NETCFG.hbl.data) { const s = NETCFG.hbl.data.species.find((x) => x.role === "start"); if (s) { NETCFG.hbl.startLabel[s.id] = "HBL"; } }
  $$(".net-sec").forEach((sec) => {
    const key = sec.dataset.net, cfg = NETCFG[key]; if (!cfg || !cfg.data || !window.RxnNet) return;
    const n = cfg.waves.length;
    const net = new window.RxnNet(Object.assign({}, cfg, {
      canvas: $(".net-canvas", sec), chipsEl: $(".net-chips", sec), filterEl: $(".net-filter", sec), infoEl: $(".net-info", sec), tipEl: $(".net-tip", sec), caps: $$(".cap", sec),
      onJump: (i) => scrollTo(sec._top + ((i + 0.62) / n) * (sec._h - VH), true),
    }));
    nets.push({ sec, net });
  });

  /* ---------- per-frame update ---------- */
  const heroInner = $("#heroInner"), hint = $("#scrollHint"), bar = $("#progressBar"), marquee = $("#marquee");
  const archLis = $$("#archSteps li"), archOn = $$("#archSvg [data-on]").map((el) => ({ el, set: el.dataset.on.split(" ") }));
  const pills = $$("#pipeline .pill"), archSvg = $("#archSvg"), orbs = $$("#orbs i"), khpChart = $("#khpChart");
  let lastY = -1, lastT = 0;

  function update(t) {
    const y = scrollY(), mid = y + VH * 0.5;
    // progress line: reaches a label when its section starts
    let ni = 0; for (let i = 0; i < navTop.length; i++) if (mid >= navTop[i]) ni = i;
    const nEnd = ni + 1 < navTop.length ? navTop[ni + 1] : docH + VH * 0.5, nLoc = clamp((mid - navTop[ni]) / Math.max(1, nEnd - navTop[ni]));
    bar.style.transform = `scaleX(${((ni + (y < 2 ? 0 : nLoc)) / navTop.length).toFixed(4)})`;
    if (ni !== update.ni) { update.ni = ni; tnItems.forEach((li, i) => { li.classList.toggle("on", i === ni); li.classList.toggle("past", i < ni); }); }

    // theme of the section under the middle of the screen
    let cur = secBox[0];
    for (const s of secBox) if (mid >= s.top) cur = s;
    if (cur) setTheme(cur.el.dataset.theme);

    // hero
    const hp = clamp(y / VH);
    if (hp < 1) {
      heroInner.style.transform = `translate3d(0,${(y * 0.32).toFixed(1)}px,0) scale(${(1 - hp * 0.12).toFixed(3)})`;
      heroInner.style.opacity = (1 - smooth(clamp(hp * 1.5))).toFixed(3);
      ringsG.setAttribute("transform", `rotate(${(y * 0.03 + t * 0.0012).toFixed(2)}) scale(${(1 + hp * 0.9).toFixed(3)})`);
      hint.style.opacity = (1 - clamp(hp * 6)).toFixed(2);
    }

    // in / out motion
    const endIn = smooth(clamp((y - (docH - VH * 0.35)) / (VH * 0.3)));   // the last blocks cannot scroll further up
    if (!REDUCED) for (const f of fx) {
      const top = f.top - y; if (top > VH * 1.3 || top + f.h < -VH * 0.3) continue;
      const tin = Math.max(smooth(clamp((VH * (0.96 - f.lag) - top) / (VH * 0.24))), endIn), tout = smooth(clamp((top + f.h - VH * 0.02) / (VH * 0.2)));
      const o = tin * tout; let tf;
      if (f.kind === "left") tf = `translate3d(${(-(1 - tin) * 70).toFixed(1)}px,${(-(1 - tout) * 40).toFixed(1)}px,0)`;
      else if (f.kind === "right") tf = `translate3d(${((1 - tin) * 70).toFixed(1)}px,${(-(1 - tout) * 40).toFixed(1)}px,0)`;
      else if (f.kind === "scale") tf = `translate3d(0,${(-(1 - tout) * 40).toFixed(1)}px,0) scale(${(0.86 + 0.14 * tin).toFixed(3)})`;
      else tf = `translate3d(0,${((1 - tin) * 48 - (1 - tout) * 40).toFixed(1)}px,0)`;
      f.el.style.opacity = o.toFixed(3); f.el.style.transform = tf;
    }
    for (const c of counters) if (!c.done && c.top - y < VH * 0.85) { c.done = true; countUp(c); }
    if (khpChart && !khpChart.classList.contains("on") && docTop(khpChart) - y < VH * 0.8) khpChart.classList.add("on");
    if (orbBox) { const st = orbBox._t - VH * 0.1, p = clamp((y - st) / Math.max(1, orbBox._hh - VH * 0.15)); orbBox.style.opacity = (1 - p).toFixed(3); }
    orbs.forEach((o, i) => { o.style.transform = `translate3d(${(Math.sin(y * 0.0016 + i * 1.7) * 60).toFixed(1)}px,${(Math.cos(y * 0.0013 + i * 2.3) * 70).toFixed(1)}px,0)`; });

    // pinned sections
    for (const s of scrubs) {
      const p = clamp((y - s._top) / Math.max(1, s._h - VH)), near = y > s._top - VH * 1.2 && y < s._top + s._h + VH * 0.2;
      const kind = s.dataset.scrub;
      if (kind === "net") { const n = nets.find((x) => x.sec === s); if (n) { n.net.setVisible(near); if (near) n.net.setProgress(p, SHOT); } continue; }
      if (!near) continue;
      if (kind === "words") {
        const ws = s._w || (s._w = $$(".w", s)), lead = p * 1.22 * ws.length;
        ws.forEach((w, i) => { w.style.opacity = REDUCED ? 1 : (0.13 + 0.87 * clamp((lead - i) / 4)).toFixed(2); });
      } else if (kind === "swap") {
        const items = s._i || (s._i = $$(".swap-item", s)), n = items.length, seg = clamp(p / 0.86) * n;
        items.forEach((el, k) => {
          const l = seg - k, fin = k === 0 ? 1 : smooth(clamp(l / 0.25)), fout = k === n - 1 ? 1 : smooth(clamp((1 - l) / 0.22)), o = l < 0 || l > 1.0001 ? (k === n - 1 && l > 1 ? 1 : k === 0 && l < 0 ? 1 : 0) : fin * fout;
          el.style.opacity = o.toFixed(3); el.style.transform = `translate3d(0,${((1 - fin) * 70 - (1 - fout) * 70).toFixed(1)}px,0)`;
        });
        pills.forEach((el, j) => el.classList.toggle("on", p > 0.12 + j * 0.1));
      } else if (kind === "arch") {
        const step = clamp(Math.floor(p * 6.5) + 1, 1, 6);
        if (s._step !== step) { s._step = step; archLis.forEach((li, k) => { li.classList.toggle("on", k + 1 === step); li.classList.toggle("done", k + 1 < step); }); archOn.forEach((a) => a.el.classList.toggle("on", a.set.includes(String(step)))); archSvg.classList.toggle("two", step >= 5); }
      }
    }
    if (marquee) marquee.style.transform = `translate3d(${(-((y * 0.4) % (marquee.offsetWidth / 2))).toFixed(1)}px,0,0)`;
    lastY = y;
  }
  function countUp(c) {
    if (REDUCED || SHOT) { c.el.textContent = c.to.toLocaleString("en-US"); return; }
    const t0 = performance.now(), dur = 1300;
    (function tick(now) { const k = clamp((now - t0) / dur), e = 1 - Math.pow(1 - k, 3); c.el.textContent = Math.round(c.to * e).toLocaleString("en-US"); if (k < 1) requestAnimationFrame(tick); })(t0);
  }

  function loop(t) { update(t); requestAnimationFrame(loop); }
  function start() {
    measure();
    if (qs.has("shot")) scroller.scrollTop = +qs.get("shot");
    if (qs.has("at")) { const [id, pr] = qs.get("at").split(":"), el = document.getElementById(id); if (el) scroller.scrollTop = docTop(el) + (+pr || 0) * Math.max(0, el.offsetHeight - (el.classList.contains("scrub") ? VH : 0)); }
    update(0);
    if (SHOT) { update(0); if (qs.get("cut")) nets.forEach((n) => n.net.setCut && n.net.setCut(+qs.get("cut"))); if (qs.get("pick")) nets.forEach((n) => n.net.pick(qs.get("pick")));
      if (qs.get("click")) { const key = qs.get("at").split(":")[0], n = nets.find((x) => x.sec.id === key); if (n) { const d = document.getElementById("dbg") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "dbg" })); d.style.cssText = "position:fixed;left:8px;bottom:60px;z-index:99;font:12px monospace;color:#fff;background:#000"; d.textContent = n.net.debugClick(qs.get("click")); } } } else requestAnimationFrame(loop);
  }
  addEventListener("resize", measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  addEventListener("load", () => { measure(); if (SHOT) start(); });
  start();
})();

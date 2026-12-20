/* ================= Buntelos Spiele-Park =================
   7 games × 12 stations (art + level plan: spiele-data.js). Every solved station puts a nut into
   Buntelo's cheeks and the picture comes alive; Lina's star pen adds an extra task. */
const SP_IMG = p => IMG(p);
const spState = id => (S.spiele = S.spiele || {}, S.spiele[id] = S.spiele[id] || { d: {} });
const spDone = g => Object.keys(spState(g.id).d).length;
const spIcon = { g1: "🧩", g2: "🔍", g3: "🦔", g4: "🐞", g5: "🐸", g6: "🦇", g7: "🐭" };
const spOffline = () => !!window.HIMG && !HIMG["img/spiele/map-g1.webp"];
let SPRUN = 0;
const spSay = s => say(T(s));
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function spCss() { if (!document.getElementById("spcss")) { const st = document.createElement("style"); st.id = "spcss"; st.textContent = SP_CSS; document.head.append(st); } }
function spielePark() {
  spCss();
  const box = el("section", { class: "spark rise", style: "--d:.36s" });
  box.innerHTML = `<div class="sp-head"><img src="img/buntelo-jubel.webp" alt=""><div><h2>Buntelos Spiele-Park</h2><p>7 Spiele mit Buntelos Freunden – jede Station bringt eine 🌰!</p></div></div>`;
  if (spOffline()) { box.append(el("p", { class: "sp-off" }, "Die Spiele gibt es in der Online-Version von Buntelos Welt.")); return box; }
  const row = el("div", { class: "sp-row" });
  SPIELE.forEach((g, i) => {
    const n = spDone(g), c = el("button", { class: "sp-card" + (n >= 12 ? " fin" : ""), style: `--i:${i}` },
      `<img class="sp-map" src="${SP_IMG(g.karte.bild)}" alt="" loading="lazy"><img class="sp-pose" src="${SP_IMG(g.karte.figur)}" alt="" loading="lazy"><span class="sp-ic">${spIcon[g.id]}</span><b>${g.titel}</b><small><bdi dir="ltr">${n} / 12</bdi> 🌰</small>`);
    c.onclick = () => { fx("tap"); openSpiel(g); };
    row.append(c);
  });
  box.append(row);
  return box;
}

/* ---------------- the map of one game ---------------- */
function openSpiel(g) {
  spCss();
  ++SPRUN; show("play"); const P = $("#play"); P.innerHTML = ""; P.className = "screen on spiel";
  P.append(titlebar(`${spIcon[g.id]} ${g.titel}`, () => { stopVoice(); P.className = "screen"; home(); setTimeout(() => document.querySelector(".spark")?.scrollIntoView({ block: "start" }), 60); }));
  const st = spState(g.id), next = g.level.findIndex(L => !st.d[L.nr]);
  const story = el("button", { class: "sp-story" }, `<img src="${SP_IMG(g.karte.begleiter)}" alt=""><span><b>${g.gastgeber}</b>${g.geschichte}</span>`);
  story.onclick = () => { fx("tap"); spSay(g.geschichte); };
  P.append(story);
  const map = el("div", { class: "sp-mapbox" }), world = el("div", { class: "sp-world" }, `<img src="${SP_IMG(g.karte.bild)}" alt="">`);
  map.append(world);
  const SPTS = g.karte.stationen, cur = next < 0 ? SPTS.length - 1 : next;
  /* glowing trail through every reached station (smooth curve) */
  const crv = pts => pts.map((q, i) => { if (!i) return `M${q.x} ${q.y}`; const a = pts[i - 2] || pts[i - 1], b = pts[i - 1], d = pts[i + 1] || q;
    return `C${b.x + (q.x - a.x) / 6} ${b.y + (q.y - a.y) / 6} ${q.x - (d.x - b.x) / 6} ${q.y - (d.y - b.y) / 6} ${q.x} ${q.y}`; }).join("");
  const reached = SPTS.slice(0, cur + 1);
  world.insertAdjacentHTML("beforeend", `<svg class="sp-trail" viewBox="0 0 100 100" preserveAspectRatio="none">${reached.length > 1 ? `<path class="glow" d="${crv(reached)}"/><path class="dots" d="${crv(reached)}"/>` : ""}</svg>`);
  /* drifting sparkles */
  world.append(el("div", { class: "sp-air" }, Array.from({ length: 18 }, (_, j) => `<i style="left:${(j * 37) % 100}%;top:${(j * 53) % 100}%;--t:${4 + (j % 5)}s;--w:${(j % 7) * .6}s;--s:${.5 + (j % 3) * .35}"></i>`).join("")));
  SPTS.forEach((p, k) => {
    const L = g.level[k]; if (!L) return;
    const done = !!st.d[L.nr], open = done || k <= (next < 0 ? 99 : next);
    const b = el("button", { class: "sp-st" + (done ? " done" : "") + (k === next ? " next" : "") + (open ? "" : " lock") + (k === SPTS.length - 1 ? " goal" : ""), style: `left:${p.x}%;top:${p.y}%;--i:${k}`, "aria-label": `Station ${L.nr}` },
      done ? nutSVG() : `<bdi>${L.nr}</bdi>`);
    b.onclick = () => { if (!open) { fx("no"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); spSay("Erst die Station davor!"); return; } fx("tap"); b.classList.add("press"); setTimeout(() => playLevel(g, k), 220); };
    world.append(b);
  });
  /* the friend hops from the last place to the new station */
  const from = Math.min(st.at ?? cur, cur), fig = el("img", { class: "sp-fig", src: SP_IMG(g.karte.figur), alt: "" }), sh = el("i", { class: "sp-shadow" });
  const put = q => { fig.style.left = sh.style.left = q.x + "%"; fig.style.top = sh.style.top = q.y + "%"; };
  put(SPTS[from]); world.append(sh, fig);
  world.style.transformOrigin = `${SPTS[cur].x}% ${SPTS[cur].y}%`;
  P.append(map);
  const myRun = SPRUN;
  if (from < cur) (async () => {
    await sleep(700);
    for (let k = from; k < cur && myRun === SPRUN; k++) {
      const a = SPTS[k], b = SPTS[k + 1], t0 = performance.now(), D = 520;
      fig.classList.add("hop");
      await new Promise(r => { const f = t => { const u = Math.min(1, (t - t0) / D), e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        put({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e }); fig.style.marginTop = -Math.sin(u * Math.PI) * 9 + "%";
        u < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
      fig.style.marginTop = ""; fig.classList.remove("hop"); fx("tap");
    }
    if (myRun !== SPRUN) return;
    const nb = world.querySelector(".sp-st.next"); if (nb) { nb.classList.add("unlock"); fx("win"); }
    st.at = cur; save();
  })(); else { st.at = cur; save(); }
  if (next < 0) { const w = el("button", { class: "big" }, "🏆 Siegerbild ansehen"); w.onclick = () => spWin(g); const cc = el("div", { class: "controls" }); cc.append(w); P.append(cc); }
  setTimeout(() => spSay(next < 0 ? "Du hast alle Stationen geschafft! Quiek, quiek – ich schaff das!" : g.geschichte), 400);
}

/* ---------------- one station ---------------- */
function playLevel(g, k) {
  spCss();
  const my = ++SPRUN, L = g.level[k];
  show("play"); const P = $("#play"); P.innerHTML = ""; P.className = "screen on spiel";
  P.append(titlebar(`${spIcon[g.id]} ${g.titel}`, () => openSpiel(g), `<span class="sp-cnt" data-notr>${tx("Station")} <bdi dir="ltr">${L.nr} / 12</bdi></span>`));
  const card = el("div", { class: "sp-level" });
  const mis = el("button", { class: "sp-mission" }, `<i class="sp-locke"></i><span>${L.mission.replace(/^Buntelo sagt: /, "")}</span>`);
  mis.querySelector("i").innerHTML = `<svg viewBox="0 0 40 40">${CURL_SVG(24, 32, 1.4)}</svg>`;
  mis.onclick = () => { fx("tap"); spSay(L.mission.replace(/^Buntelo sagt: /, "")); };
  const ask = el("div", { class: "sp-ask" });
  const area = el("div", { class: "sp-area" });
  card.append(mis, ask, area); P.append(card);
  const ctx = { area, ask, my, done: () => spSolved(g, k, my, area) , alive: () => my === SPRUN };
  setTimeout(() => { if (my === SPRUN) spSay(L.mission.replace(/^Buntelo sagt: /, "")); }, 300);
  ({ g1: gPuzzle, g2: gDiff, g3: gWimmel, g4: gZaehl, g5: gSchatten, g6: gStory, g7: gMemory })[g.id](ctx, L);
}
async function spSolved(g, k, my, area) {
  if (my !== SPRUN) return;
  const L = g.level[k], st = spState(g.id), first = !st.d[L.nr];
  st.d[L.nr] = Date.now(); save();
  area.classList.add("alive"); fx("win"); setTimeout(() => fx("mampf"), 650);
  const sparks = el("div", { class: "hsparks" }, Array.from({ length: 14 }, (_, j) => `<i style="--a:${j * 26}deg;--d:${(j % 3) * .08}s"></i>`).join(""));
  area.append(sparks); setTimeout(() => sparks.remove(), 1400);
  const nut = el("div", { class: "sp-nutpop" }, `<img src="img/kopf.webp" alt="">${nutSVG()}`); area.append(nut);
  const fin = el("div", { class: "hfin" });
  if (L.extra_lina) { const t = L.extra_lina.replace(/^Lina sagt: /, ""); const l = el("button", { class: "linab" }, `<img src="${IMG("img/hefte/pose/lina-stift.webp")}" alt=""><span><b>Linas Zauberstift-Aufgabe</b>${t}</span>`); l.onclick = () => { fx("tap"); say(TL(t)); }; fin.append(l); }
  const again = el("button", {}, "↻ Noch mal"); again.onclick = () => playLevel(g, k); fin.append(again);
  const all = g.level.every(x => st.d[x.nr]);
  if (all && first) { const w = el("button", { class: "big pulse" }, "🏆 Geschafft!"); w.onclick = () => spWin(g); fin.append(w); }
  else if (k < g.level.length - 1) { const nx = el("button", { class: "big pulse" }, "Weiter ▶"); nx.onclick = () => playLevel(g, k + 1); fin.append(nx); }
  const mp = el("button", {}, "🗺️ Zur Karte"); mp.onclick = () => openSpiel(g); fin.append(mp);
  $("#play .sp-level").append(fin);
  setTimeout(() => fin.scrollIntoView({ block: "nearest", behavior: "smooth" }), 500);
  await sleep(600); if (my !== SPRUN) return;
  await say([T(L.lob), T("Mampf! Die Nuss kommt in meine Backe.")]);
  if (my === SPRUN && all && first) spWin(g);
}
function spWin(g) {
  ++SPRUN; show("play"); const P = $("#play"); P.innerHTML = ""; P.className = "screen on spiel";
  P.append(titlebar(`${spIcon[g.id]} ${g.titel}`, () => openSpiel(g)));
  P.append(el("div", { class: "sp-win" }, `<img src="${SP_IMG(g.sieg)}" alt=""><h2>Quiek, quiek – ich schaff das!</h2><p>Alle 12 Nüsse sind in meinen Backen. Danke!</p>`));
  const c = el("div", { class: "controls" });
  const a = el("button", {}, "🗺️ Zur Karte"); a.onclick = () => openSpiel(g);
  const nxt = SPIELE[(SPIELE.indexOf(g) + 1) % SPIELE.length];
  const b = el("button", { class: "big" }, "Nächstes Spiel ▶"); b.onclick = () => openSpiel(nxt);
  c.append(a, b); P.append(c); fx("win");
  spSay("Quiek, quiek – ich schaff das! Alle 12 Nüsse sind in meinen Backen. Danke!");
}

/* ---------------- shared: picture with tap targets ---------------- */
function spPic(src, cls = "") {
  const w = el("div", { class: "sp-pic " + cls }, `<img src="${SP_IMG(src)}" alt="" draggable="false">`);
  return w;
}
const pctOf = (w, ev) => { const r = w.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * 100, (ev.clientY - r.top) / r.height * 100]; };
const ring = (w, x, y, cls = "") => w.append(el("i", { class: "sp-ring " + cls, style: `left:${x}%;top:${y}%` }));

/* 1 – jigsaw: Buntelo saved the pieces in his cheeks */
function gPuzzle(ctx, L) {
  const { spalten: C, zeilen: R } = L.daten, n = C * R, src = SP_IMG(L.bild);
  ctx.ask.textContent = "Zieh jedes Teil an seinen Platz!";
  const board = el("div", { class: "pz-board", style: `--c:${C};--r:${R}` }, `<img class="pz-ghost" src="${src}" alt="" style="opacity:${n <= 12 ? .3 : .16}">`);
  const tray = el("div", { class: "pz-tray" });
  for (let i = 0; i < n; i++) board.append(el("div", { class: "pz-slot", "data-i": i, style: `left:${i % C * 100 / C}%;top:${(i / C | 0) * 100 / R}%;width:${100 / C}%;height:${100 / R}%` }));
  const pieceBg = i => `background-image:url('${src}');background-size:${C * 100}% ${R * 100}%;background-position:${C > 1 ? (i % C) / (C - 1) * 100 : 0}% ${R > 1 ? (i / C | 0) / (R - 1) * 100 : 0}%`;
  let sel = null, left = n;
  shuf([...Array(n).keys()]).forEach(i => {
    const p = el("div", { class: "pz-piece", "data-i": i, style: pieceBg(i) + `;--pw:${Math.max(54, Math.min(120, 560 / C))}px;aspect-ratio:${1536 / C} / ${1024 / R}` });
    tray.append(p);
    let drag = null;
    p.addEventListener("pointerdown", ev => {
      if (p.classList.contains("set")) return;
      ev.preventDefault(); p.setPointerCapture(ev.pointerId); fx("tap");
      tray.querySelectorAll(".pz-piece.sel").forEach(x => x.classList.remove("sel")); p.classList.add("sel"); sel = p;
      const r = p.getBoundingClientRect(); drag = { x: ev.clientX, y: ev.clientY, moved: false, ox: r.left, oy: r.top };
    });
    p.addEventListener("pointermove", ev => { if (!drag) return; const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; if (Math.hypot(dx, dy) > 8) drag.moved = true; if (drag.moved) { p.classList.add("drag"); p.style.transform = `translate(${dx}px,${dy}px)`; } });
    p.addEventListener("pointerup", ev => {
      if (!drag) return; const moved = drag.moved; drag = null; p.classList.remove("drag"); p.style.transform = "";
      if (!moved) return;            /* a tap: piece stays selected, the child taps the slot */
      const slot = document.elementsFromPoint(ev.clientX, ev.clientY).find(e => e.classList && e.classList.contains("pz-slot"));
      tryPlace(p, slot);
    });
  });
  board.addEventListener("click", ev => {
    if (!sel) return; const slot = ev.target.closest(".pz-slot"); if (slot) tryPlace(sel, slot);
  });
  function tryPlace(p, slot) {
    if (!slot) return;
    if (+slot.dataset.i !== +p.dataset.i || slot.classList.contains("full")) { fx("no"); p.classList.add("shake"); slot.classList.add("nope"); setTimeout(() => { p.classList.remove("shake"); slot.classList.remove("nope"); }, 500); return; }
    fx("ok"); slot.classList.add("full"); slot.setAttribute("style", slot.getAttribute("style") + ";" + pieceBg(+p.dataset.i));
    p.classList.add("set"); p.classList.remove("sel"); sel = null; setTimeout(() => p.remove(), 250);
    if (--left === 0) { board.classList.add("whole"); ctx.done(); }
  }
  ctx.area.append(board, tray);
}

/* 2 – spot the differences: Tropfi's paint trail */
function gDiff(ctx, L) {
  const D = L.daten.differences, found = new Set();
  const cnt = () => ctx.ask.innerHTML = `Finde ${ZAHL[D.length] || D.length} Unterschiede! <b class="sp-found"><bdi dir="ltr">${found.size} / ${D.length}</bdi></b>`;
  cnt();
  const wrap = el("div", { class: "df-wrap" }), A = spPic(L.bild, "df"), B = spPic(L.bild_b, "df");
  wrap.append(A, B); ctx.area.append(wrap);
  let miss = 0;
  [A, B].forEach(w => w.addEventListener("pointerdown", ev => {
    const [x, y] = pctOf(w, ev);
    const k = D.findIndex((d, i) => !found.has(i) && Math.abs(d.x - x) <= Math.max(6, (d.breite || 10) / 2 + 1.5) && Math.abs(d.y - y) <= Math.max(8, (d.hoehe || 14) / 2 + 2));
    if (k < 0) { if (D.some(d => Math.abs(d.x - x) < 6 && Math.abs(d.y - y) < 8)) return; fx("no"); ring(w, x, y, "miss"); setTimeout(() => w.querySelector(".sp-ring.miss")?.remove(), 500); if (++miss % 4 === 0) hint(); return; }
    found.add(k); fx("ok"); [A, B].forEach(v => ring(v, D[k].x, D[k].y)); cnt();
    if (found.size === D.length) ctx.done();
  }));
  function hint() { const k = D.findIndex((_, i) => !found.has(i)); if (k < 0) return; spSay("Schau mal hierhin!"); [A, B].forEach(v => { const h = el("i", { class: "sp-ring hint", style: `left:${D[k].x}%;top:${D[k].y}%` }); v.append(h); setTimeout(() => h.remove(), 1800); }); }
}

/* 3 – hidden objects with first sounds (German); other languages: "Where is …?" */
function gWimmel(ctx, L) {
  const O = L.daten.objects, pic = spPic(L.bild, "wm"); let i = 0;
  ctx.area.append(pic);
  const askNow = () => {
    const o = O[i]; if (!o) return;
    const q = LANG === "de" ? o.frage : nat(({ en: w => `Where is ${w}?`, fr: w => `Où est ${w} ?`, es: w => `¿Dónde está ${w}?`, ar: w => `أين ${w}؟` })[LANG](tx(o.wort)));
    ctx.ask.innerHTML = `<span>${q}</span> <button class="sp-tip">💡 Tipp</button> <b class="sp-found"><bdi dir="ltr">${i} / ${O.length}</bdi></b>`;
    ctx.ask.querySelector(".sp-tip").onclick = () => { fx("tap"); spSay(o.hinweis); };
    spSay(q);
  };
  pic.addEventListener("pointerdown", ev => {
    const o = O[i]; if (!o) return; const [x, y] = pctOf(pic, ev);
    if (Math.hypot((o.x - x) * 1.5, o.y - y) < 9) {
      fx("ok"); ring(pic, o.x, o.y); pic.append(el("span", { class: "sp-word", style: `left:${o.x}%;top:${o.y}%` }, o.wort));
      i++; if (i >= O.length) { ctx.ask.innerHTML = `<b class="sp-found"><bdi dir="ltr">${O.length} / ${O.length}</bdi></b>`; ctx.done(); } else { spSay(LANG === "de" ? `${o.wort}! ${o.laut} wie ${o.wort.replace(/^(der|die|das) /, "")}.` : nat(tx(o.wort) + "!")).then(() => ctx.alive() && askNow()); }
    } else { fx("no"); ring(pic, x, y, "miss"); setTimeout(() => pic.querySelector(".sp-ring.miss")?.remove(), 500); }
  });
  askNow();
}

/* 4 – counting town: tap every thing once, then say how many */
function gZaehl(ctx, L) {
  const R = L.daten.counts, pic = spPic(L.bild, "zl"); let r = 0;
  ctx.area.append(pic);
  const row = () => {
    const c = R[r]; let n = 0; const hit = new Set();
    ctx.ask.innerHTML = `<span>${c.frage}</span> <b class="sp-found">Tipp jedes Ding einmal an!</b>`;
    spSay(c.frage);
    pic.onpointerdown = ev => {
      const [x, y] = pctOf(pic, ev);
      const k = c.positionen.findIndex((p, j) => !hit.has(j) && Math.hypot((p.x - x) * 1.5, p.y - y) < 6.5);
      if (k < 0) return;
      hit.add(k); n++; fx("tap");
      pic.append(el("b", { class: "zl-n", style: `left:${c.positionen[k].x}%;top:${c.positionen[k].y}%` }, `<bdi>${n}</bdi>`));
      spSay(ZAHL_GR(n));
      if (n === c.anzahl) { pic.onpointerdown = null; setTimeout(pickN, 700); }
    };
    const pickN = () => {
      if (!ctx.alive()) return;
      ctx.ask.innerHTML = `<span>${c.frage}</span>`;
      const opts = shuf([c.anzahl, c.anzahl > 1 ? c.anzahl - 1 : c.anzahl + 2, c.anzahl + 1]);
      const ch = el("div", { class: "chz zl-ch" });
      opts.forEach(v => { const b = el("button", { class: "chb" }, `<span class="bign">${v}</span>`); b.onclick = () => {
        if (v !== c.anzahl) { fx("no"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); return; }
        fx("ok"); ch.remove(); pic.querySelectorAll(".zl-n").forEach(x => x.classList.add("ok"));
        spSay(`Genau, ${ZAHL_GR(v).toLowerCase()}!`).then(() => { if (!ctx.alive()) return; pic.querySelectorAll(".zl-n").forEach(x => x.remove()); r++; if (r < R.length) row(); else ctx.done(); });
      }; ch.append(b); });
      ctx.ask.append(ch);
    };
  };
  row();
}

/* 5 – shadow castle: drag every thing onto its own shadow */
function gSchatten(ctx, L) {
  const Sh = L.daten.shadows, W = L.daten.woerter, ord = L.daten.anordnung || [1, 2, 3];
  ctx.ask.textContent = "Zieh jedes Ding zu seinem Schatten!";
  const hall = spPic(L.bild, "sh"); let sel = null, left = Sh.length;
  ord.forEach((o, slot) => hall.append(el("div", { class: "sh-shadow", "data-k": o - 1, style: `left:${20 + slot * 30}%` }, `<img src="${SP_IMG(Sh[o - 1])}" alt="" draggable="false">`)));
  const tray = el("div", { class: "sh-tray" });
  shuf([...Sh.keys()]).forEach(k => {
    const t = el("button", { class: "sh-obj", "data-k": k }, `<img src="${SP_IMG(Sh[k])}" alt="" draggable="false"><small>${W[k]}</small>`);
    let drag = null;
    t.addEventListener("pointerdown", ev => { if (t.disabled) return; ev.preventDefault(); t.setPointerCapture(ev.pointerId); fx("tap"); tray.querySelectorAll(".sel").forEach(x => x.classList.remove("sel")); t.classList.add("sel"); sel = t; drag = { x: ev.clientX, y: ev.clientY, moved: false }; spSay(W[k]); });
    t.addEventListener("pointermove", ev => { if (!drag) return; const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; if (Math.hypot(dx, dy) > 8) drag.moved = true; if (drag.moved) { t.classList.add("drag"); t.style.transform = `translate(${dx}px,${dy}px)`; } });
    t.addEventListener("pointerup", ev => { if (!drag) return; const moved = drag.moved; drag = null; t.classList.remove("drag"); t.style.transform = ""; if (!moved) return; const s = document.elementsFromPoint(ev.clientX, ev.clientY).map(e => e.closest && e.closest(".sh-shadow")).find(Boolean); place(t, s); });
    tray.append(t);
  });
  hall.addEventListener("click", ev => { const s = ev.target.closest(".sh-shadow"); if (s && sel) place(sel, s); });
  function place(t, s) {
    if (!s || s.classList.contains("full")) return;
    if (s.dataset.k !== t.dataset.k) { fx("no"); t.classList.add("shake"); setTimeout(() => t.classList.remove("shake"), 500); spSay("Hmm, das ist ein anderer Schatten."); return; }
    fx("ok"); s.classList.add("full"); t.disabled = true; t.classList.add("used"); t.classList.remove("sel"); sel = null;
    if (--left === 0) ctx.done();
  }
  ctx.area.append(hall, tray);
}

/* 6 – Funzel's picture stories: what happens first? */
function gStory(ctx, L) {
  const RU = L.daten.runden; let ri = 0;
  const round = () => {
    const ru = RU[ri], order = ru.order; let step = 0;
    ctx.area.innerHTML = "";
    ctx.ask.innerHTML = `<span>Was passiert zuerst? Tipp die Bilder der Reihe nach an!</span>${RU.length > 1 ? ` <b class="sp-found"><bdi dir="ltr">${ri + 1} / ${RU.length}</bdi></b>` : ""}`;
    const slots = el("div", { class: "st-slots" }, order.map((_, k) => `<div class="st-slot"><bdi>${k + 1}</bdi></div>`).join(""));
    const cards = el("div", { class: "st-cards" });
    const start = (L.daten.startfolge && ri === 0) ? L.daten.startfolge.map(n => order.find(o => o.nr === n)) : shuf(order);
    start.forEach(o => {
      const c = el("button", { class: "st-card" }, `<img src="${SP_IMG(o.bild)}" alt="" draggable="false">`);
      c.onclick = () => {
        if (c.disabled) return;
        if (o.nr !== order[step].nr) { fx("no"); c.classList.add("shake"); setTimeout(() => c.classList.remove("shake"), 500); return; }
        fx("ok"); c.disabled = true; c.classList.add("used");
        const sl = slots.children[step]; sl.classList.add("full"); sl.innerHTML = `<img src="${SP_IMG(o.bild)}" alt=""><bdi>${step + 1}</bdi>`;
        step++;
        spSay(o.stimme).then(() => {
          if (!ctx.alive() || step < order.length) return;
          if (++ri < RU.length) round(); else { slots.classList.add("glow"); ctx.done(); }
        });
      };
      cards.append(c);
    });
    ctx.area.append(slots, cards);
  };
  round();
}

/* 7 – Mimi's chalk memory */
function gMemory(ctx, L) {
  const P = L.daten.pairs, back = SP_IMG(L.daten.rueckseite || L.bild), prev = L.daten.vorschau_sekunden || 0;
  let open = [], lock = true, left = P.length;
  ctx.ask.innerHTML = `Finde alle Paare! <b class="sp-found"><bdi dir="ltr">0 / ${P.length}</bdi></b>`;
  const cols = P.length * 2 <= 8 ? 4 : P.length * 2 <= 12 ? 4 : P.length * 2 <= 20 ? 5 : 6;
  const grid = el("div", { class: "mm-grid", style: `--c:${cols}` });
  shuf(P.flatMap((p, k) => [k, k])).forEach(k => {
    const c = el("button", { class: "mm-card up", "data-k": k }, `<span class="mm-in"><img class="mm-f" src="${SP_IMG(P[k].bild)}" alt=""><img class="mm-b" src="${back}" alt=""></span><small>${P[k].name}</small>`);
    c.onclick = () => {
      if (lock || c.classList.contains("up")) return;
      fx("tap"); c.classList.add("up"); open.push(c);
      if (open.length < 2) return;
      lock = true; const [a, b] = open; open = [];
      if (a.dataset.k === b.dataset.k) { setTimeout(() => { fx("ok"); a.classList.add("pair"); b.classList.add("pair"); left--; ctx.ask.querySelector(".sp-found").innerHTML = `<bdi dir="ltr">${P.length - left} / ${P.length}</bdi>`; lock = false; if (!left) ctx.done(); }, 350); }
      else setTimeout(() => { a.classList.remove("up"); b.classList.remove("up"); lock = false; }, 1000);
    };
    grid.append(c);
  });
  ctx.area.append(grid);
  setTimeout(() => { if (!ctx.alive()) return; grid.querySelectorAll(".mm-card").forEach(c => c.classList.remove("up")); lock = false; }, prev * 1000 || 300);
}

const SP_CSS = (`
.spark{margin:10px 0 34px;padding:18px 16px 14px;border-radius:30px;background:linear-gradient(#5fb4ff,#3d7fe0);box-shadow:0 8px 0 #2a5ea8,inset 0 3px 0 #ffffff40;color:#fff}
.sp-head{display:flex;align-items:center;gap:14px}.sp-head img{width:74px;filter:drop-shadow(0 4px 4px #0004)}.sp-head h2{margin:0;font-size:28px}.sp-head p{margin:2px 0 0;opacity:.95}
.sp-off{background:#fff3;padding:10px 14px;border-radius:14px}
.sp-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px;margin-top:14px}
.sp-card{position:relative;border:0;padding:0 0 10px;border-radius:22px;background:#fff;color:#3a2a55;overflow:hidden;box-shadow:0 6px 0 #0003;text-align:center;cursor:pointer;animation:rise .5s calc(var(--i)*.06s) both;transition:transform .2s}
.sp-card:hover{transform:translateY(-4px) rotate(-1deg)}
.sp-card .sp-map{width:100%;aspect-ratio:3/2;object-fit:cover;display:block}
.sp-card .sp-pose{position:absolute;right:4px;top:18px;height:58%;filter:drop-shadow(0 4px 4px #0005)}
.sp-card .sp-ic{position:absolute;left:8px;top:8px;font-size:24px;background:#fff;border-radius:50%;width:40px;height:40px;display:grid;place-items:center;box-shadow:0 3px 0 #0002}
.sp-card b{display:block;font-size:17px;margin:8px 8px 2px}.sp-card small{font-weight:700;color:#8a6a2e}
.sp-card.fin::after{content:"★";position:absolute;left:52px;top:6px;font-size:28px;color:#ffcf2e;text-shadow:0 2px 0 #b07a00}
.spiel .sp-story{display:flex;gap:12px;align-items:center;width:100%;border:0;border-radius:20px;background:#fff;padding:10px 14px;margin-bottom:12px;text-align:start;color:#3a2a55;box-shadow:0 4px 0 #0002;cursor:pointer;font:inherit}
.spiel .sp-story img{width:64px}.spiel .sp-story b{display:block;color:#e0661c}
.sp-mapbox{position:relative;border-radius:24px;overflow:hidden;box-shadow:0 8px 0 #0002}.sp-mapbox>img.sp-mapimg,.sp-mapbox>img:first-child{width:100%;display:block}
.sp-mapbox{background:#2a1f3d}
.sp-world{position:relative;animation:spcam 1.8s cubic-bezier(.2,.7,.2,1) both}.sp-world>img:first-child{width:100%;display:block;filter:saturate(1.12) contrast(1.04)}
.sp-world::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,transparent 55%,#1a0f2a66 100%)}
@keyframes spcam{from{transform:scale(1.45);filter:blur(2px)}to{transform:scale(1);filter:none}}
.sp-trail{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.sp-trail path{fill:none;vector-effect:non-scaling-stroke;stroke-linecap:round}
.sp-trail .glow{stroke:#ffe27a;stroke-width:14;opacity:.45;filter:blur(4px)}
.sp-trail .dots{stroke:#fff8d6;stroke-width:6;stroke-dasharray:1 16;animation:spdash 1.6s linear infinite}
@keyframes spdash{to{stroke-dashoffset:-34}}
.sp-air{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.sp-air i{position:absolute;width:8px;height:8px;border-radius:50%;background:radial-gradient(#fff,#fff6 40%,transparent 70%);transform:scale(var(--s));animation:spfloat var(--t) ease-in-out var(--w) infinite;opacity:0}
@keyframes spfloat{0%{opacity:0;translate:0 0}30%{opacity:.9}100%{opacity:0;translate:14px -70px}}
.sp-st{position:absolute;transform:translate(-50%,-50%);width:clamp(40px,7vw,74px);height:clamp(40px,7vw,74px);border-radius:50%;border:3px solid #fff9;color:#fff;font:900 clamp(16px,2.6vw,28px) inherit;font-family:inherit;cursor:pointer;display:grid;place-items:center;padding:6px;
 background:radial-gradient(circle at 34% 28%,#fffbe0 0 12%,#ffd84a 30%,#f2a100 75%,#c97800);
 box-shadow:0 7px 0 #9a5a00,0 12px 16px #0007,inset 0 -7px 10px #0003,inset 0 5px 7px #fffa;text-shadow:0 2px 0 #a85f00,0 0 6px #0004;
 animation:spin .5s cubic-bezier(.3,1.6,.5,1) calc(.6s + var(--i)*.06s) both;transition:transform .15s}
@keyframes spin{from{transform:translate(-50%,-50%) scale(0)}}
.sp-st:hover{transform:translate(-50%,-56%) scale(1.06)}.sp-st.press{transform:translate(-50%,-44%) scale(.92);box-shadow:0 2px 0 #9a5a00,0 4px 6px #0007}
.sp-st.done{background:radial-gradient(circle at 34% 28%,#eaffd8 0 12%,#7ed957 32%,#3fa535 75%,#2a7a25);box-shadow:0 7px 0 #1f5c1b,0 12px 16px #0007,inset 0 -7px 10px #0003,inset 0 5px 7px #fffa}
.sp-st.done svg{width:100%;filter:drop-shadow(0 3px 2px #0005)}
.sp-st.lock{background:radial-gradient(circle at 34% 28%,#f4f4f4 0 10%,#b9b6c2 35%,#7d7a88 80%);box-shadow:0 7px 0 #4d4a57,0 12px 16px #0007,inset 0 -7px 10px #0003,inset 0 5px 7px #fff8;color:#ececf2;text-shadow:0 2px 0 #4d4a57}
.sp-st.lock::after{content:"🔒";position:absolute;right:-14%;bottom:-12%;font-size:.8em;filter:drop-shadow(0 2px 1px #0006)}
.sp-st.goal{width:clamp(54px,9.4vw,100px);height:clamp(54px,9.4vw,100px);background:conic-gradient(from 20deg,#ff6b8b,#ffc23a,#7ee06a,#4cc3ff,#b07cff,#ff6b8b);border:4px solid #fff}
.sp-st.goal::before{content:"⭐";position:absolute;top:-34%;font-size:.95em;filter:drop-shadow(0 3px 2px #0006);animation:spbob 2s ease-in-out infinite}
.sp-st.next{z-index:3}.sp-st.next::before{content:"";position:absolute;inset:-14px;border-radius:50%;border:4px solid #fff;animation:spring 1.4s ease-out infinite}
.sp-st.goal.next::before{content:"⭐";inset:auto;border:0}
@keyframes spring{from{transform:scale(.7);opacity:1}to{transform:scale(1.5);opacity:0}}
.sp-st.unlock{animation:spunlock .9s cubic-bezier(.3,1.6,.5,1) both}
@keyframes spunlock{0%{transform:translate(-50%,-50%) scale(.6) rotate(-20deg);filter:brightness(2)}60%{transform:translate(-50%,-50%) scale(1.3) rotate(6deg)}100%{transform:translate(-50%,-50%) scale(1)}}
.sp-st.shake{animation:spshake .4s}
@keyframes spshake{25%{transform:translate(-62%,-50%)}75%{transform:translate(-38%,-50%)}}
.sp-world>.sp-fig{position:absolute;height:21%;width:auto;max-width:none;transform:translate(-100%,-88%);pointer-events:none;z-index:4;filter:drop-shadow(0 8px 6px #0006);animation:spbob 2.4s ease-in-out infinite}
.sp-world>.sp-fig.hop{animation:none}
.sp-shadow{position:absolute;width:6%;height:2.4%;border-radius:50%;background:#0006;filter:blur(3px);transform:translate(-130%,-40%);z-index:2;pointer-events:none}
@keyframes spbob{50%{margin-top:-8px}}
.sp-cnt{margin-inline-start:auto;font-weight:800;background:#fff;border-radius:14px;padding:6px 12px;box-shadow:0 3px 0 #0002}
.sp-level{background:#fff;border-radius:28px;padding:14px;box-shadow:0 6px 0 #0002}
.sp-mission{display:flex;gap:10px;align-items:center;border:0;background:#fff4e0;border-radius:18px;padding:8px 14px;width:100%;text-align:start;font:inherit;font-weight:700;font-size:19px;color:#3a2a55;cursor:pointer}
.sp-mission i svg{width:40px;height:40px;display:block}
.sp-ask{margin:10px 2px;font-size:20px;font-weight:800;color:#3a2a55;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.sp-found{background:#3d7fe0;color:#fff;border-radius:12px;padding:3px 10px;font-size:16px}
.sp-tip{border:0;border-radius:12px;background:#ffcf2e;padding:4px 10px;font:inherit;font-size:16px;cursor:pointer}
.sp-area{position:relative}
.sp-pic{position:relative;border-radius:18px;overflow:hidden;touch-action:manipulation;user-select:none}.sp-pic>img{width:100%;display:block;pointer-events:none}
.sp-ring{position:absolute;width:9%;aspect-ratio:1;transform:translate(-50%,-50%);border:5px solid #ffcf2e;border-radius:50%;box-shadow:0 0 0 3px #3a2a55,0 0 18px #fff;animation:pop .35s}
.sp-ring.miss{border-color:#e53935;box-shadow:none;width:5%}.sp-ring.hint{border-color:#fff;animation:pulse .6s infinite}
.sp-word{position:absolute;transform:translate(-50%,60%);background:#fff;border-radius:10px;padding:2px 8px;font-weight:800;color:#3a2a55;box-shadow:0 2px 0 #0003;white-space:nowrap;font-size:15px}
.df-wrap{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:760px){.df-wrap{grid-template-columns:1fr}}
.zl-n{position:absolute;transform:translate(-50%,-50%);width:34px;height:34px;border-radius:50%;background:#3d7fe0;color:#fff;display:grid;place-items:center;font-size:18px;box-shadow:0 0 0 3px #fff;animation:pop .3s}.zl-n.ok{background:#4caf50}
.zl-ch{justify-content:center;width:100%}
.pz-board{position:relative;aspect-ratio:3/2;border-radius:16px;overflow:hidden;background:#f3ead9;box-shadow:inset 0 0 0 3px #e0d2b6}
.pz-ghost{position:absolute;inset:0;width:100%;height:100%;filter:grayscale(1)}
.pz-slot{position:absolute;box-shadow:inset 0 0 0 1px #c9b896}.pz-slot.full{box-shadow:none;animation:pop .3s}.pz-slot.nope{background:#e5393540}
.pz-board.whole .pz-slot{box-shadow:none}
.pz-tray{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px;padding:10px;background:#fff4e0;border-radius:18px;min-height:60px}
.pz-piece{width:min(var(--pw),calc((100vw - 96px) / 4));border-radius:6px;box-shadow:0 3px 0 #0003,0 0 0 2px #fff;cursor:grab;touch-action:none;transition:box-shadow .15s}
.pz-piece.sel{box-shadow:0 0 0 4px #ffcf2e,0 3px 0 #0003}.pz-piece.drag{z-index:50;position:relative;transition:none;box-shadow:0 10px 20px #0005,0 0 0 4px #ffcf2e}.pz-piece.set{opacity:0;transition:opacity .25s}
.sh-shadow{position:absolute;top:44%;width:22%;transform:translate(-50%,0);cursor:pointer}.sh-shadow img{width:100%;filter:brightness(0) opacity(.75);transition:filter .5s}.sh-shadow.full img{filter:none;animation:pop .4s}
.sh-tray{display:flex;gap:14px;justify-content:center;margin-top:12px;flex-wrap:wrap}
.sh-obj{border:0;background:#fff4e0;border-radius:18px;padding:8px;width:min(28%,170px);cursor:grab;touch-action:none;font:inherit;color:#3a2a55;box-shadow:0 4px 0 #0002}.sh-obj img{width:100%;display:block;pointer-events:none}
.sh-obj.sel{box-shadow:0 0 0 4px #ffcf2e}.sh-obj.drag{z-index:50;position:relative}.sh-obj.used{opacity:.25}
.st-slots{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.st-slot{aspect-ratio:3/2;border:3px dashed #c9b896;border-radius:14px;display:grid;place-items:center;font-size:28px;font-weight:800;color:#c9b896;position:relative;overflow:hidden}
.st-slot.full{border-style:solid;border-color:#ffcf2e}.st-slot img{width:100%;height:100%;object-fit:cover}.st-slot.full bdi{position:absolute;top:4px;inset-inline-start:6px;background:#ffcf2e;color:#3a2a55;border-radius:50%;width:30px;height:30px;font-size:18px;display:grid;place-items:center}
.st-slots.glow .st-slot{animation:pop .5s}
.st-cards{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:12px}.st-card{border:0;padding:0;border-radius:14px;overflow:hidden;cursor:pointer;box-shadow:0 4px 0 #0003}.st-card img{width:100%;display:block}.st-card.used{opacity:.2}
.mm-grid{display:grid;grid-template-columns:repeat(var(--c),1fr);gap:8px;max-width:760px;margin:auto}
.mm-card{border:0;padding:0;background:none;cursor:pointer;perspective:600px;font:inherit}.mm-card small{display:block;font-weight:800;color:#3a2a55;visibility:hidden}.mm-card.up small{visibility:visible}
.mm-in{display:block;position:relative;aspect-ratio:1;transition:transform .4s;transform-style:preserve-3d}.mm-card.up .mm-in{transform:rotateY(180deg)}
.mm-in img{position:absolute;inset:0;width:100%;height:100%;border-radius:12px;backface-visibility:hidden;object-fit:cover;box-shadow:0 3px 0 #0003}.mm-f{transform:rotateY(180deg)}
.mm-card.pair .mm-in{box-shadow:0 0 0 4px #4caf50;border-radius:12px}
.sp-area.alive .sp-pic>img,.sp-area.alive .pz-board,.sp-area.alive .mm-grid,.sp-area.alive .st-slots{animation:spalive 1.6s ease-in-out 2}
@keyframes spalive{30%{transform:scale(1.035) rotate(-.6deg)}60%{transform:scale(1.02) rotate(.5deg)}}
.sp-nutpop{position:absolute;right:10px;top:10px;width:90px;pointer-events:none;animation:nutin 1.6s both}.sp-nutpop img{width:100%}.sp-nutpop svg{position:absolute;width:40px;left:24px;top:-30px;animation:nutdrop 1s .3s both}
@keyframes nutin{0%{opacity:0;transform:scale(.4)}20%{opacity:1;transform:scale(1)}85%{opacity:1}100%{opacity:0}}
@keyframes nutdrop{0%{transform:translateY(-40px)}100%{transform:translateY(60px) scale(.3);opacity:0}}
.sp-win{text-align:center;background:#fff;border-radius:28px;padding:14px;box-shadow:0 6px 0 #0002}.sp-win img{width:100%;border-radius:20px;animation:spalive 2.4s ease-in-out infinite}.sp-win h2{color:#e0661c}
`);

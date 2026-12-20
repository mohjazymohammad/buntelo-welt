/* ================= Welt-Engine: gemeinsame Bausteine der Premium-Welten =================
   1) malenBild(): echtes Ausmalen eines KI-Linienbilds (Tippen füllt die Fläche, Farbe läuft vom Finger aus).
   Online-only (die Offline-Datei behält die SVG-Ausmalbilder). Texte: nur vorhandene Sätze/Knöpfe. */
const W_LINE = { garten: ["img/welt1/ausmalen-1-garten.webp", "img/welt1/ausmalen-2-haus.webp", "img/welt1/ausmalen-3-picknick.webp"] };
/* first picture of this world that is not coloured yet */
const wLine = id => { const L = [].concat(W_LINE[id]), c = (S.cols || {}); return L.find(x => !Object.keys(c["r:" + x] || {}).length) || L[0]; };
const wOk = () => !window.HIMG;

async function malenBild(src) {
  const my = ++run; show("play"); const P = $("#play"); P.innerHTML = "";
  const w = world(cur.world), [lStart, lTipp, lFertig] = w.malen;
  P.append(titlebar("🖍️ " + w.stations.find(s => s.id === "malen").name, leave));
  if (!document.getElementById("wmcss")) document.head.append(el("style", { id: "wmcss" }, `
.wm-wrap{display:flex;gap:14px;align-items:stretch;justify-content:center;flex-wrap:wrap}
.wm-board{position:relative;width:min(100%,calc((100vh - 230px)*1.5));aspect-ratio:3/2;border-radius:24px;overflow:hidden;background:#fff;box-shadow:0 8px 0 #0002;touch-action:none}
.wm-board canvas{position:absolute;inset:0;width:100%;height:100%}
.wm-pal{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;align-content:center}
.wm-pal button{width:clamp(40px,5.4vw,58px);height:clamp(40px,5.4vw,58px);border-radius:50%;border:4px solid #fff;cursor:pointer;
 box-shadow:0 5px 0 #0003,inset 0 -6px 8px #0003,inset 0 5px 7px #fff9;transition:transform .15s}
.wm-pal button.sel{transform:scale(1.18);outline:4px solid #3a2a55;outline-offset:2px}
@media (max-width:900px){.wm-pal{grid-template-columns:repeat(6,1fr)}}
@media (max-height:500px){.wm-board{flex:none}.wm-board,.wm-thumbs~.wm-wrap .wm-board{width:min(100%,calc((100vh - 120px)*1.5))!important}.wm-thumbs{position:fixed;right:8px;top:70px;flex-direction:column;z-index:5;margin:0}.wm-thumbs button{width:62px}.wm-pal{grid-template-columns:repeat(3,1fr)}.wm-pal button{width:34px;height:34px}}
.wm-spark{position:absolute;width:12px;height:12px;border-radius:50%;pointer-events:none;animation:wmsp .7s ease-out forwards}
.wm-thumbs~.wm-wrap .wm-board{width:min(100%,calc((100vh - 330px)*1.5))}
.wm-thumbs{display:flex;gap:12px;justify-content:center;margin:0 0 12px}
.wm-thumbs button{position:relative;width:clamp(78px,10vw,120px);aspect-ratio:3/2;padding:0;border-radius:14px;border:4px solid #fff;background:#fff;overflow:hidden;cursor:pointer;box-shadow:0 5px 0 #0002;opacity:.75;transition:transform .2s,opacity .2s}
.wm-thumbs button img{width:100%;height:100%;object-fit:cover}
.wm-thumbs button.on{opacity:1;transform:scale(1.08);border-color:#ffcf2e}
.wm-thumbs button b{position:absolute;right:4px;top:2px;background:#3fb54a;color:#fff;border-radius:50%;width:24px;height:24px;display:grid;place-items:center;font-size:14px}
@keyframes wmsp{to{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}`));
  const board = el("div", { class: "wm-board" }), pal = el("div", { class: "wm-pal" });
  const wrap = el("div", { class: "wm-wrap" }); wrap.append(board, pal);
  const LL = [].concat(W_LINE[cur.world] || []);
  if (LL.length > 1) { const th = el("div", { class: "wm-thumbs" });
    LL.forEach((x, i) => { const n = Object.keys((S.cols || {})["r:" + x] || {}).length;
      const b = el("button", { class: x === src ? "on" : "", "aria-label": String(i + 1) }, `<img src="${x}" alt="">${n >= 3 ? "<b>✓</b>" : ""}`);
      b.onclick = () => { if (x === src) return; fx("tap"); malenBild(x); }; th.append(b); });
    P.append(th); }
  P.append(wrap);
  const PAL = ["#e53935", "#ff8a1f", "#ffd21f", "#9ccc3c", "#3fb54a", "#2fb7c4", "#2f7df6", "#8e4fd6", "#f06ba8", "#a8693e", "#f7c9a3", "#ffffff"];
  let pen = PAL[0];
  PAL.forEach((c, i) => { const b = el("button", { style: `background:radial-gradient(circle at 35% 30%,#fff8 0 10%,${c} 45%)`, "aria-label": "Farbe" }); if (!i) b.classList.add("sel");
    b.onclick = () => { pen = c; pal.querySelectorAll(".sel").forEach(x => x.classList.remove("sel")); b.classList.add("sel"); fx("tap"); }; pal.append(b); });
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }).catch(() => null);
  if (my !== run) return; if (!img) return colouring(true);
  const W = img.naturalWidth, H = img.naturalHeight, N = W * H;
  const cFill = el("canvas", { width: W, height: H }), cLine = el("canvas", { width: W, height: H });
  board.append(cFill, cLine);
  const fctx = cFill.getContext("2d"), lctx = cLine.getContext("2d");
  /* the lines: dark pixels stay black, everything else becomes transparent */
  lctx.drawImage(img, 0, 0); const ld = lctx.getImageData(0, 0, W, H), wall = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const v = ld.data[i * 4]; const a = Math.max(0, Math.min(255, (190 - v) * 2.2)); wall[i] = v < 150 ? 1 : 0;
    ld.data[i * 4] = ld.data[i * 4 + 1] = ld.data[i * 4 + 2] = 30; ld.data[i * 4 + 3] = a; }
  lctx.putImageData(ld, 0, 0);
  /* label the closed areas once */
  const lab = new Int32Array(N).fill(-1), areas = []; const q = new Int32Array(N);
  for (let s = 0; s < N; s++) { if (wall[s] || lab[s] >= 0) continue; const id = areas.length; let h = 0, t = 0; q[t++] = s; lab[s] = id; let sx = 0, sy = 0;
    while (h < t) { const p = q[h++], x = p % W; sx += x; sy += (p / W) | 0;
      if (x > 0 && !wall[p - 1] && lab[p - 1] < 0) { lab[p - 1] = id; q[t++] = p - 1; }
      if (x < W - 1 && !wall[p + 1] && lab[p + 1] < 0) { lab[p + 1] = id; q[t++] = p + 1; }
      if (p >= W && !wall[p - W] && lab[p - W] < 0) { lab[p - W] = id; q[t++] = p - W; }
      if (p < N - W && !wall[p + W] && lab[p + W] < 0) { lab[p + W] = id; q[t++] = p + W; } }
    areas.push({ px: q.slice(0, t), n: t }); }
  const fd = fctx.createImageData(W, H); for (let i = 0; i < N * 4; i++) fd.data[i] = 255;
  const key = "r:" + src; S.cols = S.cols || {}; const store = S.cols[key] = S.cols[key] || {};
  const rgb = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const paintArea = (id, c, from) => {          /* colour runs out from the finger, with a soft light from above */
    const A = areas[id]; if (!A) return; const [r, g, b] = rgb(c), px = A.px;
    const put1 = p => { const y = (p / W) | 0, sh = .9 + .1 * (1 - y / H), o = p * 4;
      fd.data[o] = Math.min(255, r * sh + 12); fd.data[o + 1] = Math.min(255, g * sh + 12); fd.data[o + 2] = Math.min(255, b * sh + 12); };
    if (!from) { for (let k = 0; k < px.length; k++) put1(px[k]); return; }
    const d = new Float32Array(px.length); let mx = 1;
    for (let k = 0; k < px.length; k++) { const p = px[k], v = Math.hypot(p % W - from.x, ((p / W) | 0) - from.y); d[k] = v; if (v > mx) mx = v; }
    const steps = 12; let k = 0;
    const tick = () => { if (my !== run) return; const lo = mx * k / steps, hi = mx * (k + 1) / steps;
      for (let j = 0; j < px.length; j++) if (d[j] > lo - (k ? 0 : 1) && d[j] <= hi) put1(px[j]);
      fctx.putImageData(fd, 0, 0); if (++k < steps) requestAnimationFrame(tick); };
    tick(); };
  Object.entries(store).forEach(([id, c]) => paintArea(+id, c)); fctx.putImageData(fd, 0, 0);
  const history = [];
  board.addEventListener("pointerdown", e => {
    const r = board.getBoundingClientRect(), x = Math.round((e.clientX - r.left) / r.width * W), y = Math.round((e.clientY - r.top) / r.height * H);
    let p = y * W + x, id = lab[p];
    for (let d = 1; id < 0 && d < 8; d++) for (const o of [d, -d, d * W, -d * W]) { const v = lab[p + o]; if (v >= 0) { id = v; break; } }
    if (id < 0 || areas[id].n < 30) return;
    history.push([id, store[id]]); store[id] = pen; save(); fx("tap"); paintArea(id, pen, { x, y });
    for (let i = 0; i < 10; i++) { const s = el("i", { class: "wm-spark", style: `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;background:${pen};--x:${(Math.random() - .5) * 120}px;--y:${(Math.random() - .5) * 120}px` }); board.append(s); setTimeout(() => s.remove(), 750); }
  });
  const redraw = () => { for (let i = 0; i < N * 4; i++) fd.data[i] = 255; Object.entries(store).forEach(([id, c]) => paintArea(+id, c)); fctx.putImageData(fd, 0, 0); };
  const ctr = el("div", { class: "controls" });
  const undo = el("button", {}, "↶ Zurück"), clear = el("button", {}, "🧽 Neu"), pr = el("button", {}, "🖨️ Ausdrucken"), dl = el("button", {}, "💾 Speichern"), done = el("button", { class: "big" }, "✓ Fertig");
  undo.onclick = () => { const h = history.pop(); if (!h) return; if (h[1]) store[h[0]] = h[1]; else delete store[h[0]]; save(); redraw(); };
  clear.onclick = () => { S.cols[key] = {}; save(); malenBild(src); };
  pr.onclick = () => { $("#print").innerHTML = `<h2>${w.name} – Ausmalbild</h2><img src="${src}" alt="" style="width:100%"><p>${w.print} · Buntelo-Welt</p>`; setTimeout(() => window.print(), 300); };
  dl.onclick = () => { const c = el("canvas", { width: W, height: H }), x = c.getContext("2d"); x.drawImage(cFill, 0, 0); x.drawImage(cLine, 0, 0);
    const a = document.createElement("a"); a.download = "Buntelo-" + w.name.replace(/\s+/g, "-") + ".png"; a.href = c.toDataURL("image/png"); a.click(); };
  done.onclick = () => { if (Object.keys(store).length < 3) { say(lTipp); return; } say(lFertig).then(finishStation); };
  ctr.append(undo, clear, pr, dl, done); P.append(ctr);
  say(Object.keys(store).length ? lTipp : lStart);
}

/* 2) Kino-Geschichte: ganzseitige Filmbilder mit Kamerafahrt, Untertitel und schwebenden Wahlkarten */
function kinoBuch(title) {
  const my = ++run; show("play"); const P = $("#play"); P.innerHTML = "";
  P.append(titlebar(title, leave));
  if (!document.getElementById("wkcss")) document.head.append(el("style", { id: "wkcss" }, `
.wk{position:relative;width:min(100%,calc((100vh - 170px)*1.5));margin:0 auto;aspect-ratio:3/2;border-radius:24px;overflow:hidden;background:#1d1430;box-shadow:0 8px 0 #0002}
.wk .shot{position:absolute;inset:-4%;background-size:cover;background-position:center;opacity:0;transition:opacity .9s ease}
.wk .shot.on{opacity:1}.wk .shot.on.kb1{animation:wkb1 16s ease-in-out infinite alternate}.wk .shot.on.kb2{animation:wkb2 16s ease-in-out infinite alternate}
@keyframes wkb1{from{transform:scale(1) translate(0,0)}to{transform:scale(1.1) translate(-2%,-1.5%)}}
@keyframes wkb2{from{transform:scale(1.1) translate(2%,1%)}to{transform:scale(1) translate(0,0)}}
.wk .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 40%,transparent 60%,#0006)}
.wk .sub{position:absolute;left:4%;right:4%;bottom:4%;display:flex;gap:12px;align-items:center;padding:12px 18px;border-radius:20px;
 background:#fffffff0;color:#3a2a55;font-weight:800;font-size:clamp(11px,1.9vw,22px);box-shadow:0 6px 20px #0004;animation:wkup .6s cubic-bezier(.2,1.4,.4,1)}
.wk .sub button{flex:none;width:46px;height:46px;border-radius:50%;border:0;background:#ffcf2e;font-size:20px;cursor:pointer;box-shadow:0 4px 0 #c9971d}
@keyframes wkup{from{transform:translateY(40px);opacity:0}}
.wk .chs{position:absolute;right:3%;top:5%;bottom:20%;display:flex;flex-direction:column;justify-content:center;gap:3%}
.wk .ch{height:clamp(44px,24%,190px);aspect-ratio:1;border-radius:26px;border:5px solid #fff;background:#ffffffd9;cursor:pointer;padding:8px;display:grid;place-items:center;
 box-shadow:0 10px 0 #0003,0 14px 24px #0005;animation:wkbob 2.6s ease-in-out infinite;animation-delay:calc(var(--i)*.3s)}
.wk .ch img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 6px #0004)}
.wk .ch.photo{padding:0;overflow:hidden}.wk .ch.photo img{object-fit:cover}
.wk .ch:hover{transform:scale(1.07)}
@keyframes wkbob{50%{transform:translateY(-12px) rotate(1.5deg)}}
.wk .ch.go{animation:wkgo .7s ease-in forwards}
@keyframes wkgo{to{transform:translate(var(--tx),var(--ty)) scale(.2) rotate(30deg);opacity:0}}
.wk .ch.no{animation:shake .4s}
.wk .next{position:absolute;right:4%;top:6%;width:70px;height:70px;border-radius:50%;border:0;background:#ffcf2e;font-size:30px;cursor:pointer;box-shadow:0 6px 0 #c9971d;animation:pulse 1.2s infinite}
.wk .spk{position:absolute;width:10px;height:10px;border-radius:50%;background:#fff;pointer-events:none;animation:wmsp 1s ease-out forwards}`));
  const box = el("div", { class: "wk" }); P.append(box);
  let flip = 0, cur0 = null;
  const page = (src, id, choices) => {
    if (my !== run) return;
    const sh = el("div", { class: "shot kb" + (1 + (flip++ % 2)), style: `background-image:url('${src}')` });
    box.querySelectorAll(".sub,.chs,.next").forEach(x => x.remove());
    box.append(sh); requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.add("on")));
    if (cur0) { const old = cur0; setTimeout(() => old.remove(), 1000); } cur0 = sh;
    if (!box.querySelector(".vig")) box.append(el("div", { class: "vig" })); else box.append(box.querySelector(".vig"));
    const sub = el("div", { class: "sub" }, `<button aria-label="Vorlesen">🔊</button><span>${LINES[id]}</span>`);
    sub.querySelector("button").onclick = () => say(id); box.append(sub);
    const chs = el("div", { class: "chs" });
    choices.forEach(([label, img, fn, photo], i) => {
      if (!img) { const n = el("button", { class: "next", "aria-label": label }, "▶"); n.onclick = () => { fx("tap"); fn(); }; box.append(n); return; }
      const b = el("button", { class: "ch" + (photo ? " photo" : ""), style: `--i:${i}`, "aria-label": label }, `<img src="${img}" alt="">`);
      b.onclick = () => { fx("tap"); const r = b.getBoundingClientRect(), R = box.getBoundingClientRect();
        b.style.setProperty("--tx", (R.left + R.width * .5 - r.left - r.width / 2) + "px"); b.style.setProperty("--ty", (R.top + R.height * .62 - r.top - r.height / 2) + "px");
        for (let k = 0; k < 12; k++) { const s = el("i", { class: "spk", style: `left:${r.left - R.left + r.width / 2}px;top:${r.top - R.top + r.height / 2}px;--x:${(Math.random() - .5) * 160}px;--y:${(Math.random() - .5) * 160}px` }); box.append(s); setTimeout(() => s.remove(), 1000); }
        b.classList.add("go"); setTimeout(() => fn(b), 650); };
      chs.append(b); });
    if (chs.children.length) box.append(chs);
    say(id);
  };
  return page;
}
function gartenStory() {                   /* Garten: Tropfis Farben-Picknick als Kino-Geschichte (gleiche Sätze) */
  const page = kinoBuch("📖 Tropfis Farben-Picknick"), G = n => "img/garten/" + n + ".webp", S1 = n => "img/welt1/geschichte/geschichte-" + n + ".webp";
  let pack = "";
  const p1 = () => page(S1("1-start"), "s1", [["Erdbeere", G("rot-erdbeere"), () => { pack = "erdbeere"; p2(); }], ["Banane", G("gelb-banane"), () => { pack = "banane"; p2(); }], ["Apfel", G("gruen-apfel"), () => { pack = "apfel"; p2(); }]]);
  const p2 = () => page(S1({erdbeere:"2-erdbeere",banane:"3-banane",apfel:"4-apfel"}[pack]), "s2_" + pack, [["blaue Brücke", G("bruecke-blau"), () => p3("blau"), true], ["rote Brücke", G("bruecke-rot"), () => p3("rot"), true]]);
  const p3 = c => page(S1(c == "blau" ? "5-bruecke-blau" : "6-bruecke-rot"), "s3_" + c, [["weiter", null, p4]]);
  const p4 = () => page(S1("7-picknick"), "s4", [["Ende", null, () => say("s_ende").then(finishStation)]]);
  p1();
}

/* ================= 4) weltHub(): die Welt als interaktive Spielkarte =================
   Gemaltes Insel-Bild + lebendige Ebenen: Kamera-Einflug, Wolkenschatten, glitzernder Wasserfall,
   Schmetterling, Stationen als „lebende“ Ausschnitte des Bildes (leuchten, atmen, heben sich),
   Leuchtspur aus bunten Pfotenabdrücken von Station zu Station, Nuss-Leiste, Ziel leuchtet am Ende.
   Texte: nur vorhandene (Stationsnamen, Begrüßung). */
const W_HUB = {
  garten: {
    bg: "img/welt1/insel.webp", ratio: 1.5, intro: "videos/w1-willkommen.mp4",
    /* Station: Bildausschnitt [x,y,b,h] in %, Marker [x,y] in % */
    st: {
      film:  { box: [5, 57, 23, 25], pin: [17, 59] },
      spiel: { box: [25.5, 33, 19, 21], pin: [37, 37.5] },
      malen: { box: [68, 27.5, 16, 21], pin: [80, 35] },
      story: { box: [63.5, 9.5, 22, 17], pin: [66.5, 15] }
    },
    goal: { box: [74, 0, 16, 17] },
    /* Mila als weicher Bildausschnitt (atmet), Tuti als freie Figur, die die Spur entlang hüpft */
    mila: { img: "img/welt1/insel-mila.webp", box: [25.26, 57.81, 13.8, 29.1], say: "f_mila" },
    pet: { img: "img/welt1/insel-tuti.webp", h: 13.96, y0: 83.1, yFar: 16, sFar: .55 },
    trail: [[[39.6, 83.1], [44, 85], [47, 84], [48.5, 77], [46, 71], [43, 68], [45.5, 63], [48.5, 59], [47, 56], [41.7, 52]],
            [[41.7, 52], [45, 54], [47.5, 49], [48.5, 44.5], [50, 41], [56, 38.5], [62, 41], [66, 45], [69.5, 46]],
            [[69.5, 46], [74, 44], [79, 38], [81, 31], [84, 26], [87.5, 21], [89, 17], [88, 16]],
            [[88, 16], [85, 12], [82, 10.5]]],
    water: "polygon(56% 44%,66% 44%,66% 52%,78% 58%,84% 62%,84% 76%,72% 78%,60% 74%,56% 62%)",
    fly: "img/garten/blau-schmetterling.webp", sun: [86, 0], start: [30, 75]
  }
};
const PAWC = ["#e53935", "#ffd21f", "#2f7df6", "#3fb54a"];
const PAWN = {"#e53935":"rot","#ffd21f":"gelb","#2f7df6":"blau","#3fb54a":"gruen"};
const pawSVG = c => `<img src="img/welt1/figur/pfote-${PAWN[c]||"rot"}.webp" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain">`;
function weltHub(w) {
  const H = W_HUB[w.id], my = ++run, IMG = `url(${H.bg})`;
  if (!document.getElementById("whcss")) document.head.append(el("style", { id: "whcss" }, `
.whw{position:relative}.whw .blur{display:none}
.wh{position:relative;width:min(100%,calc((100vh - 190px)*1.5));margin:0 auto;aspect-ratio:3/2;border-radius:28px;overflow:hidden;container-type:inline-size;
 box-shadow:0 24px 60px -24px #2a4a2aaa,0 0 0 6px #fff;background:#9fd3f0;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.wh .cam{position:absolute;inset:0;transform-origin:var(--ox) var(--oy);animation:whcam 2.6s cubic-bezier(.25,.7,.1,1) both}
@keyframes whcam{from{transform:scale(1.55)}to{transform:none}}
.wh .bg{position:absolute;inset:0;background-size:100% 100%;background-repeat:no-repeat}
.wh .shade{position:absolute;inset:-20%;pointer-events:none;mix-blend-mode:multiply;opacity:.22;
 background:radial-gradient(18% 12% at 20% 40%,#2a4060,#0000 70%),radial-gradient(22% 14% at 70% 70%,#2a4060,#0000 70%),radial-gradient(16% 10% at 45% 15%,#2a4060,#0000 70%);
 animation:whsh 38s linear infinite}
@keyframes whsh{from{transform:translateX(-18%)}to{transform:translateX(18%)}}
.wh .rays{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;opacity:.45;
 background:repeating-conic-gradient(from 180deg at var(--sx) var(--sy),#fff0 0deg,#fff7 3deg,#fff0 7deg,#fff0 15deg);
 -webkit-mask:radial-gradient(ellipse 70% 80% at var(--sx) var(--sy),#000 5%,#0000 70%);mask:radial-gradient(ellipse 70% 80% at var(--sx) var(--sy),#000 5%,#0000 70%);animation:whray 8s ease-in-out infinite alternate}
@keyframes whray{from{opacity:.25}to{opacity:.6}}
.wh .water{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;opacity:.55;
 background:repeating-linear-gradient(172deg,#fff0 0 1.4cqw,#ffffffb0 1.5cqw,#fff0 2.1cqw);background-size:100% 6cqw;animation:whwa 1.1s linear infinite}
@keyframes whwa{to{background-position:0 6cqw}}
.wh canvas.fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.wh .stn,.wh .chr{all:unset;position:absolute;cursor:pointer;z-index:3;-webkit-tap-highlight-color:transparent}.wh .stn:focus-visible{outline:.4cqw dashed #fff;outline-offset:.4cqw}
.wh .stn .lift{position:absolute;inset:0;background-repeat:no-repeat;background-size:var(--bs);background-position:var(--bp);
 -webkit-mask:radial-gradient(closest-side,#000 72%,#0000);mask:radial-gradient(closest-side,#000 72%,#0000);transform-origin:50% 85%;transition:transform .25s,filter .25s}
.wh .stn .halo{position:absolute;inset:-10%;border-radius:50%;pointer-events:none;mix-blend-mode:screen;opacity:0;
 background:radial-gradient(closest-side,#fff6c0 0,#ffd75a99 35%,#ffb30000 70%)}
.wh .stn.next .halo{animation:whha 1.8s ease-in-out infinite}
.wh .stn.next .lift{animation:whli 1.8s ease-in-out infinite}
@keyframes whha{0%,100%{opacity:.35;transform:scale(.92)}50%{opacity:.95;transform:scale(1.05)}}
@keyframes whli{0%,100%{transform:none;filter:none}50%{transform:translateY(-2%) scale(1.05);filter:brightness(1.12) saturate(1.15)}}
.wh .stn:hover .lift,.wh .stn:focus-visible .lift{transform:translateY(-3%) scale(1.07);filter:brightness(1.12) saturate(1.2)}
.wh .stn.press .lift{transform:scale(.94);filter:brightness(1.25)}
.wh .pin{position:absolute;z-index:6;transform:translate(-50%,-100%);pointer-events:none;width:5.4cqw;animation:whpin .6s cubic-bezier(.2,.9,.3,1.4) both}
@keyframes whpin{from{opacity:0;transform:translate(-50%,-160%) scale(.3)}}
.wh .pin b{display:grid;place-items:center;width:5.4cqw;height:5.4cqw;border-radius:50% 50% 50% 0;transform:rotate(-45deg);
 background:radial-gradient(circle at 35% 30%,#fff7d6,#ffc93c 45%,#e08a00);box-shadow:0 .5cqw 0 #a65a00,0 1cqw 1.6cqw #4a2a0066;border:.45cqw solid #fff}
.wh .pin b span{transform:rotate(45deg);font-size:2.6cqw;line-height:1}
.wh .pin.next{animation:whpin .6s cubic-bezier(.2,.9,.3,1.4) both,whbo .9s .6s ease-in-out infinite alternate}
@keyframes whbo{to{translate:0 -1.4cqw}}
.wh .pin.done b{background:radial-gradient(circle at 35% 30%,#d9ffc9,#5fd35a 45%,#228a2a);box-shadow:0 .5cqw 0 #16601b,0 1cqw 1.6cqw #0a2a0a66}
.wh .pin .rb{position:absolute;left:50%;top:100%;margin-top:1.4cqw;transform:translateX(-50%);white-space:nowrap;padding:.4cqw 1.2cqw;border-radius:1.2cqw;
 font-family:inherit;font-weight:800;font-size:clamp(9px,1.45cqw,18px);color:#4a2a10;background:#fffbea;box-shadow:0 .35cqw 0 #c99a4a;opacity:0;transition:opacity .2s}
.wh .pin.next .rb,.wh.lbl .pin .rb{opacity:1}
.wh svg.trail{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;overflow:visible}
.wh .paw{position:absolute;width:2.6cqw;height:2.6cqw;margin:-1.3cqw;z-index:2;pointer-events:none;filter:drop-shadow(0 .2cqw .2cqw #5a2e0066);animation:whpaw .45s cubic-bezier(.2,.9,.3,1.5) both}
@keyframes whpaw{from{opacity:0;transform:scale(2.2) rotate(var(--r))}to{opacity:1;transform:rotate(var(--r))}}
.wh .mila,.wh .tuti{position:absolute;z-index:4;cursor:pointer;-webkit-tap-highlight-color:transparent}
.wh .mila{background-size:100% 100%;transform-origin:50% 95%;animation:whbr 3.4s ease-in-out infinite}
.wh .tuti{transform:translate(-50%,-100%);width:auto}
.wh .tuti img{display:block;height:100%;transform-origin:50% 100%;animation:whbr 2.2s ease-in-out infinite;filter:drop-shadow(0 .4cqw .3cqw #2a4a1a66)}
.wh .tuti.hop img{animation:none}
.wh .tuti i{position:absolute;left:50%;bottom:-.5cqw;width:70%;height:1.6cqw;transform:translateX(-50%);border-radius:50%;background:radial-gradient(#1e3a1066,#0000 70%)}
@keyframes whbr{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,.985)}}
.wh .goal{position:absolute;pointer-events:none;z-index:2;border-radius:50%}
.wh .goal.win{background:radial-gradient(closest-side,#fff8c8cc,#ffd54a66 45%,#ffb30000);mix-blend-mode:screen;animation:whha 1.4s ease-in-out infinite}
.wh .fly{position:absolute;width:4.2cqw;cursor:pointer;z-index:5}.wh .fly img{width:100%;animation:whfl .22s ease-in-out infinite alternate}
@keyframes whfl{to{transform:scaleX(.5)}}
.wh .bur{position:absolute;width:2.6cqw;height:2.6cqw;margin:-1.3cqw;pointer-events:none;z-index:9;animation:whbu 1s cubic-bezier(.15,.8,.35,1) forwards;background:currentColor;filter:drop-shadow(0 0 .6cqw #fff);
 clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}
@keyframes whbu{0%{transform:scale(.3)}30%{opacity:1}to{transform:translate(var(--x),var(--y)) scale(.4) rotate(160deg);opacity:0}}
.wh .nuts{position:absolute;right:2cqw;bottom:2cqw;display:flex;gap:.8cqw;padding:.9cqw 1.4cqw;border-radius:4cqw;z-index:7;
 background:linear-gradient(#a8622c,#7a3f17);border:.4cqw solid #ffd98f;box-shadow:0 .5cqw 1cqw #3a1e0077}
.wh .nuts span{width:3.6cqw;height:3.6cqw;display:grid;place-items:center}.wh .nuts svg{width:100%;height:100%}
.wh .nuts .no{filter:grayscale(1) brightness(.45);opacity:.8}.wh .nuts .pop{animation:whnp .8s cubic-bezier(.2,.9,.3,1.6) both}
@keyframes whnp{0%{transform:scale(0) rotate(-90deg)}100%{transform:none}}
.wh .whback{position:absolute;left:1.8cqw;top:1.8cqw;z-index:8;width:clamp(40px,6cqw,64px);height:clamp(40px,6cqw,64px);border:.35cqw solid #fff;border-radius:50%;
 background:radial-gradient(circle at 35% 30%,#ffd9a8,#d9822b);color:#fff;font-size:clamp(18px,3cqw,32px);box-shadow:0 .5cqw 0 #8a4a10;cursor:pointer;display:none}
@media (max-height:560px) and (orientation:landscape){.whw{position:fixed;inset:0;z-index:50;background:#3a5a2a;display:grid;place-items:center;overflow:hidden}
 .whw .blur{display:block;position:absolute;inset:-5%;background:center/cover;filter:blur(18px) brightness(.8)}
 .wh{width:auto;height:100vh;max-width:100vw;border-radius:0;box-shadow:0 0 40px #0008}.wh .whback{display:block}}
@container (max-width:520px){.wh .pin .rb{display:none}}
@media (prefers-reduced-motion:reduce){.wh *{animation:none!important}}`));
  cur.world = w.id; S.last = { k: "w", id: w.id }; save(); show("world");
  const W = $("#world"); W.innerHTML = ""; W.append(titlebar(w.icon + " " + w.name, home));
  const box = el("div", { class: "wh" }), wrapO = el("div", { class: "whw" }, `<div class="blur" style="background-image:${IMG}"></div>`);
  wrapO.append(box); W.append(wrapO);
  if (H.intro && wOk() && !(S.intro || {})[w.id]) { S.intro = S.intro || {}; S.intro[w.id] = 1; save(); setTimeout(() => my === run && gfVideo(box, H.intro, () => my === run && document.body.contains(box)), 300); }
  const cam = el("div", { class: "cam", style: `--ox:${H.start[0]}%;--oy:${H.start[1]}%` }); box.append(cam);
  cam.append(el("div", { class: "bg", style: `background-image:${IMG}` }), el("div", { class: "water", style: `clip-path:${H.water}` }), el("div", { class: "shade" }),
    el("div", { class: "rays", style: `--sx:${H.sun[0]}%;--sy:${H.sun[1]}%` }));
  const fxc = el("canvas", { class: "fx" }); cam.append(fxc);
  const bk = el("button", { class: "whback", "aria-label": "Zurück" }, "↩"); bk.onclick = () => { fx("tap"); home(); }; box.append(bk);
  const burst = (x, y, cols, n = 18) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = 5 + Math.random() * 9;
    const b = el("i", { class: "bur", style: `left:${x}%;top:${y}%;color:${cols[i % cols.length]};--x:${Math.cos(a) * r}cqw;--y:${Math.sin(a) * r}cqw` }); cam.append(b); setTimeout(() => b.remove(), 1050); } };
  /* Fortschritt */
  const doneN = w.stations.filter(s => isDone(w.id, s.id)).length;
  S.hubSeen = S.hubSeen || {}; const seen = Math.min(S.hubSeen[w.id] || 0, doneN); S.hubSeen[w.id] = doneN; save();
  const next = w.stations.find(s => !isDone(w.id, s.id));
  /* Ziel */
  const gb = H.goal.box; cam.append(el("div", { class: "goal" + (doneN === w.stations.length ? " win" : ""), style: `left:${gb[0]}%;top:${gb[1]}%;width:${gb[2]}%;height:${gb[3]}%` }));
  /* Stationen: lebende Bildausschnitte + Pins */
  w.stations.forEach((s, i) => {
    const c = H.st[s.id]; if (!c) return; const [x, y, bw, bh] = c.box, done = isDone(w.id, s.id);
    const b = el("button", { class: "stn" + (s === next ? " next" : ""), style: `left:${x}%;top:${y}%;width:${bw}%;height:${bh}%`, "aria-label": s.name },
      `<i class="halo"></i><i class="lift" style="background-image:${IMG};--bs:${10000 / bw}% ${10000 / bh}%;--bp:${x / (100 - bw) * 100}% ${y / (100 - bh) * 100}%"></i>`);
    const go = () => { fx("tap"); b.classList.add("press"); burst(c.pin[0], c.pin[1] + 6, ["#fff3c4", "#ffd21f", "#ff8a5c", "#fff"]);
      cur = { world: w.id, station: s.id, from: "world" }; setTimeout(() => { if (my === run) s.run(); }, 380); };
    b.onclick = go; cam.append(b);
    const pin = el("div", { class: "pin" + (done ? " done" : s === next ? " next" : ""), style: `left:${c.pin[0]}%;top:${c.pin[1]}%;animation-delay:${1.6 + i * .18}s` },
      `<b><span>${done ? "✓" : s.icon}</span></b><span class="rb">${s.name}</span>`);
    cam.append(pin);
  });
  /* Mila (weicher Ausschnitt) */
  const mb = H.mila.box, mila = el("div", { class: "mila", style: `left:${mb[0]}%;top:${mb[1]}%;width:${mb[2]}%;height:${mb[3]}%;background-image:url(${H.mila.img})`, role: "button", "aria-label": "Mila" });
  mila.onclick = () => { fx("tap"); burst(mb[0] + mb[2] / 2, mb[1] + mb[3] * .3, ["#fff3c4", "#ff9ec4", "#fff"]); say(H.mila.say); }; cam.append(mila);
  /* Pfotenspur + Tuti: geschaffte Wege liegen schon da, ein neu geschaffter Weg wird von Tuti gehüpft */
  const along = (pts, step) => { const out = []; let need = 0;
    for (let k = 1; k < pts.length; k++) { const [x1, y1] = pts[k - 1], [x2, y2] = pts[k], d = Math.hypot((x2 - x1) * 1.5, y2 - y1);
      let t = need; for (; t <= d; t += step) out.push([x1 + (x2 - x1) * t / d, y1 + (y2 - y1) * t / d, Math.atan2(y2 - y1, (x2 - x1) * 1.5) * 57.3 + 90]); need = t - d; }
    const L = pts[pts.length - 1]; out.push([L[0], L[1], out.length ? out[out.length - 1][2] : 0]); return out; };
  let pawN = 0;
  const dropPaw = (x, y, r, delay = 0) => { const side = pawN++ % 2 ? 1 : -1, a = (r - 90) / 57.3 + 1.57;
    cam.append(el("i", { class: "paw", style: `left:${x + Math.cos(a) * .7 * side}%;top:${y + Math.sin(a) * 1.1 * side}%;--r:${r}deg;animation-delay:${delay}s` }, pawSVG(PAWC[pawN % 4]))); };
  const nSeg = Math.min(H.trail.length, w.stations.length);
  for (let k = 0; k < Math.min(seen, nSeg); k++) along(H.trail[k], 3.4).forEach(([x, y, r]) => dropPaw(x, y, r));
  const scaleAt = y => { const P = H.pet; return P.sFar + (1 - P.sFar) * Math.max(0, Math.min(1, (y - P.yFar) / (P.y0 - P.yFar))); };
  const startAt = seen ? H.trail[Math.min(seen, nSeg) - 1].slice(-1)[0] : H.trail[0][0];
  const tuti = el("div", { class: "tuti", role: "button", "aria-label": "Tuti" }, `<i></i><img src="${H.pet.img}" alt="" draggable="false">`);
  let tx = startAt[0], ty = startAt[1], face = 1;
  const place = (x, y, lift = 0, sx = 1, sy = 1) => { const sc = scaleAt(y); tuti.style.left = x + "%"; tuti.style.top = y + "%"; tuti.style.height = H.pet.h * sc + "%";
    tuti.firstElementChild.style.opacity = 1 - lift * .6; tuti.lastElementChild.style.transform = `translateY(${-lift * 100}%) scale(${sx * face},${sy})`; };
  place(tx, ty); cam.append(tuti);
  /* pose rig: Tuti sits, hops along the trail, cheers on arrival, waves when tapped, naps when left alone */
  const PO = n => "img/welt1/figur/tuti-" + n + ".webp", pImg = tuti.lastElementChild;
  ["01-sitzt", "02-steht", "06-springt", "07-jubelt", "11-schlaeft", "12-winkt"].forEach(n => { const i = new Image(); i.src = PO(n); });
  let idleT = 0, nap = 0;
  const pose = (n, back = 0) => { pImg.src = PO(n); clearTimeout(idleT); clearTimeout(nap);
    if (back) idleT = setTimeout(() => { if (my === run && !tuti.classList.contains("hop")) rest(); }, back); };
  const rest = () => { pose("01-sitzt"); nap = setTimeout(() => { if (my === run && !tuti.classList.contains("hop")) pImg.src = PO("11-schlaeft"); }, 22000); };
  const wink = () => { if (my !== run || tuti.classList.contains("hop")) return; pose("12-winkt", 1800); setTimeout(wink, 9000 + Math.random() * 6000); };
  rest(); setTimeout(wink, 3500);
  const sleep_ = ms => new Promise(r => setTimeout(r, ms));
  const hop = async (x, y, r, dur = 300) => { const x0 = tx, y0 = ty; if (Math.abs(x - x0) > .3) face = x > x0 ? -1 : 1; const t0 = performance.now();
    await new Promise(ok => { const f = now => { if (my !== run) return ok(); const t = Math.min(1, (now - t0) / dur), e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      tx = x0 + (x - x0) * e; ty = y0 + (y - y0) * e; const h = Math.sin(Math.PI * t) * .55, sq = t < .15 ? 1 - t * 1.2 : t > .85 ? 1 - (1 - t) * 1.2 : 1;
      place(tx, ty, h, 2 - sq, sq); t < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
    if (r !== null) dropPaw(x, y, r); };
  tuti.onclick = async e => { e.stopPropagation(); if (tuti.classList.contains("hop")) return; fx("tap"); burst(tx, ty - H.pet.h * scaleAt(ty) * .6, PAWC);
    pose("12-winkt"); tuti.classList.add("hop"); await hop(tx, ty, null, 380); tuti.classList.remove("hop"); place(tx, ty); pose("12-winkt", 2200); say(w.hello); };
  let tl = 2.6;
  if (doneN > seen) setTimeout(async () => { if (my !== run) return; tuti.classList.add("hop");
    for (let k = seen; k < Math.min(doneN, nSeg); k++) { let j = 0;
      for (const [x, y, r] of along(H.trail[k], 3.4).slice(1)) { if (my !== run) return; pImg.src = PO(j++ % 2 ? "02-steht" : "06-springt"); await hop(x, y, r); }
      pose("07-jubelt"); await sleep_(650); }
    tuti.classList.remove("hop"); place(tx, ty); burst(tx, ty - 8, PAWC, 22); pose("07-jubelt", doneN >= w.stations.length ? 4000 : 1600); }, tl * 1000);
  const hopTime = () => { let n = 0; for (let k = seen; k < Math.min(doneN, nSeg); k++) n += along(H.trail[k], 3.4).length - 1; return n * .3 + (doneN - seen) * .65; };
  tl += doneN > seen ? hopTime() : 0;
  /* Nuss-Leiste */
  const nuts = el("div", { class: "nuts" }); box.append(nuts);
  w.stations.forEach((s, i) => { const d = isDone(w.id, s.id), sp = el("span", { class: d ? (i >= seen ? "pop" : "") : "no", style: d && i >= seen ? `animation-delay:${tl + .1 * i}s` : "" }, nutSVG()); nuts.append(sp); });
  if (doneN > seen) setTimeout(() => { if (my === run) { fx("ok"); if (doneN === w.stations.length) burst(gb[0] + gb[2] / 2, gb[1] + gb[3] / 2, ["#ffd21f", "#fff", "#ff8a5c", "#3fb54a"], 30); } }, tl * 1000);
  /* Schmetterling + Glitzern im Wasserfall + Sonnenstaub */
  const fly = el("div", { class: "fly" }, `<img src="${H.fly}" alt="" draggable="false">`); cam.append(fly);
  const path = () => { const y0 = 30 + Math.random() * 25; return [[-6, y0], [25, y0 - 15], [50, y0 + 10], [78, y0 - 12], [106, y0]]; };
  let fp = path(), ft = 0;
  fly.onclick = e => { e.stopPropagation(); fx("tap"); const r = fly.getBoundingClientRect(), R = box.getBoundingClientRect();
    burst((r.left + r.width / 2 - R.left) / R.width * 100, (r.top + r.height / 2 - R.top) / R.height * 100, ["#2f7df6", "#8fd3ff", "#fff"], 12); ft = Math.min(ft + .12, .99); };
  const g = fxc.getContext("2d"); let P = [];
  const fit = () => { const d = Math.min(2, devicePixelRatio); fxc.width = box.clientWidth * d; fxc.height = box.clientHeight * d;
    P = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: .4 + Math.random() * 1.4, v: .0002 + Math.random() * .0005, p: Math.random() * 6.28 })); };
  fit(); const ro = new ResizeObserver(fit); ro.observe(box);
  const bez = (t, p) => { let q = p.map(a => a.slice()); while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * t, q[i][1] + (b[1] - q[i][1]) * t]); return q[0]; };
  let last = performance.now();
  const loop = now => {
    if (my !== run || !box.isConnected) { ro.disconnect(); return; }
    const dt = Math.min(50, now - last); last = now; const Wd = fxc.width, Hd = fxc.height; g.clearRect(0, 0, Wd, Hd);
    P.forEach(o => { o.y -= o.v * dt * .3; o.x += Math.sin(now / 1800 + o.p) * .0002 * dt; if (o.y < -.02) { o.y = 1.02; o.x = Math.random(); }
      g.globalAlpha = (.25 + .5 * Math.sin(now / 600 + o.p) ** 2); g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(o.x * Wd, o.y * Hd, o.r * Wd / 700, 0, 6.28); g.fill(); });
    ft += dt / 16000; if (ft > 1) { ft = 0; fp = path(); }
    const [x, y] = bez(ft, fp), [nx] = bez(Math.min(1, ft + .01), fp);
    fly.style.left = x + "%"; fly.style.top = y + Math.sin(now / 260) * 1.2 + "%"; fly.style.transform = `translate(-50%,-50%) scaleX(${nx < x ? -1 : 1})`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  setTimeout(() => { if (my === run) say(w.hello); }, 1200);
}

/* 5) gartenFilm(): „Der graue Garten“ als Kino-Szene mit Mila & Tuti (gleiche Sätze g_e1 … g_e4).
   Der Garten ist grau; Tuti hüpft zu dem einen Ding, das seine Farbe noch hat, trägt die Farbe in ein Näpfchen,
   Mila malt – und die Farbe breitet sich im Garten aus. */
async function gartenFilm() {
  const my = ++run; show("play"); const P = $("#play"); P.innerHTML = "";
  const w = world("garten"); P.append(titlebar("🎬 " + w.stations.find(s => s.id === "film").name, leave));
  if (!document.getElementById("gfcss")) document.head.append(el("style", { id: "gfcss" }, `
.gf{position:relative;width:min(100%,calc((100vh - 170px)*1.5));margin:0 auto;aspect-ratio:3/2;border-radius:24px;overflow:hidden;background:#cfd8cf;box-shadow:0 8px 0 #0002;container-type:inline-size}
.gf .cam{position:absolute;inset:0;transition:transform 2.4s cubic-bezier(.45,0,.2,1);transform-origin:50% 50%}
.gf .bg{position:absolute;inset:0;background:url(img/welt1/spiel-garten.webp) center/100% 100%}
.gf .bg.grey{filter:grayscale(1) brightness(1.04)}
.gf .bg.col{-webkit-mask-image:var(--m);mask-image:var(--m)}
.gf .o{position:absolute;transform:translate(-50%,-100%);transition:left .7s cubic-bezier(.3,1.3,.5,1),top .7s cubic-bezier(.3,1.3,.5,1),filter .8s,opacity .6s}
.gf .o img{display:block;width:100%;filter:drop-shadow(0 .5cqw .4cqw #0004)}
.gf .hint{animation:gfglow 1.2s ease-in-out infinite alternate}
@keyframes gfglow{from{filter:drop-shadow(0 0 .2cqw #fff)}to{filter:drop-shadow(0 0 2cqw #fff) drop-shadow(0 0 1cqw #fffa)}}
.gf .gfpot.grey{filter:grayscale(1) brightness(1.15)}
.gf .tuti img{transform-origin:50% 100%;animation:whbr 2.2s ease-in-out infinite}
.gf .tuti.jump img{animation:gfj .7s ease-out}
@keyframes gfj{40%{transform:translateY(-45%) scaleY(1.05)}70%{transform:translateY(0) scaleY(.9)}}
@keyframes whbr{50%{transform:scaleY(.97) scaleX(1.02)}}
.gf .orb{position:absolute;width:4cqw;transform:translate(-50%,-50%);transition:left .9s ease-in-out,top .9s ease-in-out,width .9s;z-index:6}
.gf .sub{position:absolute;left:3%;right:3%;bottom:3%;display:flex;gap:10px;align-items:center;padding:clamp(5px,1.2cqw,10px) clamp(8px,2cqw,16px);border-radius:16px;background:#fffffff0;color:#3a2a55;font-weight:800;font-size:clamp(10px,2.2cqw,21px);box-shadow:0 6px 20px #0004;z-index:8}
.gf .sub b{flex:none;width:clamp(36px,4.4cqw,56px);height:clamp(36px,4.4cqw,56px);border-radius:50%;background:#fff center/cover;box-shadow:0 0 0 3px #ffcf2e}
.gf .spk{position:absolute;width:1cqw;height:1cqw;border-radius:50%;pointer-events:none;animation:wmsp 1s ease-out forwards;z-index:7}`));
  const box = el("div", { class: "gf" }), cam = el("div", { class: "cam" });
  const grey = el("div", { class: "bg grey" }), col = el("div", { class: "bg col" });
  cam.append(grey, col); box.append(cam); P.append(box);
  const alive = () => my === run && document.body.contains(box);
  const blots = []; let raf = 0;
  const drawM = () => { col.style.setProperty("--m", blots.length ? blots.map(b => `radial-gradient(circle at ${b.x}% ${b.y}%, #000 ${b.r * .8}%, #0000 ${b.r}%)`).join(",") : "linear-gradient(#0000,#0000)"); };
  const grow = (x, y, to, ms = 1800) => new Promise(ok => { const b = { x, y, r: 0 }; blots.push(b); const t0 = performance.now();
    const f = now => { if (!alive()) return ok(); const u = Math.min(1, (now - t0) / ms); b.r = to * (1 - (1 - u) ** 3); drawM(); u < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
  drawM();
  const obj = (src, x, y, wd, cls = "") => { const o = el("div", { class: "o " + cls, style: `left:${x}%;top:${y}%;width:${wd}%` }, `<img src="${src}" alt="" draggable="false">`); cam.append(o); return o; };
  const move = (o, x, y) => { o.style.left = x + "%"; o.style.top = y + "%"; };
  const F = n => "img/welt1/figur/" + n + ".webp", G = n => "img/garten/" + n + ".webp";
  const cols = ["rot", "gelb", "blau", "gruen"], POT = { rot: [70, 73], gelb: [79, 73], blau: [70, 87], gruen: [79, 87] };
  const pots = {}; cols.forEach(c => pots[c] = obj(F("topf-" + c), POT[c][0], POT[c][1], 9, "gfpot grey"));
  const tuti = obj(F("tuti-03-wartet"), 78.5, 47, 13, "tuti"), tImg = tuti.firstElementChild;
  const mila = obj(G("mila-traurig"), 22, 99, 30), mImg = mila.firstElementChild;
  const tPose = n => tImg.src = F("tuti-" + n), mPose = n => mImg.src = G("mila-" + n);
  const jump = async (x, y) => { tPose("06-springt"); tuti.classList.remove("jump"); void tuti.offsetWidth; tuti.classList.add("jump"); move(tuti, x, y); fx("tap"); await sleep(750); };
  const sub = el("div", { class: "sub" }); box.append(sub);
  const line = async (id, who) => { if (!alive()) throw 0; sub.innerHTML = `<b style="background-image:url(${who === "m" ? "img/solo/mila.webp" : "img/tiere/tuti.webp"})"></b><span>${LINES[id]}</span>`; await say(id); if (!alive()) throw 0; await sleep(250); };
  const wait = async ms => { await sleep(ms); if (!alive()) throw 0; };
  const sparks = (x, y, c, n = 14) => { for (let k = 0; k < n; k++) { const s = el("i", { class: "spk", style: `left:${x}%;top:${y}%;background:${c};--x:${(Math.random() - .5) * 18}cqw;--y:${(Math.random() - .5) * 18}cqw` }); box.append(s); setTimeout(() => s.remove(), 1000); } };
  const camTo = (x, y, s) => { const m = (s - 1) / (2 * s) * 100, cl = v => Math.max(-m, Math.min(m, v)); cam.style.transform = s === 1 ? "none" : `scale(${s}) translate(${cl(50 - x)}%,${cl(50 - y)}%)`; };
  /* the one thing that still has its colour, and where its colour goes */
  const STEPS = [
    { c: "rot", img: G("rot-apfel"), at: [30, 62], wd: 7, l1: "g_rot1", l2: "g_rot2", paint: [[16, 18, 28], [12, 95, 16], [50, 18, 12]] },
    { c: "gelb", img: G("blau-schmetterling"), hue: "hue-rotate(185deg) saturate(1.6) brightness(1.15)", at: [46, 30], wd: 7, l1: "g_gelb1", l2: "g_gelb2", paint: [[86, 6, 20], [80, 30, 14]] },
    { c: "blau", img: F("klecks-blau"), at: [62, 39], wd: 4, l1: "g_blau1", l2: "g_blau2", paint: [[55, 2, 40], [66, 36, 16]] },
    { c: "gruen", img: G("gruen-blatt"), at: [44, 80], wd: 7, l1: "g_gruen1", l2: "g_gruen2", paint: [[35, 70, 45], [10, 30, 30]] }];
  try {
    await wait(300); await gfVideo(box, "videos/w1-grau.mp4", alive); if (!alive()) throw 0;
    mPose("traurig"); await wait(300); camTo(30, 60, 1.25);
    await line("g_e1", "m");
    camTo(70, 60, 1.25); tPose("12-winkt");
    await line("g_e2", "t");
    cols.forEach((c, i) => setTimeout(() => sparks(POT[c][0], POT[c][1] - 6, "#fff", 6), i * 200));
    camTo(50, 50, 1); tPose("03-wartet"); await wait(900);
    for (const S1 of STEPS) {
      const h = obj(S1.img, S1.at[0], S1.at[1], S1.wd, "hint"); h.style.opacity = 0; if (S1.hue) h.firstElementChild.style.filter = S1.hue;
      await wait(60); h.style.opacity = 1; sparks(S1.at[0], S1.at[1] - 4, COL[S1.c], 10);
      camTo(S1.at[0], S1.at[1], 1.2); mPose("zeigt");
      await jump((S1.at[0] + 78.5) / 2, Math.min(S1.at[1], 60) + 4); await jump(S1.at[0] + 5, S1.at[1] + 3); tPose("04-tupft");
      await line(S1.l1, "t");
      /* the red colour: a real film clip of Tuti collecting it; the others are animated on the stage */
      const vid = S1.c === "rot" ? await gfVideo(box, "videos/w1-rot.mp4", alive) : false;
      if (!alive()) throw 0;
      if (vid) { const [px, py] = POT[S1.c]; h.style.opacity = 0; pots[S1.c].classList.remove("grey"); move(tuti, px - 5, py - 3); tPose("05-stempelt"); sparks(px, py - 8, COL[S1.c], 18); fx("ptui"); }
      else {
        const orb = el("img", { class: "orb", src: F("klecks-" + S1.c), style: `left:${S1.at[0]}%;top:${S1.at[1] - 4}%` }); box.append(orb);
        h.style.opacity = 0; fx("mampf"); say("mampf"); camTo(70, 70, 1.15);
        await wait(80); const [px, py] = POT[S1.c]; orb.style.left = px + "%"; orb.style.top = py - 8 + "%"; orb.style.width = "2.5cqw";
        await jump(px + (S1.c === "rot" || S1.c === "blau" ? -5 : 5), py - 3); await wait(250);
        orb.remove(); pots[S1.c].classList.remove("grey"); sparks(px, py - 8, COL[S1.c], 18); tPose("05-stempelt"); fx("ptui"); say("ptui");
      }
      await wait(900);
      /* Mila paints, the colour comes back */
      mPose("malt"); camTo(40, 45, 1.05); tPose("10-malt");
      await Promise.all([line(S1.l2, "m"), ...S1.paint.map(([x, y, r], k) => sleep(k * 350).then(() => alive() && (sparks(x, y, COL[S1.c], 12), fx("tap"), grow(x, y, r))))]);
      h.remove(); await jump(78.5, 47); tPose("03-wartet"); await wait(400);
    }
    camTo(50, 50, 1);
    /* real film moment: Mila paints the whole garden (video), then the scene is fully coloured */
    const ok = await gfVideo(box, "videos/w1-bunt.mp4", alive);
    if (!alive()) throw 0;
    fx("win"); if (ok) { blots.push({ x: 50, y: 50, r: 130 }); drawM(); } else await grow(50, 50, 120, 1600);
    mPose("jubelt"); tPose("07-jubelt"); for (let k = 0; k < 6; k++) setTimeout(() => alive() && sparks(15 + Math.random() * 70, 15 + Math.random() * 50, COL[cols[k % 4]], 16), k * 180);
    await line("g_e3", "t");
    await line("g_e4", "m");
    await wait(600); finishStation();
  } catch (e) { /* left the film */ }
}

/* small landscape phones: the stage uses the full height */
(() => { const st = document.createElement("style"); st.textContent = `.gfv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:9;opacity:0;transition:opacity .6s;background:#000}.gfv.on{opacity:1}.gfv-skip{position:absolute;right:2%;top:3%;z-index:10;width:clamp(38px,5cqw,56px);height:clamp(38px,5cqw,56px);border-radius:50%;border:0;background:#ffffffd9;font-size:clamp(16px,2.4cqw,26px);cursor:pointer}
@media (max-height:500px) and (orientation:landscape){
.wk,.gf,.g3box{width:min(100%,calc((100vh - 96px)*1.5))!important}
.wh{width:min(100%,calc((100vh - 96px)*1.5))!important}
.wk .sub{padding:6px 10px}.wk .sub button{width:32px;height:32px;font-size:15px}}
@media (max-width:600px){.wk .sub{padding:6px 10px;gap:8px}.wk .sub button{width:32px;height:32px;font-size:15px}.wk .chs{bottom:30%;gap:2%}}`; document.head.append(st); })();

/* plays one film clip over the stage; resolves true when it played, false when it could not (offline, error) */
function gfVideo(box, src, alive) {
  return new Promise(res => {
    const v = el("video", { class: "gfv", src, playsinline: "", preload: "auto" }), sk = el("button", { class: "gfv-skip", "aria-label": "▶▶" }, "⏭");
    let done = false; const end = okk => { if (done) return; done = true; v.classList.remove("on"); sk.remove(); setTimeout(() => v.remove(), 650); res(okk); };
    v.muted = !S.sound; v.playsInline = true;
    v.onended = () => end(true); v.onerror = () => end(false); sk.onclick = () => end(true);
    box.append(v, sk);
    const chk = setInterval(() => { if (!alive()) { clearInterval(chk); v.pause(); end(false); } else if (done) clearInterval(chk); }, 300);
    v.play().then(() => v.classList.add("on")).catch(() => { v.muted = true; v.play().then(() => v.classList.add("on")).catch(() => end(false)); });
    setTimeout(() => { if (!done && v.readyState < 2) { v.pause(); end(false); } }, 8000);
  });
}

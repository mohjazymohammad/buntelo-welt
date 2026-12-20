/* ================= Welt-Engine: gemeinsame Bausteine der Premium-Welten =================
   1) malenBild(): echtes Ausmalen eines KI-Linienbilds (Tippen füllt die Fläche, Farbe läuft vom Finger aus).
   Online-only (die Offline-Datei behält die SVG-Ausmalbilder). Texte: nur vorhandene Sätze/Knöpfe. */
const W_LINE = { garten: "img/garten/ausmalen-garten.webp" };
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
@media (max-width:760px){.wm-pal{grid-template-columns:repeat(6,1fr)}}
.wm-spark{position:absolute;width:12px;height:12px;border-radius:50%;pointer-events:none;animation:wmsp .7s ease-out forwards}
@keyframes wmsp{to{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}`));
  const board = el("div", { class: "wm-board" }), pal = el("div", { class: "wm-pal" });
  const wrap = el("div", { class: "wm-wrap" }); wrap.append(board, pal); P.append(wrap);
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

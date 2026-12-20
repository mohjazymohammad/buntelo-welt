/* ================= Garten der Farben – Premium-Spiel (PixiJS) =================
   Tropfis Farben-Näpfchen als echtes Spiel: der Garten ist grau, die Dinge liegen auf der Wiese.
   Das Kind zieht oder wirft die Dinge in die passende Farbschale auf Tropfis Häuschen.
   Jede volle Schale bringt dem Garten ein Stück Farbe zurück; am Ende malt Mila den ganzen Garten bunt.
   Texte und Stimmen: nur vorhandene Sätze (spiel_start, rot …, ist, richtig_*, falsch_*, backe_voll, spiel_ende). */
const G3 = {
  W: 1536, H: 1024,
  cols: ["rot", "gelb", "blau", "gruen"],
  hex: { rot: 0xe53935, gelb: 0xffd21f, blau: 0x2f7df6, gruen: 0x3fb54a },
  things: {
    rot: ["apfel", "erdbeere", "tomate", "kirschen", "tulpe", "marienkaefer"],
    gelb: ["banane", "zitrone", "sonnenblume", "ente", "stern", "kaese"],
    blau: ["blaubeeren", "ball", "schmetterling", "giesskanne", "vogel", "vergissmeinnicht"],
    gruen: ["blatt", "birne", "gurke", "brokkoli", "apfel", "frosch"] },
  /* the four pan holes in img/garten/tropfi-leer.webp (636×640): centre and radii in picture pixels */
  pans: { rot: [392, 296, 66, 52], gelb: [532, 296, 66, 52], blau: [392, 404, 66, 52], gruen: [532, 410, 66, 52] },
  lib: null
};
function g3Lib() {
  if (window.PIXI) return Promise.resolve();
  if (G3.lib) return G3.lib;
  return G3.lib = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "lib/pixi.min.js"; s.onload = ok; s.onerror = no; document.head.append(s); });
}
const g3Ok = () => !window.HIMG && !!document.createElement("canvas").getContext("webgl2");

async function gartenSpiel() {
  const my = ++run; show("play"); const P = $("#play"); P.innerHTML = "";
  S.level = S.level || 1;
  const lv = el("span", { class: "small" }, `Stufe ${[1, 2, 3].map(n => `<button style="padding:4px 12px;margin-left:4px" data-l="${n}" ${S.level === n ? 'class="big"' : ""}>${n}</button>`).join("")}`);
  P.append(titlebar("🌰 Tropfis Farben-Näpfchen", leave, lv.outerHTML));
  P.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { S.level = +b.dataset.l; save(); gartenSpiel(); });
  const order = shuffle(G3.cols.slice());
  const bar = el("div", { class: "gamebar" }, `<div class="dots">${order.map((c, k) => `<span style="background:${COL[c]}" data-k="${k}"></span>`).join("")}</div>`);
  const ask = el("div", { class: "ask g3ask" });
  const box = el("div", { class: "g3box" }, `<div class="g3load">🌰</div>`);
  P.append(bar, ask, box);
  if (!document.getElementById("g3css")) document.head.append(el("style", { id: "g3css" }, `
.g3box{position:relative;width:min(100%,calc((100vh - 250px)*1.5));margin:0 auto;aspect-ratio:3/2;border-radius:24px;overflow:hidden;background:#cfd8cf;box-shadow:0 8px 0 #0002;touch-action:none}
.g3box canvas{width:100%!important;height:100%!important;display:block}
.g3load{position:absolute;inset:0;display:grid;place-items:center;font-size:60px;animation:pulse 1s infinite}
.g3ask{margin:6px 0 10px;cursor:pointer}`));
  try { await g3Lib(); } catch (e) { if (my === run) game(true); return; }
  if (my !== run) return;
  const X = window.PIXI, app = new X.Application();
  await app.init({ width: G3.W, height: G3.H, backgroundAlpha: 0, antialias: true, resolution: Math.min(2, window.devicePixelRatio || 1), autoDensity: false });
  if (my !== run) { app.destroy(true); return; }
  box.innerHTML = ""; box.append(app.canvas);
  const T = p => "img/garten/" + p + ".webp";
  const need = ["mila-malt", "mila-jubelt"].concat(...G3.cols.map(c => G3.things[c].map(t => c + "-" + t)));
  const F1 = ["tuti-03-wartet", "tuti-04-tupft", "tuti-05-stempelt", "tuti-06-springt", "tuti-07-jubelt", "tuti-08-schuettelt", "tuti-10-malt", "tuti-12-winkt"].concat(...G3.cols.map(c => ["topf-", "klecks-", "pfote-"].map(k => k + c)));
  const tex = {}; await Promise.all(need.map(async n => tex[n] = await X.Assets.load(T(n))).concat(F1.map(async n => tex[n] = await X.Assets.load("img/welt1/figur/" + n + ".webp")), (async () => tex.bg = await X.Assets.load("img/welt1/spiel-garten.webp"))()));
  if (my !== run) { app.destroy(true); return; }
  const alive = () => my === run && document.body.contains(app.canvas);
  const st = app.stage; st.eventMode = "static"; st.hitArea = new X.Rectangle(0, 0, G3.W, G3.H);

  /* --- the garden: grey below, colour above, revealed through a growing mask --- */
  const grey = new X.Sprite(tex.bg); grey.width = G3.W; grey.height = G3.H;
  const cm = new X.ColorMatrixFilter(); cm.desaturate(); grey.filters = [cm]; grey.alpha = 1;
  const colour = new X.Sprite(tex.bg); colour.width = G3.W; colour.height = G3.H;
  const mask = new X.Graphics(); colour.mask = mask;
  st.addChild(grey, colour, mask);
  const blots = [];                     /* colour circles: {x,y,r,to} */
  const drawMask = () => { mask.clear(); blots.forEach(b => mask.circle(b.x, b.y, b.r).fill(0xffffff)); };
  const blot = (x, y, to) => blots.push({ x, y, r: 0, to });

  /* --- floating light motes --- */
  const motes = new X.Container(); st.addChild(motes);
  for (let i = 0; i < 26; i++) { const m = new X.Graphics().circle(0, 0, 3 + Math.random() * 4).fill({ color: 0xffffff, alpha: .7 });
    m.x = Math.random() * G3.W; m.y = Math.random() * G3.H; m.v = .2 + Math.random() * .5; m.ph = Math.random() * 6; motes.addChild(m); }

  /* --- Tuti (pose rig) and the four colour pots --- */
  const POT = { rot: [1080, 735], gelb: [1285, 735], blau: [1080, 895], gruen: [1285, 895] }, PH = 175;
  const pots = new X.Container(); st.addChild(pots);
  /* Tuti lebt: Gitter-Figur aus puppet.js (atmet, schaut, springt, wackelt, spricht mit) */
  const HOME = [1205, 492], poses = {};
  Object.keys(tex).filter(n => n.startsWith("tuti-")).forEach(n => poses[n.slice(5)] = tex[n]);
  const onTap = p => { if (p.busy) return; fx("tap"); p.poke(); p.pose("12-winkt", 1300); };
  let clipT = null; try { clipT = await BClip.load(X, "img/welt1/clip/tuti/"); } catch (e) {}
  if (my !== run) { app.destroy(true); return; }
  const tuti = clipT ? BClip(X, { tex: clipT, height: 350, onTap })
    : BPuppet(X, { poses, base: "03-wartet", height: 330, cheer: "07-jubelt", onTap });
  tuti.place(...HOME); pots.addChild(tuti.view);
  const pose = (n, ms = 900) => tuti.pose(n, ms);
  const fill = {}, glow = {}, potS = {};
  G3.cols.forEach(c => { const [x, y] = POT[c];
    const gl = new X.Graphics().ellipse(x, y - PH * .45, 105, 115).stroke({ width: 12, color: 0xffffff, alpha: .95 }); gl.alpha = 0; pots.addChild(gl); glow[c] = gl;
    const pt = new X.Sprite(tex["topf-" + c]); pt.anchor.set(.5, 1); pt.x = x; pt.y = y; pt.k = PH / 512; pt.scale.set(pt.k); pots.addChild(pt); potS[c] = pt;
    const k = new X.Sprite(tex["klecks-" + c]); k.anchor.set(.5); k.x = x; k.y = y - PH + 30; k.scale.set(0); pots.addChild(k);
    fill[c] = { g: k, v: 0, to: 0 }; });
  pots.addChild(tuti.view);              /* Tuti vor den Töpfen, damit er auf ihnen stehen kann */
  const drawFill = c => { const F = fill[c]; F.g.scale.set(Math.max(0, F.v) * .2); };
  const panPos = c => { const [x, y] = POT[c]; return { x, y: y - PH * .55 }; };
  const stamps = new X.Container(); st.addChildAt(stamps, st.getChildIndex(pots));
  const stamp = (x, y, c) => { const f = new X.Sprite(tex["pfote-" + c]); f.anchor.set(.5); f.x = x; f.y = y; f.rotation = (Math.random() - .5) * .6; f.scale.set(0); f.to = .16; stamps.addChild(f); };

  /* --- particles --- */
  const fxL = new X.Container(); st.addChild(fxL);
  const burst = (x, y, col, n = 22, sp = 9) => { for (let i = 0; i < n; i++) { const p = new X.Graphics().circle(0, 0, 5 + Math.random() * 9).fill(col);
    const a = Math.random() * Math.PI * 2, v = sp * (.4 + Math.random()); p.x = x; p.y = y; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v - 4; p.life = 1; fxL.addChild(p); } };

  /* --- the things on the meadow --- */
  const items = new X.Container(); st.addChildAt(items, st.getChildIndex(fxL));
  const n = [6, 8, 10][S.level - 1], want = [2, 3, 4][S.level - 1];
  let R = 0, got = 0, busy = false, drag = null;
  const spots = () => { const out = []; let t = 0;
    while (out.length < n && t++ < 500) { const x = 120 + Math.random() * 760, y = 560 + Math.random() * 380;
      if (out.every(o => Math.hypot(o.x - x, o.y - y) > 165)) out.push({ x, y }); } return out; };
  function deal() {
    items.removeChildren().forEach(c => c.destroy());
    const c = order[R], others = G3.cols.filter(x => x !== c);
    const list = shuffle(shuffle(G3.things[c].slice()).slice(0, want).map(t => [c, t])
      .concat([...Array(n - want)].map(() => { const o = shuffle(others.slice())[0]; return [o, shuffle(G3.things[o].slice())[0]]; })));
    spots().forEach((p, i) => { const [ic, t] = list[i] || list[0];
      const s = new X.Sprite(tex[ic + "-" + t]); s.anchor.set(.5); const k = 150 / Math.max(s.texture.width, s.texture.height); s.scale.set(k);
      s.k = k; s.col = ic; s.home = { x: p.x, y: p.y }; s.x = p.x; s.y = -120 - i * 60; s.vx = 0; s.vy = 0; s.fly = true; s.ph = Math.random() * 6;
      s.eventMode = "static"; s.cursor = "grab"; s.on("pointerdown", e => grab(s, e)); items.addChild(s); });
    G3.cols.forEach(x => glow[x].alpha = 0);
    ask.innerHTML = `Tipp auf alles, was <span class="chip" style="background:${COL[c]}"></span> <b>${NAME[c]}</b> ist!`;
    ask.onclick = () => say(["spiel_start", c, "ist"]);
    say(["spiel_start", c, "ist"]);
  }
  function grab(s, e) { if (busy || s.done) return; const p = e.global; drag = { s, dx: s.x - p.x, dy: s.y - p.y, t: performance.now(), lx: p.x, ly: p.y, vx: 0, vy: 0, moved: 0 };
    s.fly = false; s.vx = s.vy = 0; items.addChild(s); s.scale.set(s.k * 1.15); fx("tap"); }
  st.on("pointermove", e => { if (!drag) return; const p = e.global, now = performance.now(), dt = Math.max(1, now - drag.t);
    drag.vx = (p.x - drag.lx) / dt * 16; drag.vy = (p.y - drag.ly) / dt * 16; drag.moved += Math.hypot(p.x - drag.lx, p.y - drag.ly);
    drag.lx = p.x; drag.ly = p.y; drag.t = now; drag.s.x = p.x + drag.dx; drag.s.y = p.y + drag.dy; });
  const drop = () => { if (!drag) return; const { s, vx, vy, moved } = drag; drag = null; s.scale.set(s.k);
    if (moved < 12) { if (s.col === order[R]) return send(s); return wrong(s); }
    if (hitPan(s)) return judge(s);
    s.fly = true; s.vx = vx; s.vy = vy; };
  st.on("pointerup", drop); st.on("pointerupoutside", drop);
  const hitPan = s => { const q = panPos(order[R]); return Math.hypot(s.x - q.x, s.y - q.y) < 120 || G3.cols.some(c => { const w = panPos(c); return Math.hypot(s.x - w.x, s.y - w.y) < 80; }); };
  const judge = s => s.col === order[R] ? send(s) : wrong(s);
  function wrong(s) { fx("no"); pose("08-schuettelt", 1100); tuti.no(); say("falsch_" + s.col); s.fly = true; s.vx = (s.home.x - s.x) / 22; s.vy = -16; s.back = true; }
  function send(s) {                     /* the thing flies in an arc into its pan */
    s.done = true; s.fly = false; s.eventMode = "none"; const c = order[R], a = { x: s.x, y: s.y }, b = panPos(c), t0 = performance.now(), D = 650;
    blot(s.home.x, s.home.y, 150 + S.level * 10);
    const step = () => { if (!alive()) return; const u = Math.min(1, (performance.now() - t0) / D);
      s.x = a.x + (b.x - a.x) * u; s.y = a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * 260; s.scale.set(s.k * (1 - u * .75)); s.rotation = u * 6;
      if (u < 1) return requestAnimationFrame(step);
      s.visible = false; got++; fx("mampf"); say("richtig_" + c); burst(b.x, b.y, G3.hex[c], 26, 11); pose(got % 2 ? "04-tupft" : "05-stempelt"); tuti.hop(); stamp(s.home.x, s.home.y + 40, c);
      fill[c].to = got / want;
      if (got === want) { busy = true; bar.querySelector(`[data-k="${R}"]`).classList.add("got"); glow[c].alpha = 1;
        setTimeout(async () => { if (!alive()) return;
          /* Tuti springt auf den vollen Topf, jubelt dort und springt zurück auf den Baumstumpf */
          await tuti.jump(POT[c][0], POT[c][1] - PH + 28, { pose: "06-springt" }); if (!alive()) return;
          fx("ptui"); pose("07-jubelt", 1600); blot(b.x, b.y, 380 + R * 170); potS[c].scale.set(potS[c].k * .9, potS[c].k * 1.08);
          for (let k = 0; k < 4; k++) burst(b.x + (Math.random() - .5) * 200, b.y - 60, G3.hex[c], 18, 14);
          await say("backe_voll"); if (!alive()) return;
          await tuti.jump(...HOME, { pose: "06-springt" }); if (!alive()) return; R++; got = 0; busy = false; R === order.length ? finale() : deal(); }, 700); } };
    requestAnimationFrame(step); }
  async function finale() {
    busy = true; ask.innerHTML = ""; G3.cols.forEach(x => glow[x].alpha = 0);
    const mila = new X.Sprite(tex["mila-malt"]); mila.anchor.set(.5, 1); mila.scale.set(.62); mila.x = -200; mila.y = 1000; st.addChildAt(mila, st.getChildIndex(fxL));
    const t0 = performance.now();
    await new Promise(r => { const f = () => { if (!alive()) return r(); const u = Math.min(1, (performance.now() - t0) / 900); mila.x = -200 + 600 * (1 - (1 - u) ** 3); u < 1 ? requestAnimationFrame(f) : r(); }; f(); });
    if (!alive()) return;
    fx("win"); tuti.cheer(); blot(mila.x + 160, 600, 2000);
    for (let k = 0; k < 10; k++) setTimeout(() => alive() && burst(200 + Math.random() * 1100, 200 + Math.random() * 500, G3.hex[G3.cols[k % 4]], 24, 15), k * 160);
    setTimeout(() => { if (alive()) { mila.texture = tex["mila-jubelt"]; pose("07-jubelt", 0); tuti.cheer(); } }, 1300);
    await sleep(1600); if (!alive()) return;
    await say("spiel_ende"); if (alive()) finishStation();
  }

  /* --- the game loop --- */
  let time = 0;
  app.ticker.add(tk => {
    if (!alive()) { app.destroy(true, { children: true }); return; }
    const d = tk.deltaTime; time += d / 60;
    blots.forEach(b => b.r += (b.to - b.r) * .06 * d); drawMask();
    motes.children.forEach(m => { m.y -= m.v * d; m.x += Math.sin(time + m.ph) * .3; m.alpha = .35 + .35 * Math.sin(time * 2 + m.ph); if (m.y < -10) m.y = G3.H + 10; });
    G3.cols.forEach(c => { const F = fill[c]; if (Math.abs(F.to - F.v) > .002) { F.v += (F.to - F.v) * .08 * d; drawFill(c); }
      if (glow[c].alpha > 0 && c !== order[R]) glow[c].alpha = Math.max(0, glow[c].alpha - .02 * d); });
    if (!busy && order[R]) glow[order[R]].alpha = .35 + .35 * Math.sin(time * 4);
    tuti.update(tk.deltaMS / 1000);
    G3.cols.forEach(c => { const P = potS[c], w = P.k * (1 + (c === order[R] && !busy ? .03 * Math.sin(time * 5) : 0)); P.scale.x += (w - P.scale.x) * .15 * d; P.scale.y += (w - P.scale.y) * .15 * d; });
    stamps.children.forEach(f => { if (f.scale.x < f.to) f.scale.set(Math.min(f.to, f.scale.x + .02 * d)); });
    items.children.forEach(s => {
      if (s.done || (drag && drag.s === s)) return;
      if (s.fly) { s.vy += 1.1 * d; s.x += s.vx * d; s.y += s.vy * d; s.rotation += s.vx * .004 * d;
        if (!s.back && hitPan(s) && s.vy > -4) { judge(s); return; }
        if (s.x < 70) { s.x = 70; s.vx = Math.abs(s.vx) * .6; } if (s.x > G3.W - 70) { s.x = G3.W - 70; s.vx = -Math.abs(s.vx) * .6; }
        const ground = s.back ? s.home.y : Math.max(s.home.y, 560);
        if (s.y > ground && s.vy > 0) { s.y = ground; s.vy *= -.42; s.vx *= .7; if (Math.abs(s.vy) < 2.2) { s.fly = false; s.back = false; s.home = { x: s.x, y: s.y }; s.rotation = 0; } } }
      else { s.y = s.home.y + Math.sin(time * 2 + s.ph) * 5; s.rotation = Math.sin(time * 1.6 + s.ph) * .05; } });
    fxL.children.slice().forEach(p => { p.vy += .45 * d; p.x += p.vx * d; p.y += p.vy * d; p.life -= .022 * d; p.alpha = p.life; p.scale.set(.5 + p.life * .5); if (p.life <= 0) p.destroy(); });
  });
  G3.dbg = { items, panPos, order, R: () => R, tuti, app };
  deal();
}

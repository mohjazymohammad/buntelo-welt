/* ================= Buntelo Puppet – lebendige Figuren (PixiJS v8) =================
   Eine Figur ist kein starres Bild: ihr Bild liegt auf einem Gitter (MeshPlane), das jede
   Bildschirmzeit neu verformt wird. Daraus entstehen Atmen, Kopfbewegung, Mitschwingen,
   Stauchen und Strecken, Wackeln beim Antippen und ein Sprechen im Takt der Stimme.
   Stufe 1 (jetzt): ganze Posen-Bilder.  Stufe 2 (später): Einzelteile mit Blinzeln und Mundformen,
   dieselbe Schnittstelle, damit die Spiele nicht neu geschrieben werden müssen.

   const P = BPuppet(PIXI, { poses: {name: texture}, base: "03-wartet", height: 330, onTap })
   stage.addChild(P.view); P.place(x, y)          Füße stehen auf (x, y)
   P.pose(name, ms)    Pose wechseln (ms = 0: bleibt)      P.hop()   kleiner Hüpfer
   P.jump(x, y, opt)   Sprung mit Ausholen, Flug, Landung  → Promise
   P.poke()  Wackelpudding   P.no()  Kopfschütteln   P.yes()  Nicken   P.cheer()  Jubelsprung
   P.update(dt)        dt in Sekunden, aus dem Ticker                                        */
function BPuppet(X, o) {
  const NX = 9, NY = 12;                                   /* Gitterpunkte */
  const k = (o.height || 300) / 512;                       /* gleicher Maßstab für alle Posen */
  const view = new X.Container();
  const shadow = new X.Graphics().ellipse(0, 0, 150, 26).fill({ color: 0x2a3b1a, alpha: .22 });
  const mesh = new X.MeshPlane({ texture: o.poses[o.base], verticesX: NX, verticesY: NY });
  view.addChild(shadow, mesh);
  let base = null, W = 1, H = 1;
  const rebase = () => { W = mesh.texture.width; H = mesh.texture.height; base = mesh.geometry.positions.slice(); mesh.pivot.set(W / 2, H * .985); };
  rebase();

  /* Federn: weich nachschwingende Werte (Masse-Feder-Dämpfer) */
  const spring = (kk = 120, dd = 12) => ({ x: 0, v: 0, t: 0, kk, dd });
  const step = (s, dt) => { s.v += ((s.t - s.x) * s.kk - s.v * s.dd) * dt; s.x += s.v * dt; };
  const sq = spring(260, 14), lean = spring(90, 9), head = spring(140, 11);
  const S = [sq, lean, head];

  let time = Math.random() * 9, poseUntil = 0, cur = o.base, air = null, lastX = 0;
  let idleAt = 2 + Math.random() * 3, idleKind = 0, gest = null;
  let talkLv = 0, talkTo = 0, talkNext = 0;

  const P = {
    view, mesh, k,
    get busy() { return !!air; },
    place(x, y) { view.x = x; view.y = y; lastX = x; },
    pose(n, ms = 900) {
      if (!o.poses[n]) return;
      if (n !== cur) { mesh.texture = o.poses[n]; cur = n; rebase(); sq.v -= 2.2; }  /* kleiner Plopp versteckt den Wechsel */
      poseUntil = ms ? time + ms / 1000 : 1e9;
    },
    hop() { if (air) return; return P.jump(view.x, view.y, { h: 70, ms: 300 }); },
    poke() { sq.v -= 9; lean.v += (Math.random() < .5 ? -1 : 1) * 9; head.v += 6; },
    no() { gest = { kind: "no", t: 0, d: .9 }; },
    yes() { gest = { kind: "yes", t: 0, d: .7 }; },
    cheer() { P.pose(o.cheer || cur, 1600); return P.jump(view.x, view.y, { h: 170, ms: 620 }); },
    jump(x, y, opt = {}) {
      const h = Math.max(50, Math.min(opt.h ?? 180 + Math.hypot(x - view.x, y - view.y) * .25, Math.min(view.y, y) - (o.height || 300) * 1.05 - (o.top ?? 8))), ms = opt.ms ?? 520 + Math.hypot(x - view.x, y - view.y) * .45;
      return new Promise(res => { air = { phase: 0, t: 0, a: { x: view.x, y: view.y }, b: { x, y }, h, d: ms / 1000, res, pose: opt.pose, land: opt.land }; sq.t = .18; });
    },
    update(dt) {
      dt = Math.min(dt, 1 / 20); time += dt;
      if (poseUntil && time > poseUntil) { poseUntil = 0; P.pose(o.base, 0); }

      /* Sprung: Ausholen → Flug (gestreckt) → Landung (gestaucht) */
      let yOff = 0;
      if (air) {
        air.t += dt;
        if (air.phase === 0 && air.t > .13) { air.phase = 1; air.t = 0; sq.t = 0; sq.v += 7; if (air.pose) P.pose(air.pose, 0); }
        if (air.phase === 1) {
          const u = Math.min(1, air.t / air.d), e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
          view.x = air.a.x + (air.b.x - air.a.x) * e;
          view.y = air.a.y + (air.b.y - air.a.y) * e; yOff = -Math.sin(u * Math.PI) * air.h;
          sq.t = u < .5 ? -.14 : -.05;
          if (u >= 1) { const r = air.res; sq.t = 0; sq.v += 11; lean.v -= (air.b.x - air.a.x) * .02; air.land && air.land(); air = null; poseUntil = time + .35; r(); }
        }
      }

      /* Mitschwingen beim Bewegen */
      const vx = (view.x - lastX) / Math.max(dt, 1e-3); lastX = view.x;
      lean.t = Math.max(-.25, Math.min(.25, -vx * .00035));

      /* Leerlauf: ab und zu umschauen, Kopf neigen */
      if (!air && !gest && time > idleAt) { idleKind = (idleKind + 1 + (Math.random() * 2 | 0)) % 4; head.t = [0, .09, -.08, .04][idleKind]; idleAt = time + 2.5 + Math.random() * 3.5; }

      /* Gesten */
      let gA = 0, gY = 0;
      if (gest) { gest.t += dt; const u = gest.t / gest.d, env = Math.sin(Math.min(1, u) * Math.PI);
        if (gest.kind === "no") gA = Math.sin(gest.t * 26) * .13 * env; else gY = Math.max(0, Math.sin(gest.t * 18)) * 16 * env;
        if (u >= 1) gest = null; }

      /* Sprechen: Takt aus der laufenden Stimme (Datei oder Sprachausgabe) */
      const speaking = o.talk ? o.talk() : BPuppet.speaking();
      if (speaking) { if (time > talkNext) { talkTo = Math.random() < .2 ? 0 : .45 + Math.random() * .55; talkNext = time + .07 + Math.random() * .12; } }
      else talkTo = 0;
      talkLv += (talkTo - talkLv) * Math.min(1, dt * 22);

      S.forEach(s => step(s, dt));

      /* Gitter verformen */
      const br = Math.sin(time * 2.3), pos = mesh.geometry.positions;
      const hx = W * .5, hy = H * .44;                         /* Hals */
      const ang = head.x + gA + Math.sin(time * 1.1) * .025, ca = Math.cos(ang), sa = Math.sin(ang);
      const headY = -talkLv * 7 - gY + Math.sin(time * 2.3 + 1) * 2.5;
      for (let i = 0; i < pos.length; i += 2) {
        let x = base[i], y = base[i + 1]; const v = y / H, u = x / W - .5;
        const hw = Math.min(1, Math.max(0, (.56 - v) / .3)), sm = hw * hw * (3 - 2 * hw);   /* Kopf-Anteil */
        const chest = Math.exp(-((v - .62) ** 2) / .03);
        x += u * W * (.022 * br * chest + .03 * talkLv * sm);  /* Atmen, Wangen beim Sprechen */
        if (sm > 0) { const dx = x - hx, dy = y - hy; x += ((dx * ca - dy * sa + hx) - x) * sm; y += ((dx * sa + dy * ca + hy) - y) * sm + headY * sm; }
        x += lean.x * (1 - v) * H;                             /* Schräglage, oben stärker */
        y -= br * 3 * (1 - v);
        pos[i] = x; pos[i + 1] = y;
      }
      mesh.geometry.getBuffer("aPosition").update();

      /* Stauchen und Strecken um die Füße, Volumen bleibt gleich */
      const s = Math.max(-.3, Math.min(.35, sq.x));
      mesh.scale.set(k * (1 + s), k * (1 - s * .9));
      mesh.y = yOff;
      const hgt = Math.min(1, -yOff / 300);
      shadow.scale.set(k * 1.25 * (1 - hgt * .5) * (1 + s * .4), k * 1.25 * (1 - hgt * .5)); shadow.alpha = 1 - hgt * .6;
    }
  };
  P.pose(o.base, 0);
  if (o.onTap) { mesh.eventMode = "static"; mesh.cursor = "pointer"; mesh.on("pointertap", e => { e.stopPropagation && e.stopPropagation(); o.onTap(P); }); }
  return P;
}
/* läuft gerade eine Stimme? (Datei aus say() oder die Sprachausgabe des Geräts) */
BPuppet.speaking = () => {
  try { if (typeof currentAudio !== "undefined" && currentAudio && !currentAudio.paused && !currentAudio.ended) return true; } catch (e) {}
  return !!(window.speechSynthesis && speechSynthesis.speaking);
};

/* ================= Stufe 2: Tuti als Gliederpuppe (23 Einzelteile) =================
   Kopf, Ohren, Augen, Brauen, Mund, Vorder- und Hinterbeine und ein biegsamer Pinsel-Schwanz.
   Blinzelt, atmet, schaut, spricht mit Mundformen, winkt, jubelt, ist traurig, schläft, springt.
   Gleiche Schnittstelle wie BPuppet; Posen-Namen der alten Bilder werden auf Ausdrücke übersetzt.
   Maße: Bauplan in Einheiten der Original-Teile, Füße bei (550,1250); Texturen sind 0,6-fach gespeichert. */
BRig.PARTS = ["head", "torso", "tail", "ear-L", "ear-R", "front-L-red", "front-R-yellow", "hind-L-green", "hind-R-blue",
  "eyes-open", "eyes-half", "eyes-closed", "brows-neutral", "brows-happy", "brows-sad",
  "mouth-smile", "mouth-laugh", "mouth-sad", "mouth-A-small", "mouth-A-wide", "mouth-E", "mouth-O", "mouth-MB"];
BRig.load = async (X, dir) => { const t = {}; await Promise.all(BRig.PARTS.map(async n => t[n] = await X.Assets.load(dir + n + ".webp"))); return t; };
function BRig(X, o) {
  const T = o.tex, L = 1 / .6, k = (o.height || 300) / 1030, OX = 550, OY = 1250;
  const view = new X.Container(), root = new X.Container();
  const shadow = new X.Graphics().ellipse(0, 0, 330, 46).fill({ color: 0x2a3b1a, alpha: .22 });
  view.addChild(shadow, root);
  /* Teil setzen: (ax,ay) Stelle im Bild, die auf (x,y) liegt; (px,py) Drehpunkt im Bild */
  const part = (n, s, ax, ay, x, y, px, py, mx) => {
    const p = new X.Sprite(T[n]), w = T[n].width * L * s, h = T[n].height * L * s;
    const fx = mx ? -1 : 1; p.anchor.set(mx ? 1 - px : px, py); p.scale.set(s * L * fx, s * L);
    p.position.set(x + (px - ax) * w * fx * fx - OX, y + (py - ay) * h - OY); p.base = { x: p.x, y: p.y, sx: p.scale.x, sy: p.scale.y }; return p; };
  /* Schwanz: biegsames Band (MeshRope) */
  const tailC = new X.Container(), TS = .7 * L, NP = 12, TLEN = T.tail.width * L * .7;
  const tpts = [...Array(NP)].map(() => new X.Point());
  const rope = new X.MeshRope({ texture: T.tail, points: tpts }); tailC.addChild(rope); tailC.scale.set(TS); tailC.position.set(420 - OX, 1110 - OY);
  const hindL = part("hind-L-green", .8, .45, 1, 370, 1250, .6, .3), hindR = part("hind-R-blue", .8, .45, 1, 730, 1250, .6, .3, 1);
  const body = new X.Container(); body.position.set(0, 1195 - OY);
  const torso = new X.Sprite(T.torso); torso.anchor.set(.5, 1); torso.scale.set(.92 * L); body.addChild(torso);
  const armL = part("front-L-red", .76, .5, 1, 478, 1255, .45, .14, 1), armR = part("front-R-yellow", .76, .5, 1, 622, 1255, .45, .14);
  const hc = new X.Container(); const NY = 840; hc.position.set(0, NY - OY);
  const hp = (n, s, ax, ay, x, y, px = ax, py = ay, mx) => { const p = part(n, s, ax, ay, x + OX, y + OY - (NY - OY) + 0, px, py, mx); return p; };
  /* Kopf-Teile relativ zum Hals (0,0) */
  const rel = (n, s, ax, ay, x, y, px, py) => { const p = new X.Sprite(T[n]); const w = T[n].width * L * s, h = T[n].height * L * s;
    p.anchor.set(px ?? ax, py ?? ay); p.scale.set(s * L); p.position.set(x + ((px ?? ax) - ax) * w, y + ((py ?? ay) - ay) * h); p.base = { x: p.x, y: p.y }; return p; };
  const earL = rel("ear-L", .66, .5, .5, -150, -400, .62, .92), earR = rel("ear-R", .66, .5, .5, 150, -400, .38, .92);
  earL.r0 = -.38; earR.r0 = .38;
  const head = rel("head", .98, .5, 1, 0, 38);
  const eyes = rel("eyes-open", .78, .5, .5, 0, -240), brows = rel("brows-neutral", .78, .5, .5, 0, -335), mouth = rel("mouth-smile", .6, .5, .2, 0, -118);
  hc.addChild(earL, earR, head, eyes, brows, mouth);
  root.addChild(tailC, hindL, hindR, body, armL, armR, hc);
  const eyeT = { o: T["eyes-open"], h: T["eyes-half"], c: T["eyes-closed"] };
  const setTex = (sp, n) => { const t = T[n]; if (sp.texture !== t) sp.texture = t; };

  const spring = (kk = 120, dd = 12) => ({ x: 0, v: 0, t: 0, kk, dd });
  const step = (s, dt) => { s.v += ((s.t - s.x) * s.kk - s.v * s.dd) * dt; s.x += s.v * dt; };
  const sq = spring(260, 14), lean = spring(90, 9), hA = spring(140, 11), hY = spring(160, 14), aL = spring(150, 13), aR = spring(150, 13),
    lL = spring(150, 13), lR = spring(150, 13), eL = spring(90, 6), eR = spring(90, 6), tl = spring(40, 5), look = spring(60, 10);
  const SP = [sq, lean, hA, hY, aL, aR, lL, lR, eL, eR, tl, look];

  let time = Math.random() * 9, mode = "idle", modeUntil = 0, air = null, lastX = 0, lastHA = 0;
  let blinkAt = time + 1 + Math.random() * 3, blinkT = -1, idleAt = time + 2, gest = null;
  let talkLv = 0, talkNext = 0, viseme = "mouth-MB";
  const MODES = { "03-wartet": "idle", "01-sitzt": "idle", "02-steht": "idle", "04-tupft": "dab", "05-stempelt": "stamp", "06-springt": "air",
    "07-jubelt": "cheer", "08-schuettelt": "no", "09-traurig": "sad", "10-malt": "happy", "11-schlaeft": "sleep", "12-winkt": "wave" };

  const P = {
    view, k, rig: true,
    get busy() { return !!air; },
    place(x, y) { view.x = x; view.y = y; lastX = x; },
    pose(n, ms = 900) { const m = MODES[n] || n; if (m !== mode) { gest = { t: 0 }; if (m === "stamp" || m === "dab") sq.v -= 3; } mode = m; modeUntil = ms ? time + ms / 1000 : 1e9; if (m === "no") P.no(); },
    hop() { if (air) return; return P.jump(view.x, view.y, { h: 70, ms: 300 }); },
    poke() { sq.v -= 9; lean.v += (Math.random() < .5 ? -1 : 1) * 9; hA.v += 6; eL.v -= 8; eR.v += 8; tl.v += 6; blinkT = 0; },
    no() { gest = { kind: "no", t: 0, d: .9 }; },
    yes() { gest = { kind: "yes", t: 0, d: .7 }; },
    cheer() { P.pose("07-jubelt", 1600); return P.jump(view.x, view.y, { h: 170, ms: 620 }); },
    jump(x, y, opt = {}) {
      const h = Math.max(50, Math.min(opt.h ?? 180 + Math.hypot(x - view.x, y - view.y) * .25, Math.min(view.y, y) - (o.height || 300) * 1.05 - (o.top ?? 8)));
      const ms = opt.ms ?? 520 + Math.hypot(x - view.x, y - view.y) * .45;
      return new Promise(res => { air = { phase: 0, t: 0, a: { x: view.x, y: view.y }, b: { x, y }, h, d: ms / 1000, res, land: opt.land }; sq.t = .18; });
    },
    update(dt) {
      dt = Math.min(dt, 1 / 20); time += dt;
      if (modeUntil && time > modeUntil) { modeUntil = 0; mode = "idle"; }
      let yOff = 0, flying = false;
      if (air) { air.t += dt;
        if (air.phase === 0 && air.t > .13) { air.phase = 1; air.t = 0; sq.t = 0; sq.v += 7; }
        if (air.phase === 1) { flying = true;
          const u = Math.min(1, air.t / air.d), e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
          view.x = air.a.x + (air.b.x - air.a.x) * e; view.y = air.a.y + (air.b.y - air.a.y) * e; yOff = -Math.sin(u * Math.PI) * air.h;
          sq.t = u < .5 ? -.14 : -.05;
          if (u >= 1) { const r = air.res; sq.t = 0; sq.v += 11; lean.v -= (air.b.x - air.a.x) * .02; eL.v += 10; eR.v -= 10; air.land && air.land(); air = null; r(); } } }
      const vx = (view.x - lastX) / Math.max(dt, 1e-3); lastX = view.x;
      lean.t = Math.max(-.2, Math.min(.2, -vx * .0003));
      const m = flying ? "air" : mode, g = gest; if (g) g.t += dt;

      /* Zielwerte je Ausdruck */
      let aLt = 0, aRt = 0, lLt = 0, lRt = 0, hAt = 0, hYt = 0, eLt = 0, eRt = 0, brow = "brows-neutral", mo = "mouth-smile", eye = null, br = 2.3;
      if (m === "air") { aLt = 1.2; aRt = -1.2; lLt = .45; lRt = -.45; mo = "mouth-O"; brow = "brows-happy"; eLt = -.25; eRt = .25; }
      if (m === "cheer") { aLt = 2.5 + Math.sin(time * 14) * .25; aRt = -2.5 - Math.sin(time * 14 + 1) * .25; mo = "mouth-laugh"; brow = "brows-happy"; eye = "c"; }
      if (m === "happy") { mo = "mouth-laugh"; brow = "brows-happy"; aRt = -.5 + Math.sin(time * 9) * .3; }
      if (m === "wave") { aRt = -2.55 + Math.sin(time * 13) * .38; mo = "mouth-laugh"; brow = "brows-happy"; hAt = -.08; }
      if (m === "dab") { const u = g ? g.t : 1; aRt = u < .18 ? -.9 : u < .4 ? .15 : 0; mo = "mouth-laugh"; brow = "brows-happy"; }
      if (m === "stamp") { const u = g ? g.t : 1; const up = u < .2 ? 1 : 0; aLt = .8 * up; aRt = -.8 * up; mo = up ? "mouth-O" : "mouth-laugh"; brow = "brows-happy"; if (g && !g.st && u >= .2) { g.st = 1; sq.v -= 7; } }
      if (m === "no") { mo = "mouth-sad"; brow = "brows-sad"; eLt = .25; eRt = -.25; }
      if (m === "sad") { mo = "mouth-sad"; brow = "brows-sad"; eLt = .55; eRt = -.55; hAt = .1; hYt = 18; eye = "h"; br = 1.4; }
      if (m === "sleep") { mo = "mouth-MB"; eye = "c"; hAt = .16; hYt = 30; eLt = .35; eRt = -.35; br = 1.1; }
      if (m === "idle" && time > idleAt && !air) { look.t = (Math.random() - .5) * 2; hA.t = look.t * .06; idleAt = time + 2 + Math.random() * 3.5;
        if (Math.random() < .3) { (Math.random() < .5 ? eL : eR).v += (Math.random() < .5 ? -1 : 1) * 7; } }
      if (m !== "idle") { hA.t = hAt; look.t = 0; }
      if (g && g.kind === "no") { const u = g.t / g.d; hA.t = Math.sin(g.t * 24) * .16 * Math.sin(Math.min(1, u) * Math.PI); if (u >= 1) gest = null; }
      if (g && g.kind === "yes") { const u = g.t / g.d; hYt += Math.max(0, Math.sin(g.t * 18)) * 22 * Math.sin(Math.min(1, u) * Math.PI); if (u >= 1) gest = null; }
      aL.t = aLt; aR.t = aRt; lL.t = lLt; lR.t = lRt; hY.t = hYt; eL.t = eLt; eR.t = eRt;
      tl.t = Math.sin(time * 1.7) * .35 + (m === "cheer" || m === "wave" ? Math.sin(time * 9) * .5 : 0);

      /* Sprechen: Mundformen im Takt */
      const speaking = o.talk ? o.talk() : BPuppet.speaking();
      if (speaking && m !== "sleep") { if (time > talkNext) { const r = Math.random(); viseme = r < .15 ? "mouth-MB" : r < .4 ? "mouth-A-small" : r < .6 ? "mouth-E" : r < .8 ? "mouth-A-wide" : "mouth-O"; talkNext = time + .07 + Math.random() * .1; talkLv = viseme === "mouth-MB" ? 0 : 1; } mo = viseme; }
      else talkLv = 0;

      /* Blinzeln */
      if (blinkT < 0 && time > blinkAt) blinkT = 0;
      let et = eye ? eyeT[eye] : eyeT.o;
      if (blinkT >= 0 && !eye) { blinkT += dt; et = blinkT < .05 ? eyeT.h : blinkT < .11 ? eyeT.c : blinkT < .16 ? eyeT.h : eyeT.o;
        if (blinkT > .16) { blinkT = -1; blinkAt = time + (Math.random() < .2 ? .25 : 2 + Math.random() * 3.5); } }
      if (eyes.texture !== et) eyes.texture = et;
      setTex(brows, brow); setTex(mouth, mo);

      SP.forEach(s => step(s, dt));
      /* Ohren reagieren auf Kopfbewegung */
      const dA = (hA.x - lastHA) / Math.max(dt, 1e-3); lastHA = hA.x; eL.v -= dA * .5 * dt * 60; eR.v -= dA * .5 * dt * 60;

      /* Anwenden */
      const b = Math.sin(time * br);
      body.scale.set(1 - .008 * b, 1 + .018 * b);
      hc.rotation = hA.x + lean.x * .5; hc.y = NY - OY + hY.x - 8 * b - talkLv * 5; hc.x = lean.x * 120;
      earL.rotation = earL.r0 + eL.x + Math.sin(time * 2.1) * .02; earR.rotation = earR.r0 + eR.x - Math.sin(time * 2.3) * .02;
      eyes.x = eyes.base.x + look.x * 9; brows.x = brows.base.x + look.x * 7; brows.y = brows.base.y - (brow === "brows-happy" ? 6 : 0) - talkLv * 3;
      armL.rotation = aL.x; armR.rotation = aR.x; hindL.rotation = lL.x; hindR.rotation = lR.x;
      body.rotation = lean.x * .4;
      /* Schwanz-Band */
      const a0 = -2.75 + tl.x * .35;
      let px = 0, py = 0; const seg = TLEN / (NP - 1) / TS;
      for (let i = 0; i < NP; i++) { const u = i / (NP - 1), a = a0 + u * (1.5 + tl.x * .6) + Math.sin(time * 2.6 - u * 3) * .18 * u;
        tpts[i].x = px; tpts[i].y = py; px += Math.cos(a) * seg; py += Math.sin(a) * seg; }
      const s = Math.max(-.3, Math.min(.35, sq.x));
      root.scale.set(k * (1 + s), k * (1 - s * .9)); root.y = yOff;
      const hgt = Math.min(1, -yOff / 300);
      shadow.scale.set(k * 1.0 * (1 - hgt * .5) * (1 + s * .4), k * (1 - hgt * .5)); shadow.alpha = 1 - hgt * .6;
    }
  };
  if (o.onTap) { root.eventMode = "static"; root.cursor = "pointer"; root.hitArea = new X.Rectangle(-330, -1050, 660, 1050); root.on("pointertap", () => o.onTap(P)); }
  P.update(0);
  return P;
}

/* ================= Stufe 3: Tuti aus echten Animations-Clips =================
   Bildfolgen aus KI-Animation (einfarbiger Hintergrund, freigestellt).
   Satz a (sofort geladen): Stehen, Hüpfen, Winken.  Satz b (im Hintergrund): Sprechen, Jubeln, Traurig, Nein, großer Sprung.
   Gleiche Schnittstelle wie BPuppet/BRig. Zwischen den Clips wird weich übergeblendet. */
BClip.SETS = { a: { dir: "img/welt1/clip/tuti/", k: 1, ay: 1.048 }, b: { dir: "img/welt1/clip/tuti2/", k: 377 / 364 * 1.05, ay: .985 } };
BClip.CLIPS = { hop: ["a", 32, 47], idle: ["a", 48, 64], wave: ["a", 66, 123],
  talk: ["b", 0, 72], cheer: ["b", 74, 118], sad: ["b", 168, 228], no: ["b", 229, 283], jump: ["b", 284, 325, 291, 317] };
BClip.loadSet = async (X, set, T = {}) => { const ids = new Set();
  Object.values(BClip.CLIPS).forEach(([s, a, b]) => { if (s === set) for (let i = a; i <= b; i++) ids.add(i); });
  await Promise.all([...ids].map(async i => T[set + i] = await X.Assets.load(BClip.SETS[set].dir + String(i).padStart(3, "0") + ".webp")));
  return T; };
BClip.load = X => BClip.loadSet(X, "a");
function BClip(X, o) {
  const T = o.tex, FPS = 24, k0 = (o.height || 300) / T["a" + BClip.CLIPS.idle[1]].height;
  const has = n => { const c = BClip.CLIPS[n]; return c && T[c[0] + c[1]] && T[c[0] + c[2]]; };
  BClip.loadSet(X, "b", T).catch(() => {});                       /* Satz b im Hintergrund */
  const view = new X.Container(), body = new X.Container();
  const shadow = new X.Graphics().ellipse(0, 0, 150, 26).fill({ color: 0x2a3b1a, alpha: .22 });
  const A = new X.Sprite(T["a" + BClip.CLIPS.idle[1]]), B = new X.Sprite(A.texture);
  [A, B].forEach(sp => sp.anchor.set(.5, .985)); B.alpha = 0;
  body.addChild(B, A); view.addChild(shadow, body);
  const spring = (kk = 120, dd = 12) => ({ x: 0, v: 0, t: 0, kk, dd });
  const step = (sp, dt) => { sp.v += ((sp.t - sp.x) * sp.kk - sp.v * sp.dd) * dt; sp.x += sp.v * dt; };
  const sq = spring(260, 14), wob = spring(110, 8);
  let time = 0, clip = "idle", f = BClip.CLIPS.idle[1], dir = 1, acc = 0, fade = 0, queue = null, air = null, shake = 0, hold = 0, bk = 1;
  const tex = () => { const c = BClip.CLIPS[clip]; return T[c[0] + f]; };
  const play = (n, then, ms) => { if (!has(n)) return false; B.texture = A.texture; B.scale.copyFrom(A.scale); B.anchor.y = A.anchor.y; B.alpha = 1; fade = 1;
    clip = n; f = BClip.CLIPS[n][1]; dir = 1; acc = 0; queue = then || null; hold = ms ? time + ms / 1000 : 0; return true; };
  const MAP = { "12-winkt": "wave", "07-jubelt": "cheer", "06-springt": "hop", "04-tupft": "hop", "05-stempelt": "hop", "10-malt": "wave", "09-traurig": "sad", "08-schuettelt": "no" };
  const P = {
    view, k: k0, clip: true, get state() { return { clip, f, air: !!air }; },
    get busy() { return !!air; },
    place(x, y) { view.x = x; view.y = y; },
    pose(n, ms) { const c = MAP[n]; if (!c) return; if (c === "no" && !has("no")) { shake = .9; return; }
      if (c === "cheer" && !has("cheer")) return play("hop"); if (c === "sad" && !has("sad")) return; if (c !== clip || c === "hop") play(c, null, c === "sad" ? ms : 0); },
    hop() { if (!air) play("hop"); },
    poke() { sq.v -= 8; wob.v += (Math.random() < .5 ? -1 : 1) * 6; },
    no() { if (!play("no")) shake = .9; },
    yes() { sq.v -= 4; },
    cheer() { return play("cheer") || play("hop"); },
    jump(x, y, opt = {}) {
      const big = has("jump"), c = BClip.CLIPS[big ? "jump" : "hop"];
      const delay = big ? (c[3] - c[1]) / FPS : 0, d = big ? (c[4] - c[3]) / FPS : (c[2] - c[1] + 1) / FPS;
      const h = Math.max(30, Math.min(opt.h ?? 90 + Math.hypot(x - view.x, y - view.y) * .15, Math.min(view.y, y) - (o.height || 300) - 8));
      play(big ? "jump" : "hop");
      return new Promise(res => { air = { t: -delay, a: { x: view.x, y: view.y }, b: { x, y }, h: big ? h * .5 : h, d: Math.max(.45, d), res }; });
    },
    update(dt) {
      dt = Math.min(dt, 1 / 20); time += dt;
      /* Sprechen: Mund-Clip, solange eine Stimme läuft und nichts anderes spielt */
      const speaking = o.talk ? o.talk() : BPuppet.speaking();
      if (speaking && clip === "idle" && has("talk")) play("talk");
      if (!speaking && clip === "talk") play("idle");
      acc += dt * FPS;
      while (acc >= 1) { acc -= 1; const c = BClip.CLIPS[clip], a = c[1], b = c[2];
        if (clip === "idle") { f += dir; if (f >= b || f <= a) dir = -dir; }
        else if (clip === "talk" && speaking) { f++; if (f > b) f = a + 6; }
        else if (hold && time < hold && f >= b - 8) { f = b - 8 + ((f - (b - 8) + 1) % 8); }
        else { f++; if (f > b) { const q = queue; play("idle"); if (q) q(); } } }
      const t = tex(); if (t) A.texture = t;
      const set = BClip.CLIPS[clip][0]; bk += ((BClip.SETS[set].k) - bk) * Math.min(1, dt * 30);
      if (fade > 0) { fade = Math.max(0, fade - dt * 8); B.alpha = fade; }
      let yOff = 0;
      if (air) { air.t += dt; const u = Math.max(0, Math.min(1, air.t / air.d)), e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        view.x = air.a.x + (air.b.x - air.a.x) * e; view.y = air.a.y + (air.b.y - air.a.y) * e; yOff = -Math.sin(u * Math.PI) * air.h;
        if (u >= 1) { const r = air.res; air = null; sq.v += 6; r(); } }
      step(sq, dt); step(wob, dt); shake = Math.max(0, shake - dt);
      const s = Math.max(-.25, Math.min(.3, sq.x)), br = Math.sin(time * 2.3) * .01, kk = k0 * (set === "a" ? 1 : BClip.SETS.b.k);
      A.scale.set(kk); A.anchor.y = BClip.SETS[set].ay; body.scale.set(1 + s - br * .5, 1 - s * .9 + br);
      body.rotation = wob.x * .08 + Math.sin(time * 30) * .07 * shake;
      body.y = yOff;
      const hgt = Math.min(1, -yOff / 300);
      shadow.scale.set(k0 * 1.2 * (1 - hgt * .5)); shadow.alpha = 1 - hgt * .6;
    }
  };
  if (o.onTap) { body.eventMode = "static"; body.cursor = "pointer"; body.on("pointertap", () => o.onTap(P)); }
  return P;
}

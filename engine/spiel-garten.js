/* Garten der Farben – the living 3D game. Tuti stands on her tree stump, the garden has lost its colours.
   Things fall from the sky, roll, bump into each other, can be carried, thrown or tapped into the pot with the asked colour.
   Every hit paints a piece of the garden; a full pot shoots up like a fountain. Rules and sentences are those of garten.js (G3). */
async function gartenLebt() {
  const my = ++run; show("play"); const P = $("#play"); P.innerHTML = ""; S.level = S.level || 1;
  if (!document.getElementById("s3css")) document.head.append(el("style", { id: "s3css" }, `
.s3{position:fixed;inset:0;z-index:30;background:#c9d2c4;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
.s3 .top{position:absolute;z-index:2;left:0;right:0;top:0;display:flex;align-items:flex-start;gap:10px;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 0 max(12px,env(safe-area-inset-left));pointer-events:none}.s3 .top>*{pointer-events:auto}
.s3 .top .icon{flex:none;width:60px;height:60px;min-width:60px;font-size:26px;padding:0}.s3 .mid{flex:1;display:grid;justify-items:center;gap:8px;min-width:0;pointer-events:none}.s3 .mid>*{pointer-events:auto}
.s3 .ask{margin:0;cursor:pointer;box-shadow:0 5px 0 #3a2a5530;min-height:52px;display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:0 6px;text-align:center;max-width:min(460px,100%)}.s3 .ask:empty{visibility:hidden}
.s3 .dots{display:flex;gap:8px;background:#fffaf0cc;border-radius:20px;padding:6px 10px}.s3 .dots span{width:20px;height:20px;border-radius:50%;opacity:.38;transform:scale(.8);transition:.4s}.s3 .dots .got{opacity:1;transform:none;box-shadow:0 0 0 3px #fff}
.s3 .lv{flex:none;display:grid;gap:6px}.s3 .lv button{min-width:48px;min-height:48px;width:48px;padding:0;border-radius:16px;font-size:20px;line-height:1}
.s3 .wait{position:absolute;inset:0;display:grid;place-items:center;font-size:70px;animation:pulse 1s infinite}
@media(max-width:560px){.s3 .top{gap:6px}.s3 .ask{font-size:16px;padding:8px 10px;border-radius:18px}.s3 .top .icon{width:52px;height:52px;min-width:52px}.s3 .lv button{width:46px;min-width:46px}}
@media(max-height:480px){.s3 .lv{display:flex}.s3 .ask{min-height:46px;font-size:17px;padding:6px 14px}.s3 .mid{gap:5px}}`));
  const order = shuffle(G3.cols.slice()), box = el("div", { class: "s3" }, `<div class="wait">🎨</div><div class="top"><div class="mid"><div class="ask"></div><div class="dots">${order.map((c, k) => `<span style="background:${COL[c]}" data-k="${k}"></span>`).join("")}</div></div><div class="lv" role="group" aria-label="Stufe">${[1, 2, 3].map(n => `<button data-l="${n}" aria-label="Stufe ${n}" ${S.level === n ? 'class="big"' : ""}>${n}</button>`).join("")}</div></div>`);
  box.querySelector(".top").prepend(back(leave)); P.append(box); box.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { S.level = +b.dataset.l; save(); gartenLebt(); });
  const ask = box.querySelector(".ask"), alive = () => my === run && document.body.contains(box) && P.classList.contains("on"), old = () => { if (alive()) gartenSpiel(); };
  const wide = { tilt: 13, top: 1.24, mid: .35, pad: [.15, .035], halfW: 1.62, front: .80, near: 1.30, far: -.42, potZ: .22, back: -.62, pots: [["rot", -1.26, .22], ["gelb", -.78, .22], ["blau", .78, .22], ["gruen", 1.26, .22]], see: [[-1.48, .08, .3], [1.48, .08, .3], [-1.34, -.24, 1.16], [1.34, -.24, 1.16], [0, 1.24, 0]] };
  const tall = { tilt: 23, top: 1.24, mid: .5, pad: [.17, .03], halfW: .92, front: 1.12, near: 1.62, far: .2, potZ: .72, back: -.62, px: .52, pots: [["rot", -.69, .72], ["gelb", -.23, .72], ["blau", .23, .72], ["gruen", .69, .72]], see: [[-.90, .10, .72], [.90, .10, .72], [-.74, -.24, 1.5], [.74, -.24, 1.5], [0, 1.24, 0]] };
  let B; try { B = await BUEHNE.open(box, { figure: "img/rig/tuti3d", set: "garten", picture: "img/garten/garten-leer.webp", grass: .735, podium: .24, podiumR: .46, grey: true, alive, lost: old, quality: window.S3Q, layout: (w, h) => w / h > 1.05 ? wide : tall }); } catch (e) { console.warn("3D:", e.message); return old(); }
  if (!alive()) return B.close(); const { F, V, T } = B, HEX = { rot: 0xe5251f, gelb: 0xffc814, blau: 0x1f74ee, gruen: 0x35b23c };
  for (const c of G3.cols) B.pot(c, HEX[c]); box.querySelector(".wait").remove(); B.start(); const gl = S3.now = { B, box, order };

  const n = [6, 8, 10][S.level - 1], want = [2, 3, 4][S.level - 1], rnd = (a, b) => a + Math.random() * (b - a); let R = 0, got = 0, busy = true, calm = 0, mad = 0; const wait = s => new Promise(ok => { const t = B.time + s; timers.push([t, ok]); }), timers = [];
  gl.state = () => ({ R, got, busy, c: order[R] }); const col = t => t.name.split("-")[0];
  const talk = ids => { calm = 0; return say(ids); }, show_ = (n, over) => { const p = F.playing(); if (over || !p || !/cheer|dance|yes/.test(p)) F.play(n); };

  function deal() { busy = false; const c = order[R], rest = G3.cols.filter(x => x !== c); for (const k of G3.cols) B.pots[k].ask = k === c;
    const list = shuffle(shuffle(G3.things[c].slice()).slice(0, want).map(t => c + "-" + t).concat(shuffle(rest.flatMap(o => G3.things[o].map(t => o + "-" + t)))).slice(0, n)); const cols = B.halfW > 1.2 ? 5 : 3;
    list.forEach((name, i) => { const x = ((i % cols) + .5) / cols * 2 - 1, z = B.front + (Math.floor(i / cols) - .5) * .26; wait(.12 + i * .13).then(() => alive() && B.thing(name, V(x * (B.halfW - .22) + rnd(-.05, .05), rnd(1.5, 1.9), z), (n > 8 ? .26 : .285) * (B.halfW > 1.2 ? 1 : 1.06))); });
    ask.innerHTML = `Tipp auf alles, was <span class="chip" style="background:${COL[c]}"></span> <b>${NAME[c]}</b> ist!`; const line = () => talk(["spiel_start", c, "ist"]); ask.onclick = () => { BUEHNE.wake(); line(); }; line(); const s = B.pots[c].at.x < 0 ? "pointL" : "pointR"; wait(1.5).then(() => alive() && !busy && !F.playing() && F.play(s)); }
  const clear = () => { for (const t of B.things.slice()) { t.gone = true; t.b.velocity.set(rnd(-.6, .6), rnd(2, 3), rnd(-.3, .3)); wait(.45).then(() => B.remove(t)); } };

  B.on.fits = (t, pot) => col(t) === order[R] && pot.name === order[R];      /* a clumsy throw of the right thing still arrives */
  B.on.pick = () => { calm = 0; };
  B.on.tap = t => { if (busy) return; if (col(t) === order[R]) return B.send(t, B.pots[order[R]]); no(t); t.b.velocity.y = 1.5; t.b.angularVelocity.y = rnd(-1, 1) > 0 ? 9 : -9; };
  function no(t) { show_("no"); fx("no"); talk("falsch_" + col(t)); F.lookAt(V().copy(t.b.position)); }
  B.on.potTap = () => { calm = 0; };
  B.on.bump = (t, part, d) => { calm = 0; if (busy) return; F.poke(part, d); (part === "head" ? BUEHNE.SOUND.boing : BUEHNE.SOUND.giggle)(); };
  B.on.inPot = async (t, pot) => { const c = order[R]; if (busy || col(t) !== c || pot.name !== c) { const quiet = busy; B.spit(t, pot); if (!quiet) no(t); return; }
    B.remove(t); got++; pot.to = got / want; talk("richtig_" + c); B.colour(pot.mouth(), .20 + .05 * got); B.colour(V(rnd(-B.halfW, B.halfW) * .8, rnd(-.1, .7), -.5), .17 + .03 * got); if (got < want) return show_(got % 2 ? "yes" : "clap", true);
    /* the pot is full: fountain! */
    busy = true; pot.ask = false; const dot = box.querySelector(`[data-k="${R}"]`); await wait(.75); if (!alive()) return; dot && dot.classList.add("got"); fountain(pot, 1.5); F.play("cheer"); B.sound.full(); B.colour(pot.mouth(), .55 + R * .1); await Promise.all([talk("backe_voll"), wait(2.6)]); if (!alive()) return; clear(); await wait(.7); if (!alive()) return; R++; got = 0; R < order.length ? deal() : finale(); };
  const jets = []; function fountain(pot, d) { B.sound.fountain(); pot.kick(0, 0, 1.6); jets.push({ pot, t: B.time + d, n: 0 }); }
  async function finale() { busy = true; ask.innerHTML = ""; B.colourAll(); F.play("dance"); fx("win"); G3.cols.forEach((c, i) => { wait(i * .55).then(() => alive() && fountain(B.pots[c], 2.6)); }); await Promise.all([talk("spiel_ende"), wait(6.6)]); if (alive()) finishStation(); }

  B.on.frame = dt => { for (let i = timers.length; i--;) if (B.time >= timers[i][0]) timers.splice(i, 1)[0][1](); for (let i = jets.length; i--;) { const j = jets[i]; j.n += dt * 95; const p = j.pot.mouth(); while (j.n > 1) { j.n--; B.splash(p.clone().setY(p.y - .02), j.pot.hex, 1, 1.55); } j.pot.wave = 1; if (B.time > j.t) jets.splice(i, 1); }
    /* nobody plays for a while: the right things hop, Tuti shows the pot – no words, no pressure */
    if (!busy) { calm += dt; if (calm > 9) { calm = 3; mad++; const c = order[R]; for (const t of B.things) if (col(t) === c && t.state === "free") { t.b.velocity.y = 1.7; t.sv += 3; } show_(B.pots[c].at.x < 0 ? "pointL" : "pointR"); } } };
  F.play("wave"); wait(.9).then(() => alive() && deal());
}
const S3 = {};

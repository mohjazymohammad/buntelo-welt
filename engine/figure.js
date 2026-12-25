/* =====================================================================
   FIGURE – a living character built from the layers of scripts/rig_build.py
   Drawn with PixiJS. Every layer is a small net (mesh) that bends; springs give the weight.

     const data = await FIGURE.load("buntelo");      // once
     const b = FIGURE.create(data);                  // b.view = Pixi container, feet at (0,0)
     app.ticker.add(t => b.tick(t.deltaMS / 1000));
     b.lookAt(x, y)      finger position in the coordinates of b.view (null = nobody there)
     b.play("wave")      wave pointL pointR cheer dance clap think surprise sad eat spit paint sleep wake walkIn walkOut
     b.mood = "happy"    neutral happy sad sleepy        b.tap(x, y)  a finger pokes him
     b.on = (event) => {}   "clap" "land" "bite" "spit" "boing" "step" "drawn" … for sounds and sparks
   The games only use these names, never the layers.
   All numbers are pixels of the original drawing (1024 x 1536).
   ===================================================================== */
const FIGURE = (() => {
  const { sin, cos, abs, min, max, PI, exp, hypot, atan2, acos, sqrt } = Math, RAD = PI / 180;
  const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, k) => a + (b - a) * k, ease = t => (t = clamp(t), t * t * (3 - 2 * t)), rnd = (a, b) => a + Math.random() * (b - a);
  const pulse = (t, a, b, soft = .18) => ease((t - a) / soft) * ease((b - t) / soft);           /* 0 → 1 → 0 between the times a and b */
  const GROUND = 1440, CX = 512, NECK = [516, 880];

  /* arm drawings: shoulder, elbow, wrist, tip on the sheet bt-arme.png; out: the drawing reaches away from the body */
  const ARM = {
    haengt: { p: [[215, 135], [268, 220], [297, 305], [312, 425]], out: 1, hand: (x, y) => y > 305 },
    winkt: { p: [[690, 358], [765, 298], [808, 215], [835, 95]], out: 1, hand: (x, y) => y < 215 },
    zeigt: { p: [[1148, 252], [1222, 256], [1312, 250], [1462, 212]], out: 1, hand: x => x > 1312 },
    kreide: { p: [[172, 690], [186, 790], [268, 800], [345, 790]], out: -1, tool: [398, 652], hand: x => x > 262 },
    nuss: { p: [[680, 705], [700, 808], [775, 832], [860, 775]], out: -1, tool: [848, 765], hand: x => x > 765 },
    klatscht: { p: [[1190, 705], [1215, 808], [1345, 820], [1412, 735]], out: -1, hand: x => x > 1345 }
  };
  const dirs = p => [0, 1, 2].map(i => atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0])), lens = p => [0, 1, 2].map(i => hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
  for (const a of Object.values(ARM)) { a.th = dirs(a.p); a.len = lens(a.p); a.pose = a.out > 0 ? a.th : a.th.map(t => PI - t); }

  /* ---------- loading ---------- */
  async function load(name, base = "img/rig/") {
    const [d, sheet, eye] = await Promise.all([fetch(base + name + ".json").then(r => r.json()), PIXI.Assets.load(base + name + ".webp"), PIXI.Assets.load(base + name + "-auge.png")]);
    return { d, sheet, eye };
  }

  /* ---------- a layer as a net ---------- */
  function net(D, name, nx, ny) {
    const { at, on } = D.d.parts[name], [W, H] = D.d.sheet, n = (nx + 1) * (ny + 1), rest = new Float32Array(n * 2), uv = new Float32Array(n * 2), idx = new Uint32Array(nx * ny * 6);
    let i = 0, k = 0;
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++, i += 2) { rest[i] = mix(on[0], on[2], x / nx); rest[i + 1] = mix(on[1], on[3], y / ny); uv[i] = (at[0] + at[2] * x / nx) / W; uv[i + 1] = (at[1] + at[3] * y / ny) / H; }
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x, b = a + 1, c = a + nx + 1, d = c + 1; idx.set([a, b, c, b, d, c], k); k += 6; }
    const pos = rest.slice(), geometry = new PIXI.MeshGeometry({ positions: pos, uvs: uv, indices: idx }); geometry.batchMode = "no-batch";
    const mesh = new PIXI.Mesh({ geometry, texture: D.sheet }); mesh.eventMode = "none"; mesh.cullable = false;
    return { name, rest, pos, geometry, mesh, on, nx, ny, bend(f) { for (let i = 0; i < pos.length; i += 2) f(rest[i], rest[i + 1], pos, i); geometry.getBuffer("aPosition").update(); } };
  }

  /* ---------- eyes: white, pupils, eyelids and lashes in one small program ---------- */
  const VERT = `in vec2 aPosition; in vec2 aUV; out vec2 vP; uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix; uniform vec4 uOpen;
    void main(){ vP = (aUV - uOpen.xy) / uOpen.zw; gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.)).xy, 0., 1.); }`;
  const FRAG = `precision highp float; in vec2 vP; out vec4 finalColor; uniform sampler2D uSheet; uniform sampler2D uEye; uniform vec4 uWorldColorAlpha; uniform vec4 uColor;
    uniform vec4 uOpen, uShut, uJoy, uIL, uIR, uCL, uCR; uniform vec2 uSize, uLook, uLid; uniform float uLow, uSmile, uPupil, uLidTilt;
    vec4 pic(vec4 r, vec2 p){ return texture(uSheet, r.xy + clamp(p, vec2(.03, .06), vec2(.97, .94)) * r.zw); }
    vec4 pupil(vec4 c, vec4 part, vec4 col, vec2 q, float w){ vec2 d = (q - c.xy - uLook) / (c.z * uPupil); vec4 t = texture(uSheet, part.xy + part.zw * (d * c.w + .5)); float a = t.a * step(max(abs(d.x), abs(d.y)), 1.02) * w; return vec4(mix(col.rgb, t.rgb / max(t.a, .001), a), col.a); }
    void main(){
      vec2 q = vP * uSize; vec4 e = texture(uEye, vec2(vP.x, vP.y * .5)); float v = e.g * 2. - .5, h = e.b * 160. / uSize.y, right = step(.5, vP.x);
      vec4 c = texture(uSheet, uOpen.xy + vP * uOpen.zw); float full = c.a; c.rgb /= max(c.a, .001);
      float w = smoothstep(.35, .75, e.r); c = pupil(uCL, uIL, c, q, w * (1. - right)); c = pupil(uCR, uIR, c, q, w * right);
      float side = right > .5 ? 1. : -1., out01 = right > .5 ? (q.x - uCR.x) / uCR.z : (uCL.x - q.x) / uCL.z, t = clamp((right > .5 ? uLid.y : uLid.x) + uLidTilt * clamp(out01, -1., 1.3), 0., 1.); float here = step(.001, h);
      c.rgb *= mix(1., .8, here * w * smoothstep(.22, .0, v - t));                                     /* soft shadow of the lid on the eye */
      vec4 z = pic(uShut, vP); z.rgb /= max(z.a, .001); float px = .02;
      if (t > .015) { float k = here * smoothstep(px, -px, v - t); c.rgb = mix(c.rgb, z.rgb, k);
        vec2 up = vec2(vP.x, vP.y - t * h); float l = texture(uEye, vec2(up.x, .5 + clamp(up.y, .004, .996) * .5)).r * step(0., up.y) * (1. - smoothstep(.86, 1., t)); vec4 s = pic(uOpen, up); c.rgb = mix(c.rgb, s.rgb / max(s.a, .001), l * here); }
      if (uLow > .01 && v > 0.) { float k = here * smoothstep(1. - uLow - px, 1. - uLow + px, v), sh = uLow * (1. - smoothstep(1., 1.5, v)) * k; vec4 s = pic(uOpen, vP + vec2(0., sh * h)); c.rgb = mix(c.rgb, s.rgb / max(s.a, .001), k); }   /* laughing cheeks push the skin up */
      vec4 j = pic(uJoy, vP); c.rgb = mix(c.rgb, j.rgb / max(j.a, .001), uSmile);
      finalColor = vec4(c.rgb * full, full) * uColor * uWorldColorAlpha; }`;
  function eyes(D) {
    const N = net(D, "auge_auf", 10, 5), P = D.d.parts, [W, H] = D.d.sheet, r = n => { const a = P[n].at; return new Float32Array([a[0] / W, a[1] / H, a[2] / W, a[3] / H]); };
    const on = P.auge_auf.on, sz = [on[2] - on[0], on[3] - on[1]], ir = s => { const [x, y, q] = D.d.iris[s], b = P["iris_" + s].on; return new Float32Array([x - on[0], y - on[1], q, q / (b[2] - b[0])]); };
    const V = (value, type) => ({ value, type }), vec4 = v => V(v, "vec4<f32>"), vec2 = (a, b) => V(new Float32Array([a, b]), "vec2<f32>"), f = v => V(v, "f32");
    const group = new PIXI.UniformGroup({ uOpen: vec4(r("auge_auf")), uShut: vec4(r("auge_zu")), uJoy: vec4(r("auge_froh")), uIL: vec4(r("iris_l")), uIR: vec4(r("iris_r")), uCL: vec4(ir("l")), uCR: vec4(ir("r")), uSize: vec2(...sz), uLook: vec2(0, 0), uLid: vec2(0, 0), uLow: f(0), uSmile: f(0), uPupil: f(1), uLidTilt: f(0) });
    const shader = PIXI.Shader.from({ gl: { vertex: VERT, fragment: FRAG }, resources: { uSheet: D.sheet.source, uEye: D.eye.source, eye: group } });
    const mesh = new PIXI.Mesh({ geometry: N.geometry, shader }); mesh.eventMode = "none"; N.mesh = mesh; N.u = group.uniforms; return N;
  }

  /* ---------- springs ---------- */
  const spring = (x = 0, w = 12, z = .6) => ({ x, v: 0, to: x, w, z });
  function step(s, dt) { const a = s.w * s.w * (s.to - s.x) - 2 * s.z * s.w * s.v; s.v += a * dt; s.x += s.v * dt; }

  /* ---------- an arm: six drawings on one skeleton, so one can turn into the other while it moves ---------- */
  const SEG = [5, 8, 8, 5], SLIM = .93;
  function curve(p, out) {                /* a soft line through shoulder, elbow, wrist, tip */
    const M = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)], m1 = M(p[0], p[1], .5), m2 = M(p[1], p[2], .5), m3 = M(p[2], p[3], .35); let n = 0;
    const put = (x, y) => { out[n++] = x; out[n++] = y; }, line = (a, b, c) => { for (let i = 0; i < c; i++) put(mix(a[0], b[0], i / c), mix(a[1], b[1], i / c)); };
    const quad = (a, b, d, c) => { for (let i = 0; i < c; i++) { const t = i / c, u = 1 - t; put(u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]); } };
    line(p[0], m1, SEG[0]); quad(m1, p[1], m2, SEG[1]); quad(m2, p[2], m3, SEG[2]); line(m3, p[3], SEG[3]); put(p[3][0], p[3][1]); return n / 2;
  }
  function makeArm(D, side, at) {
    const arts = {}, box = new PIXI.Container(), C = new Float32Array(80);
    for (const [name, a] of Object.entries(ARM)) {
      const N = net(D, "arm_" + name, 7, 9), c = new Float32Array(80), n = curve(a.p, c), bind = new Float32Array(N.rest.length / 2 * 3);
      for (let i = 0, j = 0; i < N.rest.length; i += 2, j += 3) {
        const x = N.rest[i], y = N.rest[i + 1]; let best = 0, bd = 1e9; for (let k = 0; k < n - 5; k++) { const q = hypot(x - c[2 * k], y - c[2 * k + 1]); if (q < bd) bd = q, best = k; } if (a.hand(x, y)) best = n - 3;
        const [tx, ty] = tang(c, best, n), dx = x - c[2 * best], dy = y - c[2 * best + 1]; bind[j] = best; bind[j + 1] = dx * tx + dy * ty; bind[j + 2] = dy * tx - dx * ty;
      }
      N.bind = bind; N.count = n; N.art = a; N.mesh.visible = false; box.addChild(N.mesh); arts[name] = N;
    }
    const A = { side, at, box, now: "haengt", before: null, k: 1, long: 1, tip: [0, 0], tool: [0, 0], ang: [0, 1, 2].map(i => spring(ARM.haengt.pose[i], 13 - i, .62)), len: ARM.haengt.len.slice(), flip: 1,
      /* where = a point of the drawing that the hand (or its tool) should reach; null = the pose of the drawing itself */
      want(art, where, o = {}) {
        if (art !== A.now) { A.before = A.now; A.now = art; A.k = 0; }
        const a = ARM[art]; let t = o.out && a.out < 0 ? a.th.slice() : a.pose.slice(); A.flip = o.out ? 1 : 0;
        if (o.add) t = t.map((v, i) => v + o.add[i] * RAD);
        A.long = 1; if (where) {                      /* two bones reach for the point */
          let l1 = a.len[0], l2 = a.len[1], hx = l2 * cos(t[1]) + a.len[2] * cos(t[2]), hy = l2 * sin(t[1]) + a.len[2] * sin(t[2]);
          if (o.tool && a.tool) { const s = (o.out ? 1 : a.out), w = a.p[1]; hx = s * (a.tool[0] - w[0]); hy = a.tool[1] - w[1]; }
          const L = hypot(hx, hy), off = atan2(hy, hx), x = (where[0] - A.root[0]) * side / SLIM, y = (where[1] - A.root[1]) / SLIM, far = hypot(x, y), long = A.long = clamp(far / (L + l1 - 2), 1, 1.3), d = clamp(far / long, abs(L - l1) + 2, L + l1 - 2), base = atan2(y, x), up = o.elbow || -1;
          const a1 = base + up * acos(clamp((l1 * l1 + d * d - L * L) / (2 * l1 * d), -1, 1)), ex = l1 * cos(a1), ey = l1 * sin(a1), a2 = atan2(d * sin(base) - ey, d * cos(base) - ex) - off, turn = a2; t = [a1, t[1] + turn, t[2] + turn];
        }
        for (let i = 0; i < 3; i++) { let v = t[i]; const b = o.wrap === undefined ? 90 * RAD : o.wrap * RAD; while (v - b > PI) v -= 2 * PI; while (v - b < -PI) v += 2 * PI; A.ang[i].to = v; A.ang[i].w = (o.fast || 13) - i; }
      },
      root: at.slice(), art: () => arts[A.now],
      tick(dt, place) {                   /* place = how the body carries a point */
        A.k = min(1, A.k + dt / .11); A.ang.forEach(s => step(s, dt)); const L = ARM[A.now].len; for (let i = 0; i < 3; i++) A.len[i] += (L[i] * A.long - A.len[i]) * min(1, dt * 14);
        const s = place(at[0], at[1]); A.root = s; let x = 0, y = 0; const P = [[0, 0]]; for (let i = 0; i < 3; i++) { x += A.len[i] * cos(A.ang[i].x); y += A.len[i] * sin(A.ang[i].x); P.push([x, y]); }
        A.tip = [s[0] + side * x * SLIM, s[1] + y * SLIM];
        for (const [name, N] of Object.entries(arts)) {
          const cur = name === A.now, old = name === A.before && A.k < 1; N.mesh.visible = cur || old; if (!cur && !old) continue; N.mesh.alpha = cur ? (A.before ? min(1, A.k * 1.6) : 1) : (A.k > .55 ? 1 - (A.k - .55) / .45 : 1);
          const f = A.flip && N.art.out < 0 ? 1 : N.art.out, Q = f > 0 ? P : P.map(p => [-p[0], p[1]]), n = curve(Q, C), B = N.bind, o = N.pos;
          const map = (k, al, of) => { const [tx, ty] = tang(C, k, n); return [s[0] + side * f * (C[2 * k] + tx * al - ty * of) * SLIM, s[1] + (C[2 * k + 1] + ty * al + tx * of) * SLIM]; };
          for (let i = 0, j = 0; i < o.length; i += 2, j += 3) { const q = map(B[j], B[j + 1], B[j + 2]); o[i] = q[0]; o[i + 1] = q[1]; }
          N.geometry.getBuffer("aPosition").update();
          if (cur && N.art.tool) { if (!N.tb) { const c = new Float32Array(80); curve(N.art.p, c); const e = N.count - 3, [tx, ty] = tang(c, e, N.count), dx = N.art.tool[0] - c[2 * e], dy = N.art.tool[1] - c[2 * e + 1]; N.tb = [e, dx * tx + dy * ty, dy * tx - dx * ty]; } A.tool = map(...N.tb); }
        }
      } };
    return A;
  }
  function tang(c, k, n) { const a = max(0, k - 1), b = min(n - 1, k + 1), x = c[2 * b] - c[2 * a], y = c[2 * b + 1] - c[2 * a + 1], l = hypot(x, y) || 1; return [x / l, y / l]; }

  /* =================== the character =================== */
  function create(D) {
    const view = new PIXI.Container(), all = new PIXI.Container(), front = new PIXI.Container(), head = new PIXI.Container(); view.addChild(all); all.position.set(-CX, -GROUND); all.addChild(front);
    const N = (n, x, y) => net(D, n, x, y), body = N("koerper", 14, 14), shade = N("schatten", 8, 2), skull = N("kopf", 18, 14), earL = N("ohr_l", 5, 5), earR = N("ohr_r", 5, 5), curl = N("locke", 9, 9), browL = N("braue_l", 5, 2), browR = N("braue_r", 5, 2), eye = eyes(D);
    const mouths = {}, mouthBox = new PIXI.Container(); for (const k in D.d.mouth) { const m = mouths[k] = N("mund_" + k, 5, 4); m.mesh.visible = false; mouthBox.addChild(m.mesh); }
    const side = N("seite", 10, 16), sleep = N("schlaeft", 14, 12); side.mesh.visible = sleep.mesh.visible = false; all.addChild(side.mesh, sleep.mesh);
    const armR = makeArm(D, 1, [776, 914]), armL = makeArm(D, -1, [258, 914]);
    head.addChild(skull.mesh, eye.mesh, mouthBox, browL.mesh, browR.mesh, earL.mesh, earR.mesh, curl.mesh); front.addChild(body.mesh, shade.mesh, armL.box, armR.box, head);

    /* springs: name → [start, speed, damping]; low damping = wobbly */
    const X = {}; const def = { sq: [1, 19, .3], lean: [0, 9, .55], sway: [0, 10, .6], tilt: [0, 9, .55], hx: [0, 11, .7], hy: [0, 12, .6], tx: [0, 10, .8], ty: [0, 10, .8], ex: [0, 26, .9], ey: [0, 26, .9], cl: [0, 11, .38], cr: [0, 11, .38], ul: [0, 15, .3], ur: [0, 15, .3], cu: [0, 11, .2], cs: [0, 14, .22], bl: [0, 16, .7], br: [0, 16, .7], bt: [0, 16, .7], fl: [0, 18, .6], fr: [0, 18, .6], lid: [0, 20, .9], low: [0, 14, .8], lt: [0, 14, .8], pu: [1, 14, .6], bag: [0, 10, .25], belly: [0, 13, .2] };
    for (const k in def) X[k] = spring(...def[k]);
    const F = { view, mood: "neutral", talking: false, viseme: null, on: () => {}, armL, armR, X, busy: false, visible: "front" };
    let time = rnd(0, 9), act = null, at = 0, once = {}, finger = null, fingerAge = 9, blink = rnd(1.5, 3), blinkT = -1, gag = rnd(5, 8), glance = [0, 0], glanceT = 1, hop = 0, hopV = 0, joy = 0, joyTo = 0, turn = 1, face = 1, swap = 0, wx = 0, sleepK = 0, mouthNow = "x", mouthOld = "x", mouthK = 1, talkE = 0, lastHx = 0, lastVy = 0, T = null, eaten = 0;
    const kick = (k, v) => { X[k].v += v; };
    const jump = v => { hopV = v; hop = max(hop, .01); };
    const first = (name, t, f) => { if (at >= t && !once[name]) { once[name] = 1; f(); } };

    /* ---------- how the body carries a point ---------- */
    const back = [0, 0];
    function onBody(x, y) {
      const sq = X.sq.x, h = clamp((GROUND - y) / 880, -.05, 1.6), wide = 1 + (1 / sq - 1) * .62 * (1 - .3 * h), br = breath * (.5 + .5 * exp(-(((h - .42) / .3) ** 2)));
      const bw = exp(-(((h - .32) / .24) ** 2)); let X1 = CX + (x - CX) * (wide + br * .012 + X.belly.x * .03 * bw), Y1 = GROUND - (GROUND - y) * sq - br * 7 * min(1, h * 1.4);
      const bagW = clamp((235 - x) / 90) * clamp((y - 800) / 60); if (bagW > 0) { Y1 += bagW * (X.bag.x * 16 - br * 3); X1 -= bagW * abs(X.bag.x) * 5; }
      const l = X.lean.x; X1 += l * 150 * h * h + X.sway.x * 60 * sin(clamp(h, 0, 1) * PI) ; Y1 += l * (x - CX) * .16 * h;
      if (y > 1300) { const w = ease((y - 1330) / 60), s = x < CX ? X.fl.x : X.fr.x; Y1 -= s * 46 * w; X1 += (x < CX ? -1 : 1) * s * 8 * w; }
      return [X1, Y1 - hop];
    }
    /* ---------- how the head carries a point; z = how far it stands out of the face ---------- */
    let nk = [516, 880], na = 0, ns = 1, jaw = 0;
    function onHead(x, y, z, out, i) {
      const u = (x - 516) / 372, w = (y - 610) / 330; if (z === undefined) z = max(0, 1 - u * u * .9 - w * w * .8);
      let X1 = x + X.tx.x * (z * 46 - 13), Y1 = y + X.ty.x * (z * 34 - 10);
      const L = exp(-(((x - 262) / 135) ** 2 + ((y - 740) / 120) ** 2)), R = exp(-(((x - 770) / 135) ** 2 + ((y - 740) / 120) ** 2)); X1 += R * X.cr.x * 62 - L * X.cl.x * 62; Y1 += (R * X.cr.x + L * X.cl.x) * 14 * ((y - 720) / 120);
      if (jaw) Y1 += jaw * 17 * exp(-(((x - 520) / 190) ** 2 + ((y - 830) / 90) ** 2));
      const dx = (X1 - NECK[0]) * (1 + (1 / ns - 1) * .55), dy = (Y1 - NECK[1]) * ns, c = cos(na), s = sin(na); out[i] = nk[0] + dx * c - dy * s; out[i + 1] = nk[1] + dx * s + dy * c;
    }
    const swing = (px, py, ang, sx = 1, sy = 1) => (x, y) => { const c = cos(ang), s = sin(ang), dx = (x - px) * sx, dy = (y - py) * sy; return [px + dx * c - dy * s, py + dx * s + dy * c]; };
    let breath = 0;

    /* =================== movements: every one is a function of its time =================== */
    const heart = u => { const a = u * 2 * PI, x = 16 * sin(a) ** 3, y = -(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)); return [982 + x * 4.5, 786 + y * 4.5]; };
    const HANDS = [512, 1010];
    const ACT = {
      wave: { d: 2.5, f(t) { const k = pulse(t, .02, 2.2), w = sin((t - .3) * 13) * clamp((t - .35) * 4); if (t < 2.15) T.R = ["winkt", null, { add: [6, 26 + w * 15, 22 + w * 27] }]; T.tilt = .10 * k; T.lean = -.09 * k; T.brow = .5 * k; T.mouth = t > .2 && t < 2.1 ? "froh" : null; T.lookX = .1; T.lookY = 0; T.low = .22 * k; first("j", .1, () => { kick("sq", -1.6); kick("cu", 5); }); } },
      pointR: { d: 2.4, f(t) { point(t, 1); } }, pointL: { d: 2.4, f(t) { point(t, -1); } },
      cheer: { d: 2.7, f(t) {
        const up = pulse(t, .12, 2.4, .14), w = sin(t * 15) * 9; if (t > .1 && t < 2.35) { T.R = ["winkt", null, { add: [-6, 20 + w, 12 + w * 1.6], fast: 17 }]; T.L = ["winkt", null, { add: [-6, 20 - w, 12 - w * 1.6], fast: 17 }]; }
        T.sq = t < .14 ? .84 : 1; first("a", .15, () => { jump(1250); F.on("jump"); }); first("b", .98, () => { jump(1050); F.on("jump"); }); T.joy = t > .12 && t < 2.2; T.mouth = up > .3 ? "froh" : null; T.brow = up; T.ears = -.25 * up; T.tilt = sin(t * 7) * .07 * up; T.fl = T.fr = hop > 30 ? .5 : 0; } },
      dance: { d: 5.3, f(t) {
        const b = t * 2.05, n = Math.floor(b), p = b - n, s = n % 2 ? 1 : -1, on = pulse(t, .02, 5.0, .25), hit = sin(p * PI);
        T.lean = s * .22 * on * ease(p * 2.4); T.sway = -s * .42 * on; T.tilt = s * .17 * on; T.sq = 1 - .11 * on * (1 - hit) + .045 * hit; T[s > 0 ? "fl" : "fr"] = .75 * hit * on;
        const phase = Math.floor(b / 4) % 2; if (t < 4.95) { if (!phase) { T.R = ["winkt", null, { add: [s > 0 ? -34 : 18, s > 0 ? -8 : 26, s * 16], fast: 15 }]; T.L = ["winkt", null, { add: [s < 0 ? -34 : 18, s < 0 ? -8 : 26, -s * 16], fast: 15 }]; } else { const r = b * PI; T.R = ["klatscht", [640 + 60 * cos(r), 985 + 55 * sin(r)], { fast: 17 }]; T.L = ["klatscht", [385 + 60 * cos(r + PI), 985 + 55 * sin(r + PI)], { fast: 17 }]; } }
        T.mouth = n % 4 === 3 ? "froh" : "c"; T.joy = n % 4 === 3 && on > .5; T.brow = .5 * on; T.hy = -8 * hit; T.lookX = s * .3; T.lookY = 0; for (let i = 0; i < 12; i++) first("s" + i, i / 2.05, () => { F.on("step"); kick("bag", 7); kick("belly", 5); }); } },
      clap: { d: 2.6, f(t) {
        const on = t > .06 && t < 2.3, b = (t - .22) * 4.6, p = b - Math.floor(b), gap = on ? 78 * abs(cos((t - .22) * 4.6 * PI)) ** .8 : 0; if (on) { T.R = ["klatscht", [HANDS[0] + 3 + gap, HANDS[1] - gap * .15], { fast: 60, add: [0, 0, 24] }]; T.L = ["klatscht", [HANDS[0] - 3 - gap, HANDS[1] - gap * .15], { fast: 60, add: [0, 0, 24] }]; T.handsUp = 1; }
        T.joy = on && t > .5; T.mouth = on ? "froh" : null; T.brow = .5; T.sq = 1 - (on ? .035 * cos((t - .22) * 4.6 * 2 * PI) : 0); T.tilt = sin(t * 5) * .06; for (let i = 0; i < 9; i++) first("c" + i, .33 + i / 4.6, () => { if (at < 2.3) { F.on("clap", (armL.tip[0] + armR.tip[0]) / 2, armL.tip[1] - 30); kick("belly", 3); } }); } },
      think: { d: 3.6, f(t) { const k = pulse(t, .05, 3.2, .25); if (t < 3.15) { T.R = ["haengt", [585, 838 + sin(t * 9) * 4], { fast: 11, wrap: 150 }]; T.over = "R"; } T.tilt = -.13 * k; T.lookX = -.75 + .5 * ease((t - 1.6) * 3); T.lookY = -.95; T.browL = 1 * k; T.browR = -.35 * k; T.mouth = t < 3 ? (t % 1.4 < .7 ? "f" : "a") : "x"; T.lean = -.05 * k; T.ears = .1 * k; first("idea", 3.05, () => { kick("cu", 14); kick("cs", 6); F.on("idea"); }); } },
      surprise: { d: 1.9, f(t) { const k = pulse(t, 0, 1.6, .07); first("j", .0, () => { jump(720); X.sq.v += 5; kick("cu", 16); kick("cs", 9); F.on("jump"); }); T.mouth = t < 1.45 ? "staunt" : null; T.brow = 1.15 * k; T.pupil = 1 - .2 * k; T.ears = -.4 * k; T.lookX = 0; T.lookY = 0; if (t < 1.5) { T.R = ["winkt", null, { add: [52, 34, 12], fast: 20 }]; T.L = ["winkt", null, { add: [52, 34, 12], fast: 20 }]; } T.hy = -10 * k; } },
      sad: { d: 3.4, f(t) {               /* feels with the child for a moment, then gives courage */
        const s = pulse(t, 0, 1.5, .3), c = pulse(t, 1.6, 3.2, .25); T.mouth = t < 1.5 ? "traurig" : t < 3.1 ? "c" : null; T.browIn = 1.1 * s; T.brow = -.2 * s + .7 * c; T.ears = .55 * s - .15 * c; T.hy = 20 * s - 6 * c; T.sq = 1 - .035 * s; T.lid = .13 * s; T.lt = .13 * s; T.lookY = .5 * s; T.cu = -.25 * s; T.tilt = -.12 * s + (c ? .05 * sin(t * 10) : 0); T.low = .22 * c;
        if (t > 1.6 && t < 3.1) T.R = ["winkt", null, { add: [-8, sin(t * 12) * 9, sin(t * 12) * 12] }]; first("u", 1.6, () => { X.sq.v += 3; kick("cu", 9); }); } },
      eat: { d: 3.6, f(t) {
        const [mx, my] = mouthAt(), up = ease((t - .35) / .4); if (t < 1.12) { T.L = ["nuss", [mix(470, mx - 4, up), mix(1015, my + 16, up)], { tool: 1, fast: 16, wrap: 120 }]; T.over = "L"; } else if (t < 1.5) { T.L = ["klatscht", [420, 950], { fast: 13 }]; }
        T.lookX = mix(-.35, 0, up); T.lookY = t < 1.1 ? mix(.9, .55, up) : 0; T.hy = 14 * pulse(t, .5, 1.2, .15); if (t < 1.15) { T.tilt = -.07 * up; T.lean = -.03 * up; } T.mouth = t < .62 ? "c" : t < 1.12 ? "d" : t < 2.9 ? ((t * 5.2 % 1) < .5 ? "a" : "b") : null; T.joy = t > 1.35 && t < 2.7;
        first("bite", 1.1, () => { eaten = 1; F.on("bite"); kick("cl", 9); X.sq.v -= 1.4; kick("cu", 6); }); if (t > 1.15 && t < 2.9) { X.cl.v += sin(t * 5.2 * 2 * PI) * 1.1; T.tilt = .05 * sin(t * 8); } } },
      spit: { d: 1.7, f(t) { const c = pulse(t, 0, .55, .12); T.cl = eaten + c * .4; T.cr = c * .7; T.mouth = t < .5 ? "a" : t < 1.0 ? "e" : null; T.lookX = .3; T.hy = -14 * c; T.browR = T.browL = c; first("p", .52, () => { eaten = 0; X.cl.v -= 9; kick("sq", 2.2); kick("cu", 9); const [x, y] = mouthAt(); F.on("spit", x, y); }); } },
      paint: { d: 4.6, f(t) {
        const u = clamp((t - .55) / 2.7), p = heart(u); if (t < 3.7) { T.R = ["kreide", p, { tool: 1, out: 1, fast: t < .5 ? 13 : 70, elbow: 1, wrap: 0 }]; } T.lookX = t < 3.7 ? clamp((p[0] - 560) / 440) : .6; T.lookY = t < 3.7 ? clamp((p[1] - 640) / 200, -1, 1) : -.1; T.tilt = .05; T.lean = -.04; T.mouth = t > .5 && t < 3.3 ? "b" : t < 4.3 ? "froh" : null; T.low = .15; T.brow = .3;
        if (t > .6 && t < 3.3) F.on("draw", ...armR.tool, u); first("done", 3.35, () => { F.on("drawn", 982, 786); kick("cu", 8); }); T.joy = t > 3.5 && t < 4.3; } },
      gagCurl: { d: 2.2, gag: 1, f(t) { const k = pulse(t, 0, 1.9, .2); T.lookX = .05; T.lookY = -1 * k; T.mouth = t > .7 && t < 1.15 ? "f" : "x"; T.brow = .7 * k; T.cl = T.cr = .3 * pulse(t, .35, .8, .1); first("b", .8, () => { kick("cu", 17); kick("cs", 8); F.on("boing"); }); } },
      gagCheeks: { d: 2.4, gag: 1, f(t) { const w = sin(t * 9); T.cl = max(eaten, .55 * max(0, w) * pulse(t, 0, 2.1)); T.cr = .55 * max(0, -w) * pulse(t, 0, 2.1); T.mouth = "a"; T.lookX = -w * .6; T.lookY = .2; T.brow = .3; } },
      gagTwist: { d: 2.6, gag: 1, f(t) { const k = pulse(t, 0, 2.3, .3); T.lean = .13 * sin(t * 2.6) * k; T.tilt = -.12 * sin(t * 2.6) * k; T.sway = .3 * sin(t * 2.6) * k; T.lookX = sin(t * 2.6) * .7; T.lookY = .1; first("e", .5, () => kick("ul", 9)); first("f", 1.4, () => kick("ur", -9)); } },
      sleep: { d: 1e9, f(t) { T.lid = t < .5 ? .5 * ease(t * 2) : t < 1.1 ? 1 : 1; T.mouth = t < 1 ? "e" : "x"; T.brow = t < 1 ? .8 : 0; T.hy = t < 1 ? -10 : 34; T.tilt = .1 * ease(t); T.sq = t > 1.15 ? .72 : 1; first("s", 1.5, () => show("sleep")); if (t > 1.7) { first("z" + Math.floor(t / 2.6), 0, () => F.on("snore")); } } },
      wake: { d: 1.3, f(t) { T.sq = t < .12 ? .74 : 1; first("w", .1, () => { show("front"); X.sq.x = .74; X.sq.v = 5; kick("cu", 14); jump(420); }); T.brow = pulse(t, .1, 1); T.mouth = t > .3 && t < 1 ? "c" : null; } },
      walkIn: { d: 2.35, f(t) { walk(t, -1050, 0, 1); } }, walkOut: { d: 2.35, f(t) { walk(t, 0, 1050, 1); } }
    };
    function point(t, s) { const k = pulse(t, .02, 2.1), bob = sin(t * 9) * 4 * clamp((t - .4) * 3); if (t < 2.05) T[s > 0 ? "R" : "L"] = ["zeigt", null, { add: [bob * .5 - 4, bob - 6, bob - 6] }]; T.lookX = s * .95; T.lookY = -.12; T.lean = s * .12 * k; T.tilt = s * .07 * k; T.brow = .6 * k; T.mouth = t < 1.9 ? (t % .9 < .45 ? "c" : "froh") : null; first("k", .05, () => { kick("sq", -1.4); kick("cu", -s * 7); }); }
    function walk(t, a, b, d) {           /* he hops: hamster legs are short */
      const T0 = .12, u = clamp((t - T0) / 1.95), n = 5, p = u * n, q = p - Math.floor(p); first("s", .02, () => { show("side"); face = d; }); wx = mix(a, b, u); const air = u < 1 && u > 0 ? sin(q * PI) : 0; hop = air * 62; hopV = 0; X.sq.to = u < 1 ? .93 + .11 * air : 1; X.lean.to = u < 1 ? .1 * d : 0;
      for (let i = 1; i <= n; i++) first("h" + i, T0 + 1.95 * i / n, () => { X.sq.v -= 1.5; kick("cu", -5); F.on("step"); }); T.sq = X.sq.to; T.lean = X.lean.to; if (b === 0) first("f", 2.1, () => { show("front"); X.lean.v = -1.2; kick("cu", 10); }); else first("g", 2.2, () => { F.view.alpha = 0; }); }
    function show(w) { if (F.visible === w) return; F.visible = w; swap = 1; }
    const mo = new Float32Array(2); const mouthAt = () => { onHead(520, 690, undefined, mo, 0); return [mo[0], mo[1]]; };

    F.play = name => { if (!ACT[name]) return false; if (F.visible === "sleep" && name !== "wake" && name !== "sleep") name = "wake"; if (name === "walkIn") { F.view.alpha = 1; wx = -1050; } else if (F.view.alpha === 0) { wx = 0; F.view.alpha = 1; F.visible = "front"; } else if (name !== "walkOut") wx = 0; if (F.visible === "side") F.visible = "front"; act = ACT[name]; act.name = name; at = 0; once = {}; F.busy = !act.gag; return true; };
    F.stop = () => { act = null; F.busy = false; };
    F.playing = () => act && act.name;
    F.lookAt = (x, y) => { finger = x === null ? null : [x + CX, y + GROUND]; fingerAge = 0; };
    /* a poke: every place answers in its own way */
    F.tap = (x, y) => { x += CX; y += GROUND; if (F.visible === "sleep") { F.play("wake"); return "wake"; } const s = x < CX ? "l" : "r"; if (y < 400 && x > 300 && x < 700) { kick("cu", x < 500 ? 22 : -22); kick("cs", 11); F.on("boing"); return "curl"; }
      if (y < 520 && (x < 380 || x > 620)) { kick("u" + s, s === "l" ? 16 : -16); F.on("ear"); return "ear"; } if (y > 1340) { kick("f" + s, 14); F.on("step"); return "foot"; }
      if (y < 880 && (x < 400 || x > 640)) { kick("c" + s, -9); X.tilt.v += s === "l" ? 1.4 : -1.4; joyHold = .5; F.on("cheek"); return "cheek"; } if (y < 880) { kick("ty", 3); blinkT = 0; kick("cu", 8); F.on("nose"); return "nose"; }
      X.sq.v -= 2.6; kick("belly", 12); kick("bag", 9); joyHold = .9; F.on("belly"); return "belly"; };
    let joyHold = 0;
    F.mouthShape = () => mouthNow; F.head = () => [nk[0] - CX, nk[1] - GROUND];

    F.tick = dt => { dt = min(dt, .1); const n = max(1, Math.ceil(dt / .012)); for (let i = 0; i < n; i++) sim(dt / n); draw(dt); };
    function sim(dt) {
      time += dt; fingerAge += dt; T = { sq: 1, lean: 0, sway: 0, tilt: 0, hy: 0, brow: 0, browL: 0, browR: 0, browIn: 0, ears: 0, cl: eaten, cr: 0, fl: 0, fr: 0, lid: 0, low: 0, lt: 0, pupil: 1, cu: 0, joy: false, mouth: null, R: null, L: null, over: null };
      breath = sin(time * 2 * PI / 3.4) * (F.visible === "sleep" ? 1.6 : 1);
      if (F.mood === "happy") { T.brow = .3; T.low = .12; } else if (F.mood === "sad") { T.browIn = .8; T.ears = .35; T.hy = 10; T.lid = .13; T.lt = .12; T.restMouth = "traurig"; } else if (F.mood === "sleepy") { T.lid = .48; T.hy = 12; T.ears = .2; }
      /* resting: a slow, never repeating drift */
      T.tilt += .022 * sin(time * .61) + .016 * sin(time * 1.13 + 2); T.lean += .018 * sin(time * .43 + 1); T.sway += .05 * sin(time * .5);
      glanceT -= dt; if (glanceT < 0) { glanceT = rnd(.9, 3.2); glance = Math.random() < .45 ? [0, 0] : [rnd(-.8, .8), rnd(-.5, .5)]; }
      if (act) { at += dt; if (at > act.d) { act = null; F.busy = false; } else act.f(at); }
      else if (!F.talking && F.visible === "front") { gag -= dt; if (gag < 0) { gag = rnd(6, 11); if (fingerAge > 1.5) F.play(["gagCurl", "gagCheeks", "gagTwist"][Math.random() * 3 | 0]); } }
      /* speaking: the whole body takes part, not only the mouth */
      talkE += ((F.talking ? 1 : 0) - talkE) * min(1, dt * 6); if (talkE > .02 && (!act || act.gag)) { const o = F.open || 0; T.tilt += talkE * (.05 * sin(time * 2.3) + .03 * sin(time * 3.7)); T.hy -= talkE * o * 9; T.brow += talkE * (.25 + .5 * max(0, sin(time * 1.7))); T.lean += talkE * .04 * sin(time * 1.9); T.low += talkE * .08; const g = sin(time * 1.15), w = sin(time * 4.4) * 5; if (!T.R && g > .25) T.R = ["winkt", null, { add: [62, 74 + w, 60 + w * 2], fast: 9 }]; if (!T.L && g < -.25) T.L = ["winkt", null, { add: [62, 74 + w, 60 + w * 2], fast: 9 }]; }
      if (joyHold > 0) { joyHold -= dt; T.joy = true; T.mouth = T.mouth || "froh"; }
      /* eyes: script, finger, or a glance around */
      let lx = T.lookX, ly = T.lookY; if (lx === undefined) { if (finger && fingerAge < 2.6) { const e = nk[1] - 330; lx = clamp((finger[0] + 0 - nk[0] - wx) / 420, -1, 1); ly = clamp((finger[1] - e) / 420, -1, 1); } else if (F.talking) { lx = glance[0] * .25; ly = 0; } else [lx, ly] = glance; } if (ly === undefined) ly = 0;
      X.ex.to = lx * 24; X.ey.to = ly * (ly < 0 ? 24 : 15); X.tx.to = lx * .85; X.ty.to = ly * .75; X.tilt.to = T.tilt + lx * .035; X.hx.to = lx * 9;
      /* blinking */
      blink -= dt; if (blink < 0 && blinkT < 0) { blinkT = 0; blink = Math.random() < .16 ? .28 : rnd(2, 6); } let lid = T.lid; if (blinkT >= 0) { blinkT += dt; const b = blinkT < .07 ? blinkT / .07 : blinkT < .1 ? 1 : 1 - (blinkT - .1) / .12; lid = max(lid, clamp(b)); if (blinkT > .22) blinkT = -1; } F.lid = lid;
      joyTo = T.joy ? 1 : 0; joy += (joyTo - joy) * min(1, dt * 26);
      X.sq.to = T.sq; X.lean.to = T.lean; X.sway.to = T.sway; X.hy.to = T.hy; X.cl.to = T.cl; X.cr.to = T.cr; X.fl.to = T.fl; X.fr.to = T.fr; X.low.to = T.low; X.lt.to = T.lt; X.pu.to = T.pupil; X.bl.to = T.brow + T.browL; X.br.to = T.brow + T.browR; X.bt.to = T.browIn; X.ul.to = -T.ears; X.ur.to = T.ears; X.cu.to = T.cu;
      /* jumping: real gravity, soft landing */
      if (hop > 0 && !(act && act.name.startsWith("walk"))) { hopV -= 3300 * dt; hop += hopV * dt; X.sq.to = 1 + clamp(abs(hopV) / 9000, 0, .1); if (hop <= 0) { hop = 0; const v = -hopV; hopV = 0; X.sq.v -= v / 260; X.cu.v += v / 120 * (Math.random() < .5 ? -1 : 1); X.cs.v -= v / 130; X.bag.v += v / 70; X.belly.v += v / 90; X.ul.v += v / 160; X.ur.v -= v / 160; F.on("land"); } }
      /* loose parts follow late: they feel the head being moved */
      const vx = X.tilt.v * 330 + X.lean.v * 150 + X.hx.v * .6 + X.tx.v * 24, ax = (vx - lastHx) / dt; lastHx = vx; const vy = hopV + X.sq.v * 700 - X.hy.v, ay = (vy - lastVy) / dt; lastVy = vy; const k = dt * .001;
      X.cu.v -= clamp(ax, -9000, 9000) * k * 2.1; X.cs.v -= clamp(ay, -9000, 9000) * k * .9; X.ul.v -= clamp(ax, -9000, 9000) * k * .8; X.ur.v -= clamp(ax, -9000, 9000) * k * .8; X.ul.v += clamp(ay, -9000, 9000) * k * .5; X.ur.v -= clamp(ay, -9000, 9000) * k * .5; X.bag.v += clamp(ay, -9000, 9000) * k * 1; X.belly.v += clamp(ay, -6000, 6000) * k * .7;
      for (const q in X) step(X[q], dt); X.sq.x = clamp(X.sq.x, .6, 1.25); X.cu.x = clamp(X.cu.x, -1.1, 1.1); X.cs.x = clamp(X.cs.x, -1, 1); X.bag.x = clamp(X.bag.x, -1.4, 1.4); X.belly.x = clamp(X.belly.x, -1.5, 1.5); for (const q of ["ul", "ur"]) X[q].x = clamp(X[q].x, -.7, .7); for (const q of ["cl", "cr"]) X[q].x = clamp(X[q].x, -.35, 1.35);
      /* arms */
      const R = T.R || ["haengt", null, { add: [breath * 1.2 + X.lean.x * 25, breath * 2 + X.belly.x * 3, 0], fast: 10 }], L = T.L || ["haengt", null, { add: [9 + breath * 1.2 - X.lean.x * 25, 9 + breath * 2 + X.belly.x * 3, 9], fast: 10 }]; armR.want(...R); armL.want(...L);
      place(); armR.tick(dt, onBody); armL.tick(dt, onBody);
      /* mouth: speech first, then the movement, then the resting face */
      const want = F.talking && F.viseme ? F.viseme.toLowerCase() : T.mouth || (F.talking ? "x" : T.restMouth || "x"); if (want !== mouthNow && mouthK > .45) { mouthOld = mouthNow; mouthNow = want; mouthK = 0; } mouthK = min(1, mouthK + dt / .075);
      swap = max(0, swap - dt / .14);
    }
    function place() { nk = onBody(NECK[0], NECK[1]); nk[0] += X.hx.x; nk[1] += X.hy.x - breath * 2; na = X.tilt.x + X.lean.x * .35; ns = 1 + (X.sq.x - 1) * .55; const o = MO(mouthNow), p = MO(mouthOld); jaw = mix(p, o, ease(mouthK)); }
    const MO = k => clamp((D.d.mouth[k][3] - 672) / 100);

    function draw(dt) {
      view.pivot.x = 0; all.x = -CX + wx; const v = F.visible; front.visible = v === "front"; side.mesh.visible = v === "side"; sleep.mesh.visible = v === "sleep"; all.scale.x = 1;
      if (v === "side") { side.bend((x, y, o, i) => { const h = (GROUND - y) / 880, s = X.sq.x, q = 1 + (1 / s - 1) * .7, c = clamp((330 - y) / 240) ; let X1 = CX + (x - 440) * q * face, Y1 = GROUND - (GROUND - y) * s; X1 += X.lean.x * 260 * h * h + c * c * X.cu.x * 90; Y1 += c * X.cs.x * 22; const b = clamp((250 - x) / 90) * clamp((y - 780) / 60) * clamp((1180 - y) / 60); Y1 += b * X.bag.x * 16; o[i] = X1; o[i + 1] = Y1 - hop; }); return; }
      if (v === "sleep") { const b = D.d.parts.schlaeft.on[3]; sleep.bend((x, y, o, i) => { const h = (b - y) / 900, c = clamp((420 - y) / 150) * clamp((x - 520) / 80); o[i] = x + (x - 500) * (breath * .012 + swap * .06) + c * breath * -7; o[i + 1] = GROUND - (b - y) * (1 + breath * .022 - swap * .1) - c * breath * 5; }); return; }
      body.bend((x, y, o, i) => { const q = onBody(x, y); o[i] = q[0]; o[i + 1] = q[1]; });
      const sdx = nk[0] - 516, sdy = nk[1] + hop - 880; shade.bend((x, y, o, i) => { const q = onBody(x, y); o[i] = q[0] + X.hx.x * .6; o[i + 1] = q[1] + X.hy.x * .7 + jaw * 8; });
      skull.bend((x, y, o, i) => onHead(x, y, undefined, o, i));
      eye.bend((x, y, o, i) => onHead(x, y, undefined, o, i));
      const eL = swing(330, 440, X.ul.x), eR = swing(690, 440, X.ur.x); earL.bend((x, y, o, i) => { const q = eL(x, y); onHead(q[0], q[1], .12, o, i); }); earR.bend((x, y, o, i) => { const q = eR(x, y); onHead(q[0], q[1], .12, o, i); });
      curl.bend((x, y, o, i) => { const h = clamp((375 - y) / 280, 0, 1.1), a = X.cu.x * .95 * h ** 1.1, c = cos(a), s = sin(a), dx = (x - 535) * (1 - X.cs.x * .16 * h), dy = (y - 372) * (1 + X.cs.x * .22); onHead(535 + dx * c - dy * s, 372 + dx * s + dy * c, .55 - .45 * h, o, i); });
      const bL = swing(395, 420, -X.bt.x * .34), bR = swing(640, 420, X.bt.x * .34); browL.bend((x, y, o, i) => { const q = bL(x, y); onHead(q[0] + X.bt.x * 6, q[1] - X.bl.x * 17 + F.lid * 5, .62, o, i); }); browR.bend((x, y, o, i) => { const q = bR(x, y); onHead(q[0] - X.bt.x * 6, q[1] - X.br.x * 17 + F.lid * 5, .62, o, i); });
      /* one mouth grows into the next one */
      const k = ease(mouthK), A = D.d.mouth[mouthOld], B = D.d.mouth[mouthNow], Q = [0, 1, 2, 3].map(j => mix(A[j], B[j], k));
      for (const m in mouths) { const M = mouths[m], cur = m === mouthNow, old = m === mouthOld && mouthK < 1; M.mesh.visible = cur || old; if (!M.mesh.visible) continue; M.mesh.alpha = cur ? (old ? 1 : ease(mouthK * 1.7)) : 1 - ease((mouthK - .15) * 1.7); const b = D.d.mouth[m], sx = (Q[2] - Q[0]) / (b[2] - b[0]), sy = (Q[3] - Q[1]) / (b[3] - b[1]); M.bend((x, y, o, i) => onHead(Q[0] + (x - b[0]) * sx, Q[1] + (y - b[1]) * sy, .93, o, i)); }
      if (mouthOld !== mouthNow && mouthK < 1) mouthBox.setChildIndex(mouths[mouthNow].mesh, mouthBox.children.length - 1);
      const u = eye.u; u.uLook[0] = X.ex.x; u.uLook[1] = X.ey.x; const l = max(F.lid * 1.02, X.lid.x, clamp(joy * 2)); u.uLid[0] = l; u.uLid[1] = l; u.uLow = X.low.x; u.uSmile = clamp((joy - .5) * 3); u.uPupil = X.pu.x; u.uLidTilt = X.lt.x * (1 - l);
      /* a hand at the mouth is in front of the face, all other arms behind the cheeks */
      const order = T && T.over; for (const [A, n] of [[armL, "L"], [armR, "R"]]) { const top = order === n, i = front.getChildIndex(A.box), h = front.getChildIndex(head); if (top && i < h) front.setChildIndex(A.box, h); else if (!top && i > h) front.setChildIndex(A.box, 2); }
    }
    F.shadow = () => ({ x: wx, k: 1 - clamp(hop / 420), wide: F.visible === "sleep" ? 1.15 : 1 });
    F.wx = () => wx; F.state = () => ({ act: act && act.name, at, mouthNow, lid: F.lid, hop });
    return F;
  }
  return { load, create };
})();

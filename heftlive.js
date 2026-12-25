/* =====================================================================
   Buntelos lebende Hefte – the Buntelo from each book's cover climbs out of
   the cover and lives inside the Heft: he breathes, blinks, follows the
   child's finger with his eyes, talks in time with the voice, chews, and his
   cheeks really swell with every nut. Finished pictures leave the paper and
   stand in a painted world ("Was du malst, wird lebendig").
   Online only: the offline file (window.HIMG) keeps the simple drawings.
   ===================================================================== */
const HL = window.HIMG ? null : (() => {
  const DIR = "img/hefte/live/";
  /* where things are on each cover picture (parts of width / height):
     e eyes [x,y,rx,ry] · m mouth [x, upper lip, half width, height] · c cheeks · r cheek size · k curl · kr curl size · n neck (only when Buntelo is alone) */
  const FIG = {
    front: { e: [[.335, .37, .09, .078], [.625, .37, .09, .078]], m: [.485, .465, .125, .115], c: [[.19, .55], [.79, .55]], r: .25, k: [.47, .10], kr: .1, n: .67 },
    backe: { e: [[.385, .32, .092, .056], [.65, .253, .07, .054]], m: [.60, .35, .115, .14], c: [[.25, .47], [.86, .40]], r: .19, k: [.37, .09], kr: .1, n: .57 },
    schulstart: { e: [[.295, .285, .066, .05], [.475, .24, .05, .047]], m: [.43, .32, .085, .105], c: [[.21, .40], [.57, .37]], r: .16, k: [.30, .08], kr: .08, n: .5 },
    uhr: { e: [[.305, .325, .07, .056], [.505, .265, .055, .052]], m: [.455, .345, .10, .14], c: [[.21, .46], [.64, .34]], r: .17, k: [.28, .09], kr: .09, n: .56 },
    zahlen10: { e: [[.50, .302, .072, .055], [.675, .25, .053, .05]], m: [.635, .33, .092, .145], c: [[.38, .44], [.81, .39]], r: .18, k: [.50, .085], kr: .085, n: .56 },
    punkte: { e: [[.405, .29, .096, .052], [.665, .24, .072, .05]], m: [.61, .315, .115, .12], c: [[.27, .42], [.85, .37]], r: .16, k: [.39, .08], kr: .08, n: .51 },
    schere: { e: [[.335, .245, .074, .047], [.54, .20, .055, .042]], m: [.505, .265, .098, .115], c: [[.24, .36], [.69, .31]], r: .14, k: [.31, .075], kr: .075, n: .46 },
    rechnen10: { e: [[.40, .28, .066, .047]], c: [[.27, .37], [.66, .40]], r: .19, k: [.42, .07], kr: .075, n: .56 },
    osterraetsel: { e: [[.465, .27, .058, .047], [.615, .235, .046, .042]], c: [[.36, .40], [.74, .38]], r: .16, k: [.47, .08], kr: .08, n: .52 },
    malbuch4: { e: [[.285, .295, .058, .047], [.425, .25, .043, .045]], m: [.395, .325, .058, .115], c: [[.19, .38], [.52, .34]], r: .15, k: [.26, .085], kr: .085 },
    mandala: { e: [[.44, .495, .066, .05], [.62, .44, .05, .047]], m: [.58, .51, .085, .11], c: [[.34, .60], [.74, .53]], r: .16, k: [.43, .28], kr: .07 },
    malbuch3: { e: [[.578, .415, .058, .045], [.71, .375, .045, .044], [.25, .285, .038, .03], [.33, .26, .03, .029]], m: [.68, .43, .066, .115], c: [[.49, .52], [.80, .47]], r: .15, k: [.56, .2], kr: .07 },
    schwung2: { e: [[.44, .355, .048, .044], [.565, .32, .04, .042]], m: [.53, .37, .06, .11], c: [[.37, .43], [.66, .40]], r: .13, k: [.43, .19], kr: .06 },
    mama: { e: [[.26, .385, .045, .037], [.39, .35, .036, .035], [.605, .32, .034, .036], [.71, .29, .037, .036]], c: [[.18, .50], [.47, .46]], r: .13, k: [.27, .195], kr: .06 },
    malbuch5: { e: [[.61, .41, .031, .03], [.71, .395, .027, .029], [.325, .44, .034, .034], [.41, .405, .032, .032]], c: [[.55, .475], [.77, .465]], r: .09, k: [.64, .29], kr: .045 },
    mix: { e: [[.575, .25, .044, .044], [.70, .205, .035, .039], [.22, .31, .034, .032], [.275, .285, .024, .027]], m: [.67, .28, .056, .115], c: [[.49, .37], [.79, .32]], r: .15, k: [.57, .07], kr: .07 },
    schwung: { e: [[.625, .325, .044, .05], [.73, .285, .035, .045]], m: [.70, .365, .048, .115], c: [[.57, .41], [.80, .38]], r: .15, k: [.64, .12], kr: .07 },
    zahlen: { e: [[.605, .205, .037, .036], [.70, .175, .03, .034], [.255, .35, .038, .037], [.33, .30, .025, .036]], m: [.67, .23, .044, .095], c: [[.54, .29], [.77, .26]], r: .12, k: [.62, .06], kr: .055 },
    buchstaben: { e: [[.49, .32, .044, .052], [.61, .275, .036, .047], [.205, .32, .027, .035], [.27, .285, .022, .035]], m: [.57, .36, .054, .115], c: [[.42, .42], [.70, .37]], r: .16, k: [.50, .09], kr: .08 },
    labyrinth: { e: [[.645, .365, .052, .057], [.785, .33, .042, .052], [.195, .22, .022, .032], [.255, .21, .018, .03]], c: [[.54, .50], [.88, .46]], r: .16, k: [.68, .095], kr: .08 },
    malbuch: { e: [[.435, .385, .039, .05], [.52, .345, .032, .045], [.185, .53, .022, .032], [.235, .505, .019, .03]], m: [.505, .41, .044, .10], c: [[.38, .48], [.60, .45]], r: .14, k: [.42, .19], kr: .08 },
    malbuch2: { e: [[.435, .42, .039, .047], [.515, .38, .03, .042]], m: [.50, .435, .044, .09], c: [[.38, .52], [.60, .48]], r: .13, k: [.42, .235], kr: .07 }
  };
  /* which cover figure and which painted world belong to which Heft */
  const BOOK = { "01": ["schwung", "dschungel"], "02": ["zahlen", "herbst"], "03": ["buchstaben", "haus"], "04": ["labyrinth", "garten"], "05": ["mix", "bambus"], "06": ["malbuch", "haus"], "07": ["malbuch2", "herbst"], "08": ["malbuch3", "savanne"], "09": ["schere", "kueche"], "10": ["zahlen10", "herbst"], "11": ["malbuch4", "garten"], "12": ["osterraetsel", "garten"], "13": ["punkte", "nacht"], "14": ["backe", "haus"], "15": ["mama", "garten"], "16": ["mandala", "nacht"], "17": ["malbuch5", "savanne"], "18": ["schulstart", "bambus"], "19": ["schwung2", "dschungel"], "20": ["uhr", "garten"], "21": ["rechnen10", "herbst"], A1: ["punkte", "nacht"] };
  const calm = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const img = src => (img.c[src] = img.c[src] || new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; })); img.c = {};
  const O = n => DIR + "obj/" + n + ".webp";
  const nutImg = (cls = "") => `<img class="hl-nut ${cls}" src="${O("nuss")}" alt="" draggable="false">`;

  /* ---------------- one clock for everything ---------------- */
  const jobs = new Set(); let on = false, last = 0;
  const loop = t => {
    if (!jobs.size) { on = false; return; }
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    if (!document.hidden) jobs.forEach(j => { try { if (j(dt, t / 1000) === false) jobs.delete(j); } catch (e) { jobs.delete(j); console.error(e); } });
    requestAnimationFrame(loop);
  };
  const tick = fn => { jobs.add(fn); if (!on) { on = true; last = performance.now(); requestAnimationFrame(loop); } return () => jobs.delete(fn); };

  /* the child's finger: Buntelo looks at it */
  const ptr = { x: 0, y: 0, t: -9 };
  ["pointermove", "pointerdown"].forEach(e => addEventListener(e, ev => { ptr.x = ev.clientX; ptr.y = ev.clientY; ptr.t = performance.now() / 1000; }, { passive: true, capture: true }));

  /* ---------------- real lip movement: loudness of the voice file, 50 values per second ---------------- */
  const envs = {};
  function env(src) {
    if (envs[src] !== undefined) return envs[src];
    envs[src] = null;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC) return null;
    fetch(src).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => { const p = new OAC(1, 1, 44100).decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); })).then(a => {
      const d = a.getChannelData(0), st = Math.floor(a.sampleRate / 50), n = Math.floor(d.length / st), e = new Float32Array(n); let mx = 1e-4;
      for (let i = 0; i < n; i++) { let s = 0; for (let k = i * st; k < (i + 1) * st; k += 4) s += d[k] * d[k]; e[i] = Math.sqrt(s * 4 / st); mx = Math.max(mx, e[i]); }
      for (let i = 0; i < n; i++) e[i] = clamp((e[i] / mx - .04) * 1.7, 0, 1);
      envs[src] = e;
    }).catch(() => {});
    return null;
  }
  function voice(now) {                         /* 0…1 = how far the mouth is open; -1 = silence */
    const a = typeof currentAudio !== "undefined" ? currentAudio : null;
    if (a && !a.paused && !a.ended && a.readyState > 1) { const e = env(a.src); if (e) return e[Math.min(e.length - 1, Math.floor(a.currentTime * 50))] || 0; return .5 + .5 * Math.sin(now * 17) * Math.sin(now * 5.3); }
    if (window.speechSynthesis && speechSynthesis.speaking) return Math.max(0, .5 + .5 * Math.sin(now * 16) * Math.sin(now * 4.7 + 1));
    return -1;
  }

  /* ---------------- the living picture (small WebGL mesh) ---------------- */
  const VS = `attribute vec2 a;uniform float asp,mo,mw,neck,nod,br,sq,lean,cr,tw;uniform vec4 M,C,K,P;uniform vec2 ca,off;varying vec2 uv;
vec2 bulge(vec2 p,vec2 c,float k){vec2 d=p-c;float q=max(0.,1.-dot(d,d)/(cr*cr));q*=q;return p+d*k*q+vec2(0.,cr*.10*k*q);}
void main(){uv=a;vec2 p=vec2(a.x*asp,a.y);
if(M.w>0.){float wx=1.-smoothstep(.7,1.75,abs(p.x-M.x)/M.z);float t=(p.y-M.y)/M.w;float s=t<0.?0.:(t<1.?t:1.-smoothstep(1.,3.4,t));float wy=smoothstep(-.55,.05,t)*(1.-smoothstep(1.05,1.9,t));p.x+=(p.x-M.x)*mw*wx*wy;p.y+=wx*M.w*(mo-1.)*s;}
if(cr>0.){p=bulge(p,C.xy,ca.x);p=bulge(p,C.zw,ca.y);}
if(K.w>0.){vec2 b=vec2(K.x,K.y+K.w*.95);float w=(1.-smoothstep(K.y-K.w*.2,b.y,p.y))*(1.-smoothstep(K.w*1.5,K.w*2.6,abs(p.x-K.x)));float an=K.z*w;vec2 d=p-b;p=b+vec2(d.x*cos(an)-d.y*sin(an),d.x*sin(an)+d.y*cos(an));}
if(neck>0.){float w=1.-smoothstep(neck-.16,neck+.05,p.y);vec2 b=vec2(asp*.5,neck);float an=nod*w;vec2 d=p-b;p=b+vec2(d.x*cos(an)-d.y*sin(an),d.x*sin(an)+d.y*cos(an));}
float h=1.-p.y;p.x+=(p.x-asp*.5)*br*1.3*sin(3.14*clamp(p.y,0.,1.));p.y-=h*br;
p.x+=tw*sin(p.y*5.+1.)*h;
p.y=1.-(1.-p.y)*(1.+sq);p.x=asp*.5+(p.x-asp*.5)*(1.-sq*.55);p.x+=lean*h*(.4+.6*h);p+=off;
gl_Position=vec4((p.x+P.x)/(asp+2.*P.x)*2.-1.,1.-(p.y+P.y)/(1.+P.y+P.z)*2.,0.,1.);}`;
  const FS = `precision mediump float;varying vec2 uv;uniform sampler2D t;uniform vec4 E[4];uniform vec3 L[4];uniform float lid;uniform vec2 gz;
void main(){vec2 q=uv;float m=0.,la=0.;vec3 lc=vec3(0.);
for(int i=0;i<4;i++){if(E[i].z>0.){vec2 e=(uv-E[i].xy)/E[i].zw;float r=dot(e,e);if(r<1.){float f=(1.-r);q=uv-gz*E[i].zw*f*f*.42;
float ed=-1.25+2.2*lid-.38*e.x*e.x;float rim=1.-smoothstep(.84,1.,r);m=smoothstep(0.,.14,ed-e.y)*rim;la=(1.-smoothstep(.05,.15,abs(e.y-ed)))*rim*step(.06,lid);lc=L[i]*(1.02-.12*e.y*e.y);}}}
vec4 o=texture2D(t,q);o.rgb=mix(o.rgb,lc*o.a,m);o.rgb=mix(o.rgb,vec3(.2,.09,.04)*o.a,la*.85);gl_FragColor=o;}`;
  const UNI = ["asp", "mo", "mw", "neck", "nod", "br", "sq", "lean", "cr", "tw", "M", "C", "K", "P", "ca", "off", "E", "L", "lid", "gz", "t"];
  const NX = 44, NY = 52;
  function gpu(cv) {
    const g = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true }); if (!g) return null;
    const sh = (ty, s) => { const o = g.createShader(ty); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; };
    const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); g.useProgram(pr);
    const v = [], ix = []; for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) v.push(x / NX, y / NY);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * (NX + 1) + x; ix.push(i, i + 1, i + NX + 1, i + 1, i + NX + 2, i + NX + 1); }
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), g.STATIC_DRAW);
    const la = g.getAttribLocation(pr, "a"); g.enableVertexAttribArray(la); g.vertexAttribPointer(la, 2, g.FLOAT, false, 0, 0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.clearColor(0, 0, 0, 0);
    const u = {}; UNI.forEach(n => u[n] = g.getUniformLocation(pr, n));
    return { g, u, n: ix.length };
  }
  const live = new Set();                       /* every puppet on the page */
  function puppet(src, h, o = {}) {
    const F = typeof src === "string" ? FIG[src] : (o.fig || {}), pad = { x: o.px != null ? o.px : .16, t: o.pt != null ? o.pt : .34, b: .05 };
    const cv = document.createElement("canvas"); cv.className = "hl-pup " + (o.cls || "");
    const s = { ca: [0, 0], cv: [0, 0], ct: [0, 0], curl: 0, cvl: 0, sq: 0, sv: 0, lean: 0, lv: 0, nod: 0, nodT: 0, mo: 1, mw: 0, gx: 0, gy: 0, gtx: 0, gty: 0, lid: 0, nextBlink: rnd(1, 3), nextLook: 1, nextIdle: rnd(5, 9), y: 0, x: 0, t: 0, ph: rnd(0, 6), chew: 0, act: null, shut: 0, gone: 0 };
    let G = null, asp = .75, H = h, dead = false, rect = null, rt = 0;
    const size = () => { cv.style.height = H * (1 + pad.t + pad.b) + "px"; cv.style.width = H * (asp + 2 * pad.x) + "px"; cv.style.margin = `${-H * pad.t}px ${-H * pad.x}px ${-H * pad.b}px`; };
    const P = {
      el: cv, s, name: src, ready: null, get height() { return H; }, get aspect() { return asp; },
      resize(nh) { H = nh; size(); if (G) upload(); },
      cheeks(l, r) { s.ct = [l, r == null ? l : r]; }, look(x, y) { s.gtx = x; s.gty = y; s.nextLook = 1.6; },
      face() { const r = cv.getBoundingClientRect(), sc = r.height / (1 + pad.t + pad.b), m = F.m || (F.c ? [(F.c[0][0] + F.c[1][0]) / 2, F.c[0][1] - .06, 0, 0] : [.5, .4, 0, 0]); return { x: r.left + (pad.x + m[0] * asp) * sc, y: r.top + (pad.t + m[1] + (m[3] || 0) * .4) * sc }; },
      act(name, d) { return new Promise(res => { if (s.act) s.act.res(); s.act = { name, t: 0, d, res }; }); },
      cheer() { s.cvl += 4; return P.act("cheer", 1.75); }, hop() { s.cvl += 3; return P.act("hop", .62); }, no() { return P.act("no", .85); }, yes() { return P.act("yes", .7); },
      poke() { s.sv -= 2.6; s.cvl += 5; s.lid = 1; s.cv[0] += 3; s.cv[1] += 3; }, chew(n = 3) { s.chew = Math.max(s.chew, n * .3); s.cvl += 1.5; },
      spit() { s.sv += 1.5; s.cv[0] -= 4; s.cv[1] -= 4; return P.act("spit", .5); }, sad() { return P.act("sad", 1.4); },
      free() { dead = true; live.delete(P); if (G) { const x = G.g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); G = null; } }
    };
    let bmp = null;
    function upload() {
      const g = G.g, ph = Math.max(2, Math.round(H * DPR)), pw = Math.max(2, Math.round(ph * asp));
      cv.width = Math.round(H * (asp + 2 * pad.x) * DPR); cv.height = Math.round(H * (1 + pad.t + pad.b) * DPR);
      const c = document.createElement("canvas"); c.width = pw; c.height = ph; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(bmp, 0, 0, pw, ph);
      g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c);
      [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v));
      const E = new Float32Array(16), L = new Float32Array(12);
      (F.e || []).forEach((e, i) => { E.set(e, i * 4); L.set(i < 2 ? [.99, .60, .085] : [.95, .63, .40], i * 3); });   /* eyelids: Buntelo's fur, Lina's skin */
      const u = G.u; g.uniform4fv(u.E, E); g.uniform3fv(u.L, L); g.uniform1f(u.asp, asp); g.uniform1f(u.neck, F.n || 0); g.uniform1f(u.cr, F.r || 0); g.uniform1i(u.t, 0);
      const m = F.m || [0, 0, 0, 0], c2 = F.c || [[0, 0], [0, 0]]; g.uniform4f(u.M, m[0] * asp, m[1], (m[2] || .01) * asp, m[3]); g.uniform4f(u.C, c2[0][0] * asp, c2[0][1], c2[1][0] * asp, c2[1][1]); g.uniform4f(u.P, pad.x, pad.t, pad.b, 0);
      g.viewport(0, 0, cv.width, cv.height);
    }
    P.ready = (typeof src === "string" ? img(DIR + "b-" + src + ".webp") : Promise.resolve(src)).then(b => { if (!b || dead) return P; bmp = b; asp = (b.naturalWidth || b.width) / (b.naturalHeight || b.height); size(); G = gpu(cv); if (G) { upload(); live.add(P); tick(step); } return P; });
    const spring = (v, vel, to, k, c, dt) => { vel += (k * (to - v) - c * vel) * dt; return [v + vel * dt, vel]; };
    function step(dt, now) {
      if (dead || !G) return false;
      if (!cv.isConnected) { s.gone += dt; if (s.gone > 6) { P.free(); return false; } return; } s.gone = 0;
      if (cv.offsetParent === null) return;
      s.t += dt; const A = s.act; let ay = 0, ax = 0, asq = 0, al = 0, an = 0, mouth = null, lidT = 0, twist = 0;
      if (A) {
        A.t += dt; const q = clamp(A.t / A.d, 0, 1);
        const jump = (p, hgt) => { if (p < .22) { asq -= .13 * Math.sin(p / .22 * Math.PI * .5); return; } if (p < .8) { const z = (p - .22) / .58; ay -= hgt * 4 * z * (1 - z); asq += .10 * Math.cos(z * Math.PI * 2) * .6 + .04; return; } asq -= .11 * Math.sin((1 - p) / .2 * Math.PI) * .9; };
        if (A.name === "hop") jump(q, .13);
        if (A.name === "cheer") { const p = q * 3 % 1, k = Math.floor(q * 3); jump(p, k === 1 ? .26 : .18); al = Math.sin(q * Math.PI * 6) * .05; mouth = 1.18; lidT = p > .3 && p < .75 ? 1 : 0; }
        if (A.name === "no") { an = Math.sin(q * Math.PI * 5) * .1 * (1 - q); al = Math.sin(q * Math.PI * 5) * .035 * (1 - q); mouth = .25; lidT = .35; }
        if (A.name === "yes") { asq = Math.sin(q * Math.PI * 4) * .045; an = Math.sin(q * Math.PI * 4) * .02; }
        if (A.name === "spit") { mouth = 1.3; asq = Math.sin(q * Math.PI) * .07; lidT = 1; }
        if (A.name === "sad") { mouth = .15; asq = -.05 * Math.sin(q * Math.PI); lidT = .5; an = .05 * Math.sin(q * Math.PI); }
        if (q >= 1) { s.act = null; if (A.name !== "no") s.sv -= .5; A.res(); }
      }
      /* cheeks, curl and body are springs: they wobble on after every movement */
      for (const i of [0, 1]) [s.ca[i], s.cv[i]] = spring(s.ca[i], s.cv[i], s.ct[i], 140, 9, dt);
      [s.curl, s.cvl] = spring(s.curl, s.cvl, Math.sin(s.t * 1.3 + s.ph) * .05 - al * 2.4, 90, 4.2, dt);
      [s.sq, s.sv] = spring(s.sq, s.sv, 0, 190, 9, dt);
      /* mouth: voice > chewing > act > smile */
      const v = o.mute ? -1 : voice(now), lip = v >= 0 && typeof LIP !== "undefined" ? LIP.now() : null; let mo = 1, mw = 0;
      if (s.chew > 0) { s.chew -= dt; mo = .28 + .24 * Math.sin(s.t * 21); s.ca[0] += Math.sin(s.t * 21) * .012; s.ca[1] -= Math.sin(s.t * 21) * .012; }
      else if (v >= 0) { if (lip) { mo = .1 + lip.open * (.82 + .3 * v); mw = lip.wide * (lip.wide < 0 ? .34 : .1); } else mo = .22 + v * 1.0;   /* exact mouth shape, or the loudness when a line has no data yet */
        s.nodT = (v - .3) * .03; asq += v * .008; }
      else if (mouth !== null) mo = mouth;
      s.mo = lerp(s.mo, mo, 1 - Math.pow(lip ? 1e-14 : 1e-7, dt)); s.mw = lerp(s.mw, mw, 1 - Math.pow(1e-10, dt)); s.nod = lerp(s.nod, (v >= 0 ? s.nodT + Math.sin(s.t * 2.2) * .02 : Math.sin(s.t * .8 + s.ph) * .012), 1 - Math.pow(.01, dt));
      /* eyes */
      s.nextBlink -= dt; if (s.nextBlink < 0) { s.shut = .16; s.nextBlink = Math.random() < .22 ? .28 : rnd(1.8, 4.6); }
      if (s.shut > 0) { s.shut -= dt; lidT = 1; }
      s.lid = lerp(s.lid, lidT, 1 - Math.pow(lidT > s.lid ? 1e-14 : 1e-7, dt));
      rt -= dt; if (rt < 0 || !rect) { rect = cv.getBoundingClientRect(); rt = .5; }
      if (now - ptr.t < 2.2) { const f = { x: rect.left + rect.width * .5, y: rect.top + rect.height * .5 }, dx = ptr.x - f.x, dy = ptr.y - f.y, L = Math.hypot(dx, dy) || 1, k = Math.min(1, L / 160); s.gtx = dx / L * k; s.gty = dy / L * k; }
      else { s.nextLook -= dt; if (s.nextLook < 0) { s.nextLook = rnd(1.1, 3); const c = Math.random() < .5; s.gtx = c ? 0 : rnd(-.8, .8); s.gty = c ? 0 : rnd(-.3, .6); } }
      s.gx = lerp(s.gx, s.gtx, 1 - Math.pow(1e-5, dt)); s.gy = lerp(s.gy, s.gty, 1 - Math.pow(1e-5, dt));
      /* little ideas of his own */
      s.nextIdle -= dt; if (s.nextIdle < 0 && !A && v < 0 && !calm) { s.nextIdle = rnd(6, 12); const z = Math.random(); if (z < .35) s.cvl += 4; else if (z < .6 && F.c) { s.cv[0] += 3; setTimeout(() => s.cv[1] += 3, 260); } else if (z < .8) s.sv += 1.1; else P.hop(); }
      s.lean = lerp(s.lean, s.gx * .018 + al, 1 - Math.pow(.02, dt));
      const br = calm ? 0 : (Math.sin(s.t * 2.1 + s.ph) * .5 + .5) * (o.br || .014), g = G.g, u = G.u;
      if (o.on) o.on(s, dt, now, P);
      g.uniform1f(u.mo, s.mo); g.uniform1f(u.mw, s.mw); g.uniform2f(u.ca, s.ca[0], s.ca[1]); g.uniform4f(u.K, (F.k ? F.k[0] : 0) * asp, F.k ? F.k[1] : 0, s.curl, F.kr || 0);
      g.uniform1f(u.nod, s.nod + an); g.uniform1f(u.br, br); g.uniform1f(u.sq, clamp(s.sq + asq, -.4, .5)); g.uniform1f(u.lean, s.lean + (s.dragLean || 0)); g.uniform1f(u.tw, (o.wind || 0) * Math.sin(s.t * 1.7 + s.ph) + twist);
      g.uniform2f(u.off, s.x + ax, s.y + ay); g.uniform1f(u.lid, s.lid); g.uniform2f(u.gz, s.gx, s.gy);
      g.clear(g.COLOR_BUFFER_BIT); g.drawElements(g.TRIANGLES, G.n, g.UNSIGNED_SHORT, 0);
    }
    if (!o.quietTap) cv.addEventListener("pointerdown", () => { P.poke(); fx("tap"); if (o.onTap) o.onTap(P); });
    return P;
  }

  /* ---------------- sparkles, crumbs, confetti over the whole screen ---------------- */
  let FXC = null, parts = []; const COLS = ["#ffcf2e", "#f06ba8", "#3d9be9", "#4caf50", "#ff8a1f", "#8e4fd6"];
  function fxLayer() {
    if (FXC && FXC.isConnected) return; FXC = document.createElement("canvas"); FXC.className = "hl-fx"; document.body.append(FXC);
    const fit = () => { FXC.width = innerWidth * DPR; FXC.height = innerHeight * DPR; }; fit(); addEventListener("resize", fit);
  }
  const SPR = {}; ["stern", "herz", "nuss", "laub", "flocke", "falter", "bluete-w", "bluete-l", "bluete-g"].forEach(n => img(O(n)).then(i => SPR[n] = i));
  function burst(x, y, kind = "stern", n = 14, col) {
    fxLayer();
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(120, 460) * (kind === "krumen" ? .6 : 1); parts.push({ kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (kind === "konfetti" ? 320 : 130), r: rnd(0, 6), vr: rnd(-7, 7), z: kind === "krumen" ? rnd(3, 8) : kind === "farbe" ? rnd(4, 11) : kind === "funke" ? rnd(3, 8) : rnd(13, 26), life: rnd(.6, 1.15) * (kind === "konfetti" ? 1.9 : 1), t: 0, col: col || COLS[i % COLS.length] }); }
    if (!burst.on) { burst.on = true; tick(draw); }
  }
  function draw(dt) {
    const g = FXC.getContext("2d"); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => (p.t += dt) < p.life);
    for (const p of parts) {
      p.vy += (p.kind === "funke" ? 60 : 720) * dt; if (p.kind === "konfetti") { p.vx *= 1 - 1.6 * dt; p.vy = Math.min(p.vy, 190); } p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      const k = 1 - p.t / p.life; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = Math.min(1, k * 2.2);
      if (p.kind === "konfetti") { g.fillStyle = p.col; g.scale(1, Math.cos(p.r * 2.3)); g.fillRect(-p.z * .35, -p.z * .22, p.z * .7, p.z * .44); }
      else if (p.kind === "krumen") { g.fillStyle = ["#a9632c", "#d79a5b", "#7a431c"][p.z * 10 % 3 | 0]; g.beginPath(); g.ellipse(0, 0, p.z * .6, p.z * .45, 0, 0, 7); g.fill(); }
      else if (p.kind === "farbe") { g.fillStyle = p.col; g.beginPath(); g.arc(0, 0, p.z * (.4 + k * .6), 0, 7); g.fill(); g.fillStyle = "#ffffff88"; g.beginPath(); g.arc(-p.z * .3, -p.z * .3, p.z * .2, 0, 7); g.fill(); }
      else if (p.kind === "funke") { const z = p.z * k * 2; g.fillStyle = p.col === "w" ? "#fff" : p.col; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? z * .28 : z; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); }
      else if (SPR[p.kind]) { const z = p.z * (.5 + k * .5) * 1.5; g.drawImage(SPR[p.kind], -z / 2, -z / 2, z, z * SPR[p.kind].height / SPR[p.kind].width); }
      g.restore();
    }
    if (!parts.length) { burst.on = false; g.clearRect(0, 0, innerWidth, innerHeight); return false; }
  }
  const at = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* ---------------- the painted world behind the Heft ---------------- */
  const AIR = { herbst: ["laub", 9], dschungel: ["falter", 4], garten: ["falter", 4], haus: ["staub", 22], bambus: ["staub", 26], meer: ["blase", 14], nacht: ["gluh", 22], savanne: ["staub", 18], kueche: ["flocke", 14] };
  function stage(world) {
    const b = document.createElement("div"); b.className = "hl-bg"; b.dataset.w = world; b.innerHTML = `<img src="${DIR}bg/${world}.webp" alt=""><canvas></canvas>`;
    const im = b.firstElementChild, cv = b.lastElementChild, [kind, n] = AIR[world] || AIR.haus; let mx = 0, my = 0, W = 0, HH = 0;
    const A = Array.from({ length: calm ? 0 : n }, () => ({ x: Math.random(), y: Math.random(), s: rnd(.6, 1.3), p: rnd(0, 6.3), v: rnd(.6, 1.4) })); let acc = 0;
    tick((dt, now) => {
      if (!b.isConnected) return false;
      acc += dt; if (acc < .03) return; const d = acc; acc = 0;
      const w = b.clientWidth, h = b.clientHeight; if (w !== W || h !== HH) { W = cv.width = w; HH = cv.height = h; }
      const tx = now - ptr.t < 4 ? (ptr.x / innerWidth - .5) : Math.sin(now * .12) * .4, ty = now - ptr.t < 4 ? (ptr.y / innerHeight - .5) : 0; mx = lerp(mx, tx, .05); my = lerp(my, ty, .05);
      im.style.transform = `scale(1.07) translate3d(${-mx * 2.4}%,${-my * 1.6}%,0)`;
      const g = cv.getContext("2d"); g.clearRect(0, 0, W, HH);
      for (const a of A) {
        a.p += d * a.v; let x = a.x * W, y = a.y * HH;
        if (kind === "laub" || kind === "flocke") { a.y += d * .055 * a.v; a.x += Math.sin(a.p) * d * .03; if (a.y > 1.05) { a.y = -.06; a.x = Math.random(); } const I = SPR[kind]; if (I) { const z = 30 * a.s; g.save(); g.translate(x, y); g.rotate(Math.sin(a.p) * 1.1); g.drawImage(I, -z / 2, -z / 2, z, z); g.restore(); } }
        else if (kind === "falter") { a.x += Math.cos(a.p * .5) * d * .05; a.y = clamp(a.y + Math.sin(a.p * .7) * d * .06, .04, .9); if (a.x < -.05) a.x = 1.05; if (a.x > 1.05) a.x = -.05; const I = SPR.falter; if (I) { const z = 34 * a.s; g.save(); g.translate(x, y); g.rotate(Math.sin(a.p) * .25); g.scale(.25 + .75 * Math.abs(Math.sin(a.p * 7)), 1); g.drawImage(I, -z / 2, -z / 2, z, z); g.restore(); } }
        else if (kind === "blase") { a.y -= d * .06 * a.v; a.x += Math.sin(a.p) * d * .02; if (a.y < -.05) a.y = 1.05; g.strokeStyle = "#ffffffb0"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 9 * a.s, 0, 7); g.stroke(); g.fillStyle = "#ffffff30"; g.fill(); }
        else { a.x += Math.sin(a.p * .4) * d * .015; a.y -= d * .012 * a.v; if (a.y < -.02) a.y = 1.02; const k = .35 + .65 * Math.abs(Math.sin(a.p)), R = (kind === "gluh" ? 9 : 6) * a.s, gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(255,${kind === "gluh" ? 226 : 244},${kind === "gluh" ? 120 : 200},${k})`); gr.addColorStop(1, "rgba(255,230,140,0)"); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
      }
    });
    return b;
  }

  /* ---------------- Buntelo in the Heft ---------------- */
  let bun = null, big = null;                   /* bun = cover figure on the page edge, big = the big Buntelo inside a task */
  const who = () => (big && big.el.isConnected ? big : bun && bun.el.isConnected && bun.el.offsetParent !== null ? bun : null);
  const figOf = b => (BOOK[b.n] || ["malbuch", "haus"]);
  const quer = () => innerHeight <= 520 && innerWidth > innerHeight * 1.25;   /* phone held sideways: title and Buntelo on the left, the task gets the full height */
  const headH = () => quer() ? 112 : innerWidth < 760 ? (innerHeight < 620 ? 84 : 104) : innerHeight < 680 ? 118 : 158;
  function enter(b) { if (bun) bun.free(); const [f] = figOf(b); const k = FIG[f].n ? 1 : .94; bun = puppet(f, headH() * k, { px: .13, onTap: () => { const p = document.querySelector("#play .hp-bunt"); if (p) p.click(); } }); bun.ready.then(fit); return bun; }
  /* fill every <div class="hl-face"> that a task puts on the page with the big Buntelo */
  function mount(box) {
    const slots = [...box.querySelectorAll(".hl-face:not(.on)")]; if (!slots.length) return;
    slots.forEach((d, i) => { d.classList.add("on"); if (i) return; if (big) big.free(); const h = +d.dataset.h || 200; big = puppet("front", innerWidth < 760 ? h * .8 : h, { px: .22, pt: .2 }); d.append(big.el); if (d.dataset.l) big.cheeks(+d.dataset.l, +(d.dataset.r || d.dataset.l)); });
    head(box);
  }
  /* only ONE Buntelo at a time: the cover figure steps aside when he is needed in the task */
  function head(box) { const pg = box.closest(".hpage"); if (pg) pg.classList.toggle("nobun", !!box.querySelector(".hl-face,.maze,.hl-solo")); if (box.classList.contains("hpb")) box.classList.toggle("buehne", !!box.firstElementChild && !box.querySelector(".trace,.dots,.cwrap,.himmel")); }
  const setBig = p => { if (big && big !== p) big.free(); big = p; return p; };
  const fit = () => { if (!bun) return; const h = Math.min(headH() * (FIG[bun.name].n ? 1 : .94), innerWidth * (quer() ? .2 : innerWidth < 760 ? .36 : .3) / bun.aspect); if (Math.abs(h - bun.height) > 2) bun.resize(h); const P = document.querySelector("#play"); if (P) { P.style.setProperty("--bw", Math.round(h * bun.aspect) + "px"); P.style.setProperty("--bh", Math.round(h) + "px"); } };
  /* nothing may be cut off: when a task is taller than the paper it is drawn a little smaller */
  const passt = box => { if (!box.classList.contains("hpb")) return; box.style.zoom = ""; if (box.matches(".paint,.welt") || box.querySelector("svg.trace,svg.dots,svg.maze,.cwrap,.himmel,.hl-solo")) return;
    let z = 1; const zu = () => Math.min(box.clientHeight / box.scrollHeight, box.clientWidth / box.scrollWidth); for (let i = 0; i < 6 && zu() < .99 && z > .5; i++) { z = Math.max(.5, z * Math.max(.8, Math.min(.96, zu() + .04))); box.style.zoom = z.toFixed(3); } };
  let passtT = 0, passtS = 0; const passtBald = box => { cancelAnimationFrame(passtT); passtT = requestAnimationFrame(() => box.isConnected && passt(box)); clearTimeout(passtS); passtS = setTimeout(() => box.isConnected && passt(box), 320); };
  addEventListener("resize", () => { if (bun && bun.el.isConnected) fit(); const b = document.querySelector("#play.live .hpb"); if (b) passtBald(b); });
  const watch = body => { const m = new MutationObserver(() => { mount(body); head(body); passtBald(body); }); m.observe(body, { childList: true, subtree: true, characterData: true }); mount(body); head(body); passtBald(body); return m; };
  /* something flies in an arc into Buntelo's mouth: Mampf! */
  function eat(from, o = {}) {
    const p = o.to || who(), [x0, y0] = Array.isArray(from) ? from : at(from); if (!p) return Promise.resolve();
    const e = document.createElement("div"); e.className = "hl-fly"; e.innerHTML = o.html || nutImg(); document.body.append(e); const z = o.size || 46, t0 = performance.now(), D = o.ms || 620; p.s.gtx = 0;
    return new Promise(res => tick(() => { const q = clamp((performance.now() - t0) / D, 0, 1), f = p.face(), x = lerp(x0, f.x, q), y = lerp(y0, f.y, q) - Math.sin(q * Math.PI) * (90 + Math.abs(x0 - f.x) * .12), k = z * (1 - q * q * .55); if (q > .55 && s_open(p)) p.s.mo = 1.35;
      e.style.cssText = `width:${k}px;height:${k}px;transform:translate(${x - k / 2}px,${y - k / 2}px) rotate(${q * 420}deg)`;
      if (q >= 1) { e.remove(); p.chew(o.n || 3); burst(f.x, f.y, "krumen", 8); p.s.sv -= 1; res(); return false; } }));
  }
  const s_open = p => p.s.chew <= 0;

  /* ---------------- "Was du malst, wird lebendig": the coloured picture leaves the paper ---------------- */
  function cutout(src, out) {                   /* coloured picture + "outside" mask -> stickers with a white paper edge: the biggest one is the hero, small ones float */
    const W = src.width, HH = src.height, q = 4, w = Math.ceil(W / q), h = Math.ceil(HH / q), sm = new Uint8Array(w * h), lab = new Int16Array(w * h), px = src.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, W, HH).data;
    for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) if (!out[y * W + x]) sm[(y >> 2) * w + (x >> 2)] = 1;
    const isl = []; let id = 0;
    for (let i = 0; i < sm.length; i++) { if (!sm[i] || lab[i]) continue; const st = [i], c = { id: ++id, n: 0, x0: w, x1: 0, y0: h, y1: 0 }; lab[i] = id;
      while (st.length) { const k = st.pop(), x = k % w, y = (k / w) | 0; c.n++; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy, j = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && sm[j] && !lab[j]) { lab[j] = id; st.push(j); } } }
      isl.push(c); }
    isl.sort((a, b) => b.n - a.n); const e = Math.round(W * .011) + 3;
    return isl.filter((c, i) => !i || (c.n > w * h * .0022 && i < 9)).map(c => {
      const x0 = c.x0 * q, y0 = c.y0 * q, ww = Math.min(W, (c.x1 + 1) * q) - x0, hh = Math.min(HH, (c.y1 + 1) * q) - y0, a = document.createElement("canvas"); a.width = ww; a.height = hh; const g = a.getContext("2d"), d = g.createImageData(ww, hh);
      for (let y = 0; y < hh; y++) for (let x = 0; x < ww; x++) { const X = x + x0, Y = y + y0; if (out[Y * W + X] || lab[(Y >> 2) * w + (X >> 2)] !== c.id) continue; const k = (Y * W + X) * 4, j = (y * ww + x) * 4; d.data[j] = px[k]; d.data[j + 1] = px[k + 1]; d.data[j + 2] = px[k + 2]; d.data[j + 3] = 255; }
      g.putImageData(d, 0, 0); const wh = document.createElement("canvas"); wh.width = ww; wh.height = hh; const wg = wh.getContext("2d"); wg.drawImage(a, 0, 0); wg.globalCompositeOperation = "source-in"; wg.fillStyle = "#fffdf7"; wg.fillRect(0, 0, ww, hh);
      const r = document.createElement("canvas"); r.width = ww + 2 * e; r.height = hh + 2 * e; const z = r.getContext("2d"); for (let i = 0; i < 20; i++) z.drawImage(wh, e + Math.cos(i / 20 * 6.283) * e * .85, e + Math.sin(i / 20 * 6.283) * e * .85); z.drawImage(a, e, e);
      return { cv: r, x: x0 - e, y: y0 - e };
    });
  }
  function alive(host, parts, world) {
    const pic = parts[0].cv, b = document.createElement("div"); b.className = "hl-alive"; b.append(stage(world)); host.append(b);
    const sh = document.createElement("i"); sh.className = "hl-shadow"; b.append(sh);
    const W = b.clientWidth, HH = b.clientHeight, asp = pic.width / pic.height, h = Math.min(HH * .76, W * .74 / asp);
    let X = W / 2, Y = 0, vy = 0, vx = 0, drag = null, born = 0, dir = 1, walk = 0;
    const p = puppet(pic, h, { px: .1, pt: .12, mute: true, br: .02, wind: .012, quietTap: true, cls: "hl-figur", on: (s, dt) => {
      born += dt; if (born < .7) { const q = born / .7, k = 1 + Math.pow(2, -9 * q) * Math.sin((q * 9 - .75) * 2.1) * -1; s.sq = Math.max(-.4, (k - 1) * .5); }
      if (drag) { s.dragLean = lerp(s.dragLean || 0, clamp(vx * -.0006, -.25, .25), .2); vx *= .85; }
      else { vy += 2600 * dt; Y += vy * dt; if (Y > 0) { if (vy > 260) { s.sv -= Math.min(5, vy / 260); vy = -vy * .34; if (vy > -90) vy = 0; } else vy = 0; Y = 0; } s.dragLean = lerp(s.dragLean || 0, 0, .1);
        walk -= dt; if (walk < 0 && Y === 0 && born > 1.6 && !calm) { walk = rnd(1.4, 2.8); vy = -rnd(330, 520); s.sv += 1; dir = X > W * .68 ? -1 : X < W * .32 ? 1 : Math.random() < .5 ? -1 : 1; vx = dir * rnd(30, 110); } if (Y < 0) X = clamp(X + vx * dt, W * .2, W * .8); }
      place(); } });
    const place = () => { const e = p.el, bot = HH * .06; e.style.transform = `translate(${X - e.offsetWidth / 2}px,${Y}px)`; e.style.bottom = bot + "px"; sh.style.transform = `translate(${X}px,0) translate(-50%,50%) scale(${clamp(1 + Y / 420, .4, 1)})`; sh.style.bottom = bot + 4 + "px"; sh.style.width = h * asp * .8 + "px"; };
    /* clouds, stars, butterflies … of the picture float around the hero */
    const k0 = h / pic.height, mx = W / 2 - h * asp / 2, my = HH * .94 - h;
    parts.slice(1).forEach((q, i) => { const w = q.cv.width * k0, z = q.cv.height * k0, c = q.cv, f = document.createElement("div"); f.className = "hl-insel"; f.style.cssText = `left:${clamp(mx + (q.x - parts[0].x) * k0, 6, W - w - 6)}px;top:${clamp(my + (q.y - parts[0].y) * k0, 6, HH - z - 6)}px;width:${w}px;height:${z}px;--d:${-i * .7}s;--r:${i % 2 ? 5 : -5}deg`; f.append(c); f.onpointerdown = () => { fx("tap"); burst(...at(f), "funke", 12, "#ffe27a"); f.classList.remove("dreh"); void f.offsetWidth; f.classList.add("dreh"); }; b.append(f); });
    p.ready.then(() => { b.append(p.el); p.el.style.margin = "0"; place(); burst(...at(b), "stern", 16); burst(...at(b), "funke", 26, "#fff3b0"); });
    b.addEventListener("pointerdown", ev => { if (ev.target !== p.el) return; b.setPointerCapture(ev.pointerId); drag = { x: ev.clientX, y: ev.clientY, X, Y, m: 0 }; p.s.sv += 1.4; fx("tap"); });
    b.addEventListener("pointermove", ev => { if (!drag) return; const nx = clamp(drag.X + ev.clientX - drag.x, W * .12, W * .88); vx = (nx - X) * 60; X = nx; Y = Math.min(0, drag.Y + ev.clientY - drag.y); drag.m = Math.max(drag.m, Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y)); });
    const up = () => { if (!drag) return; if (drag.m < 8) { vy = -760; p.s.sv += 2; burst(...at(p.el), "herz", 6); fx("ok"); if (who()) who().hop(); } else vy = 0; drag = null; vx = 0; }; b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
    return { el: b, p };
  }
  /* a mandala comes alive: its rings turn against each other */
  function wheel(host, src, line, world) {
    const b = document.createElement("div"); b.className = "hl-alive"; b.append(stage(world)); host.append(b); const N = src.width, c = N / 2, cuts = [0];
    for (let r = Math.round(N * .06); r < N * .495; r++) { let k = 0; for (let i = 0; i < 180; i++) { const a = i / 180 * 6.283, x = Math.round(c + Math.cos(a) * r), y = Math.round(src.height / 2 + Math.sin(a) * r); if (line[y * N + x]) k++; } if (k > 168 && r - cuts[cuts.length - 1] > N * .05) cuts.push(r + 1); }
    if (cuts[cuts.length - 1] < N * .46) cuts.push(Math.floor(N * .497));
    const z = Math.min(b.clientWidth, b.clientHeight) * .9, cv = document.createElement("canvas"); cv.className = "hl-rad"; cv.width = cv.height = Math.round(z * DPR); cv.style.width = cv.style.height = z + "px"; b.append(cv); const g = cv.getContext("2d"), k = cv.width / N, off = cuts.map(() => 0), sp = cuts.map((_, i) => (i % 2 ? -1 : 1) * (.22 + .05 * i)); let boost = 5;
    const rings = cuts.slice(0, -1).map((r0, i) => { const q = document.createElement("canvas"); q.width = q.height = cv.width; const x = q.getContext("2d"); x.beginPath(); x.arc(cv.width / 2, cv.width / 2, cuts[i + 1] * k, 0, 7); if (r0) x.arc(cv.width / 2, cv.width / 2, r0 * k, 0, 7, true); x.clip(); x.drawImage(src, 0, 0, cv.width, cv.width); return q; });
    tick(dt => { if (!cv.isConnected) return false; boost = lerp(boost, 1, 1 - Math.pow(.35, dt)); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.width); rings.forEach((q, i) => { off[i] += sp[i] * dt * boost; g.setTransform(1, 0, 0, 1, cv.width / 2, cv.width / 2); g.rotate(off[i]); g.drawImage(q, -cv.width / 2, -cv.width / 2); }); });
    cv.addEventListener("pointerdown", () => { boost = 11; fx("ok"); burst(...at(cv), "funke", 20, "#ffe27a"); }); burst(...at(b), "stern", 16); return { el: b };
  }

  /* ---------------- Buntelo hops from place to place (maze, number line) ----------------
     map(pos) gives the place for his feet in screen pixels and his height */
  function walker(host, map, start, o = {}) {
    const p = setBig(puppet("front", 60, { px: .2, pt: .3, cls: "hl-walk", quietTap: true })); host.append(p.el); p.el.style.margin = "0"; let q = [], cur = start, t = 0, ready = null, h = 60;
    tick(dt => {
      if (!p.el.isConnected) return false; const n = q[0]; let pos = cur, y = 0;
      if (n) { t += dt / (q.length > 3 ? .07 : o.ms || .17); const k = Math.min(1, t); pos = [lerp(cur[0], n[0], k), lerp(cur[1], n[1], k)]; y = Math.sin(k * Math.PI) * (o.arc || .22); p.s.dragLean = (n[0] - cur[0]) * .10; if (t >= 1) { cur = n; q.shift(); t = 0; p.s.sv -= 1.3; if (!q.length && ready) { ready(); ready = null; } } } else p.s.dragLean = lerp(p.s.dragLean || 0, 0, .15);
      const m = map(pos); if (!m || !m[2]) return; if (Math.abs(m[2] - h) > 1.5) { h = m[2]; p.resize(h); p.el.style.margin = "0"; }
      const r = host.getBoundingClientRect(); p.el.style.transform = `translate(${m[0] - r.left - p.el.offsetWidth / 2}px,${m[1] - r.top - h * 1.3 - y * h}px)`;
    });
    return { p, to: pos => q.push(pos), still: () => q.length ? new Promise(r => ready = r) : Promise.resolve() };
  }

  /* ---------------- a painted hedge maze ---------------- */
  async function hedge(W, HH, c, segs, seed) {
    const [dark, sand, l2, l3, fw, fl, fg] = await Promise.all([img(DIR + "t-hecke-d.webp"), img(DIR + "t-sand.webp"), img(O("blatt2")), img(O("blatt3")), img(O("bluete-w")), img(O("bluete-l")), img(O("bluete-g"))]);
    const S2 = Math.min(2, 1500 / W), cv = document.createElement("canvas"); cv.width = W * S2; cv.height = HH * S2; const g = cv.getContext("2d"); g.scale(S2, S2); let sd = seed; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    g.beginPath(); g.roundRect ? g.roundRect(4, 4, W - 8, HH - 8, 18) : g.rect(4, 4, W - 8, HH - 8); g.clip();
    const ps = g.createPattern(sand, "repeat"), pd = g.createPattern(dark, "repeat"); ps.setTransform && ps.setTransform(new DOMMatrix().scale(.5)); pd.setTransform && pd.setTransform(new DOMMatrix().scale(.42)); g.fillStyle = ps; g.fillRect(0, 0, W, HH);
    const w = Math.max(11, c * .24), up = w * .62; g.lineCap = "round"; g.lineJoin = "round";
    const path = (dx, dy) => { g.beginPath(); segs.forEach(s => { g.moveTo(s[0] + dx, s[1] + dy); g.lineTo(s[2] + dx, s[3] + dy); }); g.stroke(); };
    g.strokeStyle = "rgba(96,52,14,.28)"; g.lineWidth = w * 1.15; path(w * .3, w * .55);
    g.strokeStyle = "#1f5a16"; g.lineWidth = w; path(0, w * .22); g.strokeStyle = pd; path(0, 0); g.strokeStyle = "rgba(140,200,30,.55)"; g.lineWidth = w * .9; path(0, -up * .55);
    segs.slice().sort((a, b) => a[1] + a[3] - b[1] - b[3]).forEach(s => { const L = Math.hypot(s[2] - s[0], s[3] - s[1]), n = Math.max(2, Math.round(L / (w * .34))); for (let i = 0; i <= n; i++) { const x = lerp(s[0], s[2], i / n) + (r() - .5) * w * .45, y = lerp(s[1], s[3], i / n) - up * .55 + (r() - .5) * w * .5, z = w * (.62 + r() * .4), I = r() < .5 ? l2 : l3; g.save(); g.translate(x, y); g.rotate(r() * 6.3); g.filter = "none"; g.globalAlpha = .95; g.drawImage(I, -z / 2, -z / 2, z, z * I.height / I.width); g.restore(); if (r() < .3) { g.fillStyle = "rgba(20,70,10,.22)"; g.beginPath(); g.ellipse(x, y + z * .32, z * .4, z * .16, 0, 0, 7); g.fill(); } } });
    segs.forEach(s => { if (r() < .26) { const q = r(), x = lerp(s[0], s[2], q), y = lerp(s[1], s[3], q) - up * .7, z = w * .95, I = [fw, fl, fg][r() * 3 | 0]; g.drawImage(I, x - z / 2, y - z / 2, z, z * I.height / I.width); } });
    return cv.toDataURL("image/webp", .85);
  }

  /* ---------------- turning a page: a real sheet folds over ---------------- */
  function flip(box, dir) {
    if (calm || !box.firstChild) return; const c = box.cloneNode(true), a = box.querySelectorAll("canvas"), b = c.querySelectorAll("canvas");
    a.forEach((x, i) => { if (!x.classList.contains("hl-pup")) try { b[i].getContext("2d").drawImage(x, 0, 0); } catch (e) {} else b[i].remove(); });
    c.className = "hpage hl-turn"; c.removeAttribute("id"); c.insertAdjacentHTML("beforeend", `<i class="hl-back"></i><i class="hl-shade"></i>`); box.parentNode.append(c);
    const T = { duration: 720, easing: "cubic-bezier(.45,.05,.35,1)", fill: "both" }; c.animate(dir > 0 ? [{ transform: "rotateY(0)" }, { transform: "rotateY(-88deg) skewY(-3deg)", offset: .55 }, { transform: "rotateY(-178deg)", opacity: 1, offset: .98 }, { transform: "rotateY(-180deg)", opacity: 0 }] : [{ transform: "none", opacity: 1 }, { transform: "translateX(18%) rotate(3deg)", opacity: 0 }], T).onfinish = () => c.remove();
    c.lastElementChild.animate([{ opacity: 0 }, { opacity: .55, offset: .5 }, { opacity: 0 }], T);
    if (dir < 0) box.animate([{ transform: "rotateY(-170deg)" }, { transform: "rotateY(-80deg) skewY(3deg)", offset: .45 }, { transform: "none" }], { ...T, fill: "none" });
  }
  /* opening the Heft: the cover swings open and Buntelo jumps out of it */
  function open(P, cover) {
    if (calm) return Promise.resolve(); const o = document.createElement("div"); o.className = "hl-open"; o.innerHTML = `<div class="hl-buch"><div class="hl-seite"></div><img src="${cover}" alt=""></div>`; P.append(o);
    const im = o.querySelector("img"); im.animate([{ transform: "rotateY(0)" }, { transform: "rotateY(0)", offset: .18 }, { transform: "rotateY(-158deg)" }], { duration: 950, easing: "cubic-bezier(.5,0,.3,1)", fill: "both" });
    const jump = bun.ready.then(async () => { let b = who(); if (b && b !== bun) await b.ready; b = who(); if (!b) return; const e = b.el, r = e.getBoundingClientRect(), cx = innerWidth / 2 - (r.left + r.width / 2), cy = innerHeight * .55 - (r.top + r.height / 2); e.style.zIndex = 60; e.animate([{ transform: `translate(${cx}px,${cy + 60}px) scale(.2)`, opacity: 0 }, { transform: `translate(${cx}px,${cy + 60}px) scale(.2)`, opacity: 0, offset: .3 }, { transform: `translate(${cx}px,${cy - 60}px) scale(1.7)`, opacity: 1, offset: .55, easing: "ease-in-out" }, { transform: `translate(${cx}px,${cy - 40}px) scale(1.7)`, offset: .68, easing: "cubic-bezier(.4,0,.2,1)" }, { transform: "none" }], { duration: 1750, fill: "none" }); setTimeout(() => { b.s.cvl += 6; b.s.sv += 2; burst(innerWidth / 2, innerHeight * .5, "stern", 16); burst(innerWidth / 2, innerHeight * .5, "konfetti", 26); fx("ok"); }, 820); setTimeout(() => b.s.sv -= 3, 1720); });
    o.addEventListener("pointerdown", () => o.remove()); setTimeout(() => { o.classList.add("weg"); setTimeout(() => o.remove(), 420); }, 1150); return jump;
  }
  /* cheeks of the cover figure = how much of the Heft is done (that is Buntelo's Backen-Pass) */
  const fill = f => { if (bun) bun.cheeks(f * .62, f * .62); };

  return { setBig, walker, mount: b => { mount(b); head(b); }, FIG, O, DIR, nutImg, puppet, burst, at, stage, enter, watch, eat, who, alive, wheel, cutout, hedge, flip, open, fill, figOf, tick, img, get bun() { return bun; }, get big() { return big; }, faceHTML: (h, l, r) => `<div class="hl-face" data-h="${h}"${l != null ? ` data-l="${l}" data-r="${r == null ? l : r}"` : ""}></div>`, headH, calm };
})();

/* ======================= look of the living Hefte ======================= */
if (HL) document.head.append(Object.assign(document.createElement("style"), { textContent: `
#play.live.on{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;gap:6px;width:auto;max-width:none;margin:0;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));overflow:hidden;background:#cfe6ef;animation:none;touch-action:manipulation;-webkit-user-select:none;user-select:none}
.hl-bg{position:absolute;inset:0;overflow:hidden;border-radius:inherit}.hl-bg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;will-change:transform}.hl-bg canvas{position:absolute;inset:0;width:100%;height:100%}
#play.live>.hl-bg:after{content:"";position:absolute;inset:0;background:linear-gradient(#2a184033,#2a184000 24%,#2a184000 78%,#2a184040)}
#play.live>*:not(.hl-bg){position:relative;z-index:1}
#play.live .titlebar{flex:none;margin:0;display:flex;align-items:center;gap:10px;min-height:48px;width:100%;max-width:1120px;align-self:center}
#play.live .titlebar h1{flex:1;min-width:0;margin:0;color:#fff;text-shadow:0 2px 0 #3a2a55,0 3px 10px #3a2a55aa;font-size:clamp(17px,2.4vw,25px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
#play.live .titlebar .hcov{display:none}#play.live .titlebar .icon{flex:none}#play.live .hl-ton{font-size:20px}
#play.live .hpass{background:#fffaf0;padding:3px 14px 3px 6px;box-shadow:0 3px 0 #0000002e}.hpass .hl-nut{width:36px}
.hl-mid{flex:1;min-height:0;width:100%;max-width:1120px;align-self:center;display:flex;padding-top:calc(var(--bh,150px)*.30);perspective:1900px;--px:clamp(12px,2.2vw,26px)}
.hl-mid:before,.hl-mid:after{content:"";position:absolute;left:0;right:0;top:calc(var(--bh,150px)*.30);bottom:0;border-radius:22px;background:#f1e4cb;transform-origin:0 100%;transform:rotate(.55deg) translate(5px,4px)}
.hl-mid:after{z-index:0;background:#f8eedb;transform:rotate(-.25deg) translate(3px,2px)}.hl-mid.ende:before{display:none}
#play.live .hpage{position:relative;z-index:1;flex:1;min-width:0;display:flex;flex-direction:column;border:0;border-radius:22px;margin:0;padding:12px var(--px) 12px;background:radial-gradient(120% 90% at 30% 0,#fffef9,#fdf6e6 70%,#f6ead1);box-shadow:0 14px 34px #1d0f3355;animation:none;transform-origin:0 50%;overflow:hidden;
-webkit-mask:radial-gradient(circle 23px at calc(100% - 6px) calc(100% - 4px),#0000 97%,#000) 0 0/100% 100%;mask:radial-gradient(circle 23px at calc(100% - 6px) calc(100% - 4px),#0000 97%,#000) 0 0/100% 100%}
.hl-mid.ende .hpage{-webkit-mask:none!important;mask:none!important}
.hl-ecke{position:absolute!important;right:-6px;bottom:-6px;width:58px;height:58px;padding:0;background:none!important;border:0!important;box-shadow:none!important;z-index:4!important}.ende .hl-ecke{display:none}
.hl-turn{position:absolute!important;left:0;right:0;top:calc(var(--bh,150px)*.30);bottom:0;z-index:6!important;pointer-events:none;-webkit-backface-visibility:visible;backface-visibility:visible}
.hl-back{position:absolute;inset:0;background:#f7ecd6;transform:rotateY(180deg);-webkit-backface-visibility:hidden;backface-visibility:hidden}.hl-shade{position:absolute;inset:0;background:linear-gradient(90deg,#3a200088,#3a200000 60%);opacity:0}
.hl-sitz{position:absolute!important;z-index:5!important;left:calc(var(--px) - 4px);top:0;height:var(--bh,150px);pointer-events:none}.hl-sitz .hl-pup{pointer-events:auto;display:block}
.hpage.nobun~.hl-sitz{display:none}
.hl-pup{display:block;position:relative;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#play.live .hph{flex:none;min-height:calc(var(--bh,150px)*.70 - 8px);padding-left:calc(var(--bw,150px) + 12px);align-items:center;gap:10px}#play.live .nobun .hph{padding-left:0;min-height:0}
#play.live .hp-t{flex:1}#play.live .hp-t h2{font-size:clamp(19px,2.7vw,29px)}#play.live .hp-say{font-size:clamp(14px,1.75vw,18px);line-height:1.3;margin-top:3px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
#play.live .hp-bunt{order:3;width:54px;height:54px;background:none;border:0;box-shadow:none;animation:hlLocke 3.4s ease-in-out infinite;transform-origin:50% 90%}#play.live .hp-bunt img{width:100%;filter:drop-shadow(0 3px 2px #7a430c55)}
@keyframes hlLocke{0%,70%,100%{transform:none}76%{transform:rotate(-16deg) scale(1.1)}82%{transform:rotate(12deg)}88%{transform:rotate(-7deg)}94%{transform:rotate(3deg)}}
#play.live .hp-ok{display:none}
#play.live .hpb{flex:1 1 0;min-height:0;margin-top:8px;overflow:auto;overscroll-behavior:contain;gap:10px;scrollbar-width:none;transition:opacity .3s}#play.live .hpb::-webkit-scrollbar{display:none}
#play.live .hpb:before,#play.live .hpb:after{content:"";margin:auto 0}#play.live .hpb.paint:before,#play.live .hpb.paint:after,#play.live .hpb.welt:before,#play.live .hpb.welt:after{display:none}
#play.live .hfin{position:absolute!important;left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));z-index:12!important;margin:0;gap:10px;align-items:center;flex-wrap:nowrap;animation:hlUp .45s cubic-bezier(.2,1.6,.4,1)}@keyframes hlUp{from{transform:translateY(60px);opacity:0}}
#play.live .hfin button{margin:0;flex:none}#play.live .hfin .linab{flex:0 1 auto;min-width:0}#play.live.gelost .hnav{visibility:hidden}#play.live .linab{background:linear-gradient(#fff,#ffeaf5);max-width:460px;padding:6px 14px 6px 8px}#play.live .linab img{width:50px;height:50px;object-fit:contain}#play.live .linab .stab{width:34px;margin-left:-16px;animation:hlLocke 2.6s infinite}
#play.live .hnav{flex:none;margin:0;width:100%;max-width:1120px;align-self:center;padding:0 2px}#play.live .hn-arrow{width:50px;height:50px;background:#fffaf0}#play.live .hn-dots{padding:4px 2px 6px;scrollbar-width:none}#play.live .hn-dots::-webkit-scrollbar{display:none}
#play.live .hn-dot{background:#fffaf0;min-width:40px;height:40px;padding:0 4px}#play.live .hn-dot.ok{background:none;box-shadow:none;border-color:transparent}.hn-dot .hl-nut{width:36px;display:block;filter:drop-shadow(0 3px 2px #0005)}#play.live .hn-dot.cur{outline:4px solid #fff;transform:scale(1.08)}
.hl-nut,.hl-obj{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none;-webkit-user-drag:none}
.hl-fx{position:fixed;inset:0;width:100%;height:100%;z-index:95;pointer-events:none}.hl-fly{position:fixed;left:0;top:0;z-index:94;pointer-events:none;display:grid;place-items:center;will-change:transform}.hl-fly>*{width:100%!important;height:auto;max-width:100%;filter:drop-shadow(0 5px 5px #0004)}.hl-fly .bign,.hl-fly .zeit{font-size:42px;text-align:center}
/* --- drawing with Lina's star wand --- */
#play.live svg.trace,#play.live svg.dots{flex:100 1 0;min-height:0;max-height:none;max-width:none;width:100%}
.live .trace.panel{border-radius:20px;background:linear-gradient(#fffdf466,#fffdf433),var(--welt) 50% 70%/cover;box-shadow:inset 0 0 0 5px #fffaf0,inset 0 4px 22px #3a1a5533}
.live .trace .road{stroke:#a8702c}.live .trace circle.road{fill:#fff3d6;stroke:#a8702c;stroke-width:4}.live .trace .bahn{fill:none;stroke:#fff6df;stroke-linecap:round;stroke-linejoin:round}.live .trace .st.act .road{stroke:#e8900c}.live .trace .st.act .bahn{animation:hlRoad 1.6s ease-in-out infinite}@keyframes hlRoad{50%{stroke:#ffe59c}}.live .trace.hint .st.act .bahn{stroke:#ffc83d;animation:none}.live .trace .st{opacity:.72}
.live .trace .guide{stroke:#c69a56;stroke-width:6;stroke-dasharray:.1 15}.live .trace .dotg{fill:#c69a56}
.live .trace .ink{stroke-width:15}.live .trace .ink2{fill:none;stroke:var(--hc);stroke-width:32;opacity:.2;stroke-linecap:round;stroke-linejoin:round}.live .trace .ink3{fill:none;stroke:#fff;stroke-width:4;opacity:.6;stroke-linecap:round;stroke-linejoin:round;transform:translate(-2.5px,-3px)}
.live .trace .tip image{filter:drop-shadow(0 5px 3px #0003)}.live .trace .demo{pointer-events:none;opacity:0}.live .trace .dg{fill:#ffd84a55}
.live .trace .lin path{stroke:#ffffffd9;stroke-width:3}.live .trace .lin .bl{stroke:#fff;stroke-width:5}
.live .trace.tanz .st{transform-origin:50% 78%;transform-box:view-box;animation:hlTanz 1s ease-in-out infinite}@keyframes hlTanz{0%,100%{transform:rotate(-3deg) translateY(0)}25%{transform:translateY(-16px) scale(1.03,1.05)}50%{transform:rotate(3deg) translateY(0)}75%{transform:translateY(-16px) scale(1.03,1.05)}}
.live .trace.cut.tanz .st{animation:none}.live .trace .pnut,.live .plocke{filter:drop-shadow(0 4px 3px #0003)}.live .trace .marks .pnut{animation:hlPuls 1.3s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes hlPuls{50%{transform:scale(1.16) rotate(8deg)}}
.live .trace.cut .ink{stroke:#fffdf6;stroke-width:9;filter:drop-shadow(0 3px 1px #0006)}.live .trace.cut .guide{stroke-dasharray:12 10;stroke-width:4;stroke:#6b4a86}.live .trace.cut .road,.live .trace.cut .st.act .road{stroke:#0000000f;animation:none}
.live .sci{transform-box:fill-box;transform-origin:50% 55%;transition:transform .09s}.live .tip.zu .sci{transform:scaleX(.62)}
.live .trace .cutout{stroke:#fffdf6;stroke-width:7;filter:drop-shadow(0 8px 6px #0004);animation:alive 1.1s cubic-bezier(.2,1.8,.4,1) both,hlHops 1.5s 1.1s ease-in-out infinite}.live .wow2{stroke:none}
@keyframes hlHops{0%,100%{transform:scale(1.05,.95)}30%{transform:translateY(-16px) rotate(-4deg) scale(.97,1.04)}55%{transform:scale(1.06,.94)}80%{transform:translateY(-9px) rotate(4deg)}}
/* --- every other task stands on a painted stage --- */
.live .hpb.buehne{border-radius:20px;background:linear-gradient(#fffdf47a,#fffdf43d),var(--welt) 50% 78%/cover;box-shadow:inset 0 0 0 5px #fffaf0,inset 0 4px 22px #3a1a5533;padding:10px}
.live .buehne .chtop:not(:has(svg.clock,.model,.eggfield,.eggrow,.nten,.haus,.sack,.gesch,.nrow)),.live .buehne .chtop p,.live .buehne .rtip,.live .buehne .hriddle p,.live .buehne .gesch,.live .buehne .model{background:#fffaf0ee;border-radius:18px;padding:5px 16px;box-shadow:0 4px 0 #0000001a}.live .buehne .gesch p{background:none;box-shadow:none}
.live .buehne .eggfield,.live .buehne .eggrow,.live .buehne .nten,.live .buehne .chtop>.nrow{background:#fffaf0d9;border-radius:26px;padding:12px 18px}.live .buehne .aufg{color:#fff;-webkit-text-stroke:9px var(--hc);paint-order:stroke;font-size:50px}
/* --- hedge maze --- */
.mzw{position:relative;flex:100 1 0;min-height:0;width:100%;display:flex}.mzw svg.maze{flex:1;width:100%;height:100%;max-width:none;max-height:none}.live .maze.gemalt .walls,.live .maze.gemalt .mz-bg{display:none}.live .maze .tok{display:none}.live .maze .trail{stroke:#fff8dc;stroke-width:9!important;stroke-dasharray:.1 17;opacity:.95}
.live .maze .hk{filter:drop-shadow(0 8px 8px #0003)}.live .maze .ziel{animation:hlPuls 1.7s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.live .maze .mnuts .pnut{animation:hlPuls 1.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center;filter:drop-shadow(0 3px 2px #0005)}
.hl-walk{position:absolute;left:0;top:0;margin:0!important;pointer-events:none;z-index:3}
/* --- star pictures at night --- */
#play.live svg.dots{border-radius:20px;background:linear-gradient(#0b123955,#1a123a22 60%,#0b123966),url(${HL.DIR}bg/nacht.webp) 50% 100%/cover;animation:none}
.live .dots text{fill:#fff;paint-order:stroke;stroke:#151442;stroke-width:4px;stroke-linejoin:round;font-size:17px}.live .dots .sp{transform-box:fill-box;transform-origin:center;animation:hlFunkel 2.2s var(--d,0s) ease-in-out infinite;filter:drop-shadow(0 0 5px #ffe27a)}@keyframes hlFunkel{50%{transform:scale(1.35) rotate(18deg)}}
.live .dots .on .sp{transform:scale(1.7);animation:none}.live .dots .con{stroke:#ffe9a0;stroke-width:5;filter:drop-shadow(0 0 5px #ffd84a)}.live .dots .deco{filter:brightness(0) invert(1)}
.live .dots .fillp{fill:var(--fc)}.live .dots.alive .fillp{opacity:.95}.live .dots.bunt.alive .fillp,.live .dots.bunt.alive .con{opacity:0;transition:opacity .5s}.live .dots .wow{opacity:0;transform:scale(.3);transform-box:fill-box;transform-origin:center;pointer-events:none;transition:opacity .4s,transform .8s cubic-bezier(.2,1.9,.4,1);filter:drop-shadow(0 0 18px #ffe27a)}
.live .dots.alive .dt,.live .dots.alive>.plocke,.live .dots.alive>.pnut{opacity:0;transition:opacity .6s}.live .dots.alive .wow{opacity:1;transform:none;animation:hlHops 1.9s .9s ease-in-out infinite}
/* --- colouring: Buntelo's colour nuts --- */
#play.live .hpb.paint{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:minmax(0,1fr) auto;gap:8px 16px;padding:0 4px 8px;overflow:hidden;align-items:center;justify-items:center}
.live .cwrap{grid-row:1/3;width:100%;height:100%;max-width:none;display:flex;align-items:center;justify-content:center;container-type:size}.cin{position:relative;max-width:100%;max-height:100%;display:flex;line-height:0}.live .ccv{width:auto;height:auto;max-width:100%;max-width:100cqw;max-height:100cqh;border-radius:16px;box-shadow:0 5px 16px #6b4a2440}.live .ccv.alt{position:absolute;inset:0;width:100%;height:100%;box-shadow:none;pointer-events:none}
.live .cpal{display:grid;grid-template-columns:repeat(3,1fr);gap:.8vh 10px;max-width:none}.live .cpot{width:clamp(44px,8.6vh,72px);height:clamp(44px,8.6vh,72px);border:0;border-radius:0;box-shadow:none!important;background:var(--pc) url(${HL.O("nuss-w")}) 50%/100% 100%;background-blend-mode:multiply;-webkit-mask:url(${HL.O("nuss-w")}) 50%/100% 100%;mask:url(${HL.O("nuss-w")}) 50%/100% 100%;transition:transform .25s cubic-bezier(.2,2,.4,1)}.live .cpot.sel{transform:scale(1.28) rotate(-10deg)}
.live .hpb.paint .controls{margin:0;display:grid;grid-template-columns:repeat(4,auto);gap:8px;justify-content:center}.live .controls .klein{width:46px;height:46px;padding:0!important;font-size:20px;border-radius:50%}.live .hpb.paint .controls .big{grid-column:1/-1}.live .hpb.paint .controls .big{font-size:20px;padding:12px 20px}
.live .hpb.welt>.cwrap,.live .hpb.welt>.cpal,.live .hpb.welt>.controls{display:none}#play.live .hpb.welt{display:block;overflow:hidden}
.hl-alive{position:absolute;inset:0;border-radius:18px;overflow:hidden;touch-action:none;animation:hlAuf .7s cubic-bezier(.2,1.1,.4,1)}@keyframes hlAuf{from{clip-path:circle(8% at 50% 60%)}to{clip-path:circle(120% at 50% 60%)}}
.hl-figur{position:absolute!important;left:0;z-index:3;cursor:grab;touch-action:none;filter:drop-shadow(0 6px 5px #0003)}.hl-shadow{position:absolute;left:0;height:26px;border-radius:50%;background:radial-gradient(closest-side,#1a0a3066,#1a0a3000);z-index:2}
.hl-insel{position:absolute;z-index:2;animation:hlSchweb 4.6s var(--d,0s) ease-in-out infinite;cursor:pointer}.hl-insel canvas{width:100%;height:100%;filter:drop-shadow(0 5px 4px #0003)}@keyframes hlSchweb{0%,100%{transform:translateY(5px) rotate(calc(var(--r)*-1))}50%{transform:translateY(-11px) rotate(var(--r))}}.hl-insel.dreh canvas{animation:hlDreh .8s cubic-bezier(.3,1.4,.5,1)}@keyframes hlDreh{to{transform:rotate(360deg) scale(1)}}
.hl-rad{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 8px #fffdf4,0 0 60px #ffe27a;cursor:pointer;z-index:2}
/* --- tiles, nuts, cheeks --- */
.live .chb{border:0;background:linear-gradient(#fff,#fff3da);box-shadow:0 6px 0 #e0c28f,0 10px 16px #7a4d1a30;transition:transform .2s cubic-bezier(.2,2,.4,1);animation:hlTile .5s backwards cubic-bezier(.2,1.7,.4,1)}.live .chb:nth-child(2){animation-delay:.07s}.live .chb:nth-child(3){animation-delay:.14s}.live .chb:nth-child(4){animation-delay:.21s}.live .chb:nth-child(n+5){animation-delay:.28s}@keyframes hlTile{from{transform:translateY(40px) scale(.6);opacity:0}}
.live .chb:active{transform:translateY(4px) scale(.96)}.live .chb.right{background:linear-gradient(#f4ffe9,#cdf0b8);box-shadow:0 6px 0 #7fbf62;animation:alive .6s}.live .chb.shake{animation:wack .4s}.live .chz.pics .chb{padding:10px}.live .chb .hl-obj{width:112px;height:112px}
.live .chz.pics .chb>svg,.live .silbe>svg,.live .model svg,.live .eggfield span>svg:not([viewBox='0 0 100 120']){filter:url(#hl-clay) drop-shadow(0 4px 3px #5a2f0a40)}.live .chz:not(.pics) .chb>svg,.live .eggfield svg,.live .eggrow svg,.live .card svg,.live .sc svg{filter:drop-shadow(0 4px 3px #5a2f0a40)}.live .bign{font-size:54px;text-shadow:0 3px 0 #fff,0 4px 0 #0000001c}.live .gl{stroke:var(--hc);stroke-width:11}.live .gld{fill:var(--hc)}
.live .nrow .nn{width:40px;height:40px}.live .nten span{border-color:#d9bd8c;width:38px;height:38px}.live .chz.groups .nn{width:44px;height:44px}
.live .hl-face{pointer-events:auto}.live .fmouth{width:auto}.live .fcount{right:-46px;top:0;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--hc) 60%,#fff),var(--hc) 60%);box-shadow:0 5px 0 #0002;z-index:2;width:62px;height:62px}.live .fcount.plopp{animation:alive .45s}
.live .fnut{width:84px;height:84px;padding:4px;background:none;border:0;box-shadow:none;animation:hlNut 2.4s ease-in-out infinite}.live .fnut:nth-child(3n){animation-delay:-.8s}.live .fnut:nth-child(3n+1){animation-delay:-1.6s}.live .fnut img{filter:drop-shadow(0 6px 4px #6b3a1455)}@keyframes hlNut{0%,100%{transform:rotate(var(--r,0deg))}50%{transform:translateY(-6px) rotate(calc(var(--r,0deg) + 7deg))}}
.live .feed{gap:8px}.live .cheeks{gap:0}.live .cface{width:auto;z-index:1;position:relative}.live .chk{background:radial-gradient(circle at 38% 30%,#fff3dc,#ffd9a2 62%,#f2ae62);border:0;box-shadow:inset 0 -8px 14px #c7712a55,0 7px 12px #7a4d1a40;min-width:168px;min-height:150px;margin:0 -8px}.live .chk .nn{width:38px;height:38px;filter:drop-shadow(0 3px 2px #7a3a0a66)}.live .cheeks.cmp .chk{animation:hlPuls2 1.8s ease-in-out infinite}.live .cheeks.cmp .chk.r{animation-delay:-.9s}@keyframes hlPuls2{50%{transform:scale(1.05)}}.live .chk.right{background:radial-gradient(circle at 38% 30%,#f8ffef,#c3eda6)}
.live .rface,.live .rface.xl{width:auto}.live .rq{right:-6px;bottom:34%;background:radial-gradient(circle at 35% 30%,#fff,#ffe1a6);border:0;box-shadow:0 6px 12px #7a4d1a55;color:var(--hc);z-index:2;width:74px;height:74px}
.live .aufg{font-size:46px;text-shadow:0 3px 0 #0001}.live .sack{background:radial-gradient(circle at 40% 20%,#f1d9ab,#c89a5b);border:0;box-shadow:inset 0 -14px 24px #7a4a1a66,0 10px 16px #7a4d1a40;border-radius:70px 70px 40px 40px;padding:26px 24px 22px;grid-template-columns:repeat(5,56px)}.live .sack span{width:56px;height:56px;border-color:#8a5a3688;background:#7a4a1a1c}.live .sack span.f{background:none}
.live .dach{filter:drop-shadow(0 4px 0 #0002)}.live .stones{gap:8px;padding-top:120px}.live .stones span{width:clamp(48px,7.4vw,72px);height:clamp(40px,5.6vw,54px);border:0;border-radius:50%;font-size:22px;background:radial-gradient(circle at 40% 25%,#f4f0e8,#b9b2a6);box-shadow:0 6px 0 #8d8579,0 10px 10px #0003;color:#4a4038;align-items:end;padding-bottom:4px}.live .stones .here{transform:none;background:radial-gradient(circle at 40% 25%,#fff4c9,#ffc93d);box-shadow:0 6px 0 #c98a12,0 10px 10px #0003;color:#5a3a00}.live .hupf{position:relative;width:100%}
.live .clock{width:min(330px,60vw,35vh);filter:drop-shadow(0 10px 10px #5a2f0a55)}.live .clock .cf{display:none}.live .clock .cn text{font-size:18px}
.live .clockwrap.himmel{flex:100 1 0;min-height:0;width:100%;justify-content:center;border-radius:20px;overflow:hidden;position:relative;background:linear-gradient(color-mix(in srgb,#4db2f2 calc(var(--hi,1)*100%),#33256b),color-mix(in srgb,#d8f3ff calc(var(--hi,1)*100%),#ff9d5c));transition:background .3s}.live .himmel .sonne{position:absolute;left:var(--sx,50%);top:var(--sy,10%);width:110px;transform:translate(-50%,-50%);filter:drop-shadow(0 0 26px #ffe27a);transition:left .25s,top .25s}.live .himmel .clock{width:min(360px,60vw,40vh)}.live .ctarget{background:#fffaf0;border-radius:18px;padding:5px 18px;z-index:1;box-shadow:0 4px 0 #0002}
@media (min-width:761px) and (min-height:521px){.live .pairs{grid-template-columns:repeat(auto-fill,minmax(112px,1fr));max-width:780px;gap:14px}}.live .card{background:radial-gradient(circle at 40% 30%,color-mix(in srgb,var(--hc) 55%,#fff),var(--hc) 70%);border:0;box-shadow:0 6px 0 #0002;transition:transform .3s}.live .card.up{background:linear-gradient(#fff,#fff3da);transform:rotateY(360deg)}.live .card .cf{display:block;width:62%;margin:auto;font-size:0;aspect-ratio:1.3;background:url(${HL.O("locke")}) 50%/contain no-repeat;filter:drop-shadow(0 3px 2px #0004)}.live .card.up .cf{display:none}.live .card svg{width:70%;height:auto}
.live .sudo{background:#b88448;box-shadow:0 8px 14px #7a4d1a55;grid-template-columns:repeat(4,clamp(56px,9vh,84px));padding:8px}.live .sc{width:auto;height:clamp(56px,9vh,84px);background:#fffaf0;display:grid;place-items:center}.live .sc.fix{background:#efdcb8}.live .sc svg{height:84%;width:auto}
.live .am{background:linear-gradient(90deg,#4a4460,#2c2740);box-shadow:0 10px 16px #0004;padding:14px}.live .am i{width:78px;height:78px;box-shadow:inset 0 -8px 14px #0008}.live .am .r.on{background:radial-gradient(circle at 38% 30%,#ffb1a6,#e53935 55%);box-shadow:0 0 34px #ff5a4a}.live .am .g.on{background:radial-gradient(circle at 38% 30%,#d3ffc4,#3fae45 55%);box-shadow:0 0 34px #58e05f}
.live .silbe>.hl-obj{width:150px;height:150px}.live .silbe>svg{width:150px}.live .lrside .hl-nut{width:90px}.live .eggfield .hl-obj{width:64px;height:64px}
.live .verse{background:#fff0cf;flex:none;padding:4px 14px}.live .htag>div{padding:5px 14px}.live .htag p{font-size:15px}
.live .hfinale{display:flex;flex-direction:column;align-items:center;justify-content:center;flex:1;gap:6px}.live .hfinale h2{margin:6px 0 0;color:var(--hc);font-size:clamp(24px,4vw,40px)}.live .hfinale p{margin:0}.live .hfinale .fc{height:min(150px,20vh)}
/* --- the cover opens --- */
.hl-open{position:absolute!important;inset:0;z-index:20!important;display:grid;place-items:center;background:#1d0f3344;perspective:1500px;transition:opacity .4s}.hl-open.weg{opacity:0}.hl-buch{position:relative;height:min(74vh,620px);aspect-ratio:.77;transform-style:preserve-3d;animation:hlBuch .5s cubic-bezier(.2,1.4,.4,1)}@keyframes hlBuch{from{transform:scale(.4) rotate(-9deg)}}.hl-buch img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:6px 14px 14px 6px;transform-origin:0 50%;box-shadow:0 20px 40px #0006}.hl-seite{position:absolute;inset:4px 0 4px 4px;border-radius:4px 12px 12px 4px;background:radial-gradient(circle at 50% 55%,#fff6c8,#fdf3dc 45%,#ecd9b4);box-shadow:0 20px 40px #0006}
@media (max-width:760px){#play.live.on{padding-left:8px;padding-right:8px;gap:4px}.hl-mid{--px:10px}#play.live .hpass .hp-n{font-size:13px}#play.live .hpass .hl-nut{width:28px}#play.live .titlebar h1{font-size:16px}#play.live .hp-t small{font-size:11px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.live .chz.pics .chb{width:calc(33.3% - 9px);min-width:0;padding:6px}.live .chz.pics .chb .hl-obj{width:100%;max-width:96px;height:auto;aspect-ratio:1}#play.live .chtop{font-size:17px}#play.live .hp-t h2{font-size:19px}#play.live .hp-say{font-size:14px}#play.live .hp-bunt{width:40px;height:40px}
#play.live .hpb.paint{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto auto}.live .cwrap{grid-row:auto}.live .hpb.paint .controls{grid-template-columns:repeat(5,auto)!important}.live .hpb.paint .controls .big{grid-column:auto!important}.live .controls .klein{width:40px;height:40px}#play.live .hfin{flex-wrap:wrap;background:#fffaf0;border-radius:20px;padding:8px}.live .cpal{grid-template-columns:repeat(6,1fr);gap:4px 6px}.live .cpot{width:46px;height:46px}.live .hpb.paint .controls{max-width:none}.live .hpb.paint .controls button{padding:6px 10px}.live .hpb.paint .controls .big{font-size:17px;padding:8px 16px}
.live .chk{min-width:104px;min-height:110px;padding:8px}.live .chk .nn{width:28px;height:28px}.live .chk .nrow{flex-wrap:wrap;justify-content:center;max-width:98px}.live .chb .hl-obj{width:84px;height:84px}.live .fnut{width:64px;height:64px}.live .nten span{width:26px;height:26px}.live .sack{grid-template-columns:repeat(5,42px);padding:20px 14px}.live .sack span{width:42px;height:42px}.live .stones{gap:10px 6px}.live .stones span{font-size:17px}.live .fcount{width:50px;height:50px;font-size:24px}.live .himmel .sonne{width:76px}#play.live .hfin button{padding:8px 14px}#play.live .linab span{font-size:13px}}
@media (max-height:520px) and (min-aspect-ratio:5/4){#play.live.on{padding-top:4px;padding-bottom:6px;gap:2px}#play.live .titlebar{min-height:0;margin:0}#play.live .titlebar h1{font-size:17px}#play.live .titlebar button{width:42px;height:42px;min-height:0}#play.live .hpass{padding-top:2px;padding-bottom:2px}#play.live .hpass .hl-nut{width:28px}
.hl-mid{padding-top:0;--px:12px}.hl-mid:before,.hl-mid:after,.hl-turn{top:0}#play.live .hpage{flex-direction:row;gap:12px;padding:8px 12px 8px 14px}#play.live .hph,#play.live .nobun .hph{flex:0 0 23%;min-height:0;padding:0;flex-direction:column;align-items:flex-start;gap:4px;position:relative}#play.live .hp-t{flex:none;width:100%;padding-right:34px}#play.live .hp-t small{font-size:11px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#play.live .hp-t h2{font-size:18px}#play.live .hp-say{font-size:12.5px;line-height:1.28;-webkit-line-clamp:4;margin-right:-34px}#play.live .nobun .hp-say{-webkit-line-clamp:9}
#play.live .hp-bunt{position:absolute;right:-4px;top:0;width:38px;height:38px}.hl-sitz{top:auto;bottom:48px;left:14px}#play.live .hpb{margin-top:0;height:auto;align-self:stretch;gap:8px}.live .hpb.buehne{padding:8px}
#play.live .hnav{position:absolute;left:max(18px,env(safe-area-inset-left));bottom:12px;width:21%;z-index:7;justify-content:space-between}#play.live .hn-dots{display:none}#play.live .hn-arrow{width:42px;height:42px;font-size:16px}#play.live .hfin{left:26%;right:10px;bottom:10px;flex-wrap:nowrap;background:none;padding:0;justify-content:center}#play.live .hfin button{padding:8px 18px}
.live .stones{gap:4px 6px;padding-top:92px}.live .hupf .big{padding:7px 22px;font-size:18px}#play.live .hpb.paint{grid-template-columns:minmax(0,1fr) auto;grid-template-rows:minmax(0,1fr) auto;gap:4px 12px;padding:0 2px 6px}.live .chtop,.live .hstory{text-wrap:balance}#play.live .clockwrap svg{height:min(56vh,230px);width:auto}.live .cwrap{grid-row:1/-1}.live .cpal{grid-template-columns:repeat(4,1fr);gap:4px}.live .cpot{width:42px;height:42px}#play.live .hpb.paint .controls{grid-template-columns:repeat(4,auto)!important;gap:6px}.live .hpb.paint .controls .big{grid-column:1/-1!important;font-size:17px;padding:8px 16px}.live .controls .klein{width:38px;height:38px}}
@media (max-width:380px){.live .stones{gap:8px 2px;max-width:100%}.live .stones span{width:48px}}
@media (prefers-reduced-motion:reduce){.live *{animation:none!important}}
` }));
if (HL) { const f = document.createElement("div"); f.style.cssText = "position:absolute;width:0;height:0;overflow:hidden"; f.innerHTML = `<svg width="0" height="0"><filter id="hl-clay" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="b"/><feSpecularLighting in="b" surfaceScale="5" specularConstant=".95" specularExponent="22" lighting-color="#fff" result="l"><fePointLight x="-20" y="-60" z="110"/></feSpecularLighting><feComposite in="l" in2="SourceAlpha" operator="in" result="l2"/><feDiffuseLighting in="b" surfaceScale="4" diffuseConstant="1.05" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting><feComposite in="d" in2="SourceAlpha" operator="in" result="d2"/><feBlend in="SourceGraphic" in2="d2" mode="multiply" result="m"/><feComposite in="m" in2="l2" operator="arithmetic" k1="0" k2="1" k3=".75" k4="0"/></filter></svg>`; document.body.append(f); }

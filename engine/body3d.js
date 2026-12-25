/* A living body: net + bones + fur + eyes + mouth, drawn live. Shapes come from scripts/buntelo3d.py, tuti3d.py …
   BODY3D.load(url) -> body; body.b[name] = bone (resting = no turn), body.look/lids/mouth steer the face. */
(() => {
const T = THREE, V3 = T.Vector3, lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
/* a block of tiny hairs: r = how long the hair is here, g = its own tone */
function hairBlock() {
  const N = 64, C = 16, q = N / C, d = new Uint8Array(N * N * N * 2), R = new Float32Array(C * C * C * 5); let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < R.length; i++) R[i] = rnd();
  for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o += 2) {
    let best = 9, tone = 0, len = 0; const cx = x / q | 0, cy = y / q | 0, cz = z / q | 0;
    for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const a = (((cz + k + C) % C) * C * C + ((cy + j + C) % C) * C + (cx + i + C) % C) * 5, dx = cx + i + R[a] - x / q, dy = cy + j + R[a + 1] - y / q, dz = cz + k + R[a + 2] - z / q, e = dx * dx + dy * dy + dz * dz;
      if (e < best) best = e, tone = R[a + 3], len = R[a + 4];
    }
    d[o] = 255 * Math.max(0, Math.min(1, (1 - Math.sqrt(best) * 1.15) * (.72 + .5 * len))); d[o + 1] = 255 * tone;
  }
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const HAIR = { value: null }, fresh = () => ({ hair: HAIR, art: { value: null }, fell: { value: null }, rows: { value: [] }, artBox: { value: null }, layers: { value: 18 }, push: { value: new V3() }, len: { value: .024 }, time: { value: 0 } });
/* soft coat for everything; with fur > 0 the same net is drawn in many thin layers, each a bit further out */
function coat(U, fur, gloss, rigid) {
  const m = gloss ? new T.MeshPhongMaterial({ vertexColors: true, shininess: gloss, specular: gloss > 60 ? 0x777777 : 0x2a2a2a }) : new T.MeshLambertMaterial({ vertexColors: true }); if (fur) { m.alphaToCoverage = true; }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uArt: U.art, uFell: U.fell, uRow: U.rows, uBox: U.artBox, uN: rigid ? { value: fur } : U.layers, uHair: U.hair, uPush: U.push, uLen: U.len });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float ao, hair; attribute vec4 pl; varying vec4 vPl; varying float vAo, vH, vL; varying vec3 vRest, vN0; uniform vec3 uPush; uniform float uLen, uN;`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>
      vAo = ao; vRest = position; vN0 = normal; vPl = pl; vH = 0.; vL = hair;
      ${fur ? `vH = (float(gl_InstanceID) + 1.) / uN; vec3 fn = normalize(objectNormal), cb = vec3(position.x * .5, -1., -.25); cb -= normal * dot(cb, normal);
      ${rigid ? '' : 'cb = (bindMatrixInverse * skinMatrix * bindMatrix * vec4(cb, 0.)).xyz;'} vec3 pu = uPush - fn * min(dot(uPush, fn), 0.);
      transformed += (fn * vH * (1. - .3 * vH) + (cb * 1.05 + pu) * vH * vH) * uLen * hair;` : ''}${rigid ? '' : ' if (transformed.y < .035) { float dn = .035 - transformed.y; transformed.y = .035 - .032 * (1. - exp(-dn / .032)); }'}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vAo, vH, vL; varying vec3 vRest, vN0; varying vec4 vPl; uniform highp sampler3D uHair; uniform sampler2D uArt, uFell; uniform vec2 uRow[4]; uniform vec3 uBox;
      vec3 plate(int i) { vec2 q = vec2(i == 3 ? vRest.z * 1000. + 476. : vRest.x * 1000. + 512., 1440. - vRest.y * 1000.); return texture(uArt, vec2((q.x - uBox.x) / uBox.y, 1. - (q.y - uRow[i].x + uRow[i].y) / uBox.z)).rgb; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float pw = vPl.x + vPl.y + vPl.z + vPl.w; vec3 a = abs(vN0); float side = smoothstep(.35, .65, a.x / (a.x + a.z + .001)); float fell = mix(texture(uFell, vRest.xy * 5.2).r, texture(uFell, vRest.zy * 5.2).r, side) * 1.99; ${gloss ? 'fell = 1.;' : 'fell = mix(1., fell, max(step(.02, vL), vL));'}
      vec3 c = diffuseColor.rgb * fell * mix(vec3(.80, .64, .56), vec3(1.), vAo) * (1. - min(1., pw)); if (vPl.x > .003) c += plate(0) * vPl.x; if (vPl.y > .003) c += plate(1) * vPl.y; if (vPl.z > .003) c += plate(2) * vPl.z; if (vPl.w > .003) c += plate(3) * vPl.w; diffuseColor.rgb = c; }
      ${fur ? `if (vL < .03) discard; float far = smoothstep(.0012, .0050, length(fwidth(vRest))); vec2 hr = texture(uHair, vRest * 6.6).rg; float clump = texture(uHair, vRest * 1.7 + .3).r; float cut = vH * (.60 + .11 * clump);
      diffuseColor.a = smoothstep(cut - .10, cut + .10, hr.r); if (diffuseColor.a < .12) discard;
      diffuseColor.rgb *= mix(mix(.90, 1.03, vH) * (.97 + .06 * hr.g), 1., far * .8);` : ''}`)
      .replace('#include <opaque_fragment>', `float own = min(1., vPl.x + vPl.y + vPl.z + vPl.w), li = dot(outgoingLight, vec3(.4, .4, .2)) / max(dot(diffuseColor.rgb, vec3(.4, .4, .2)), .004), rim = pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.);
      // the drawing already carries its own light: the sun only adds form and real shadows
      outgoingLight = diffuseColor.rgb * mix(mix(vec3(.64, .44, .38), vec3(.80, .66, .60), own), vec3(1.), smoothstep(.36, mix(1.02, .80, own), li)) * (1. + .08 * smoothstep(.9, 1.25, li)) + diffuseColor.rgb * rim * .22 * (.4 + .6 * normal.y)${gloss > 60 ? ' + reflectedLight.directSpecular * .8' : gloss ? ' + reflectedLight.directSpecular * .35' : ''}; 
      #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'coat' + fur + '/' + gloss + rigid; return m;
}
/* ---- eye: a real ball; the light spot stays where the sun is */
const c3 = a => new V3(...a), eyeMat = L => new T.ShaderMaterial({ uniforms: { iA: { value: c3(L.iris[0]) }, iB: { value: c3(L.iris[1]) }, iR: { value: c3(L.ring) }, uBig: { value: 1 }, uSpot: { value: new T.Vector2(.2, .3) } }, vertexShader: 'varying vec3 p, q; void main() { p = normalize(position); q = normalize(mat3(modelViewMatrix) * position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 p, q; uniform vec3 iA, iB, iR; uniform float uBig; float s(float a, float b, float x) { return smoothstep(a, b, x); }
  void main() { float r = acos(clamp(p.z, -1., 1.)), a = atan(p.y, p.x); vec3 w = mix(vec3(.86, .78, .74), vec3(.995, .965, .94), s(.05, .7, q.z)) * mix(.86, 1., s(.80, .30, q.y));
    float R = .77, k = r / R, f = .5 + .5 * sin(a * 41. + sin(a * 13.) * 3.); vec3 i = mix(iA, iB, s(.7, -.95, p.y / sin(R))); i *= .88 + .16 * f; i = mix(i, iR, s(.80, 1., k)); i = mix(vec3(.050, .018, .014), i, s(.60 * uBig, .69 * uBig, k));
    vec3 c = mix(i, w, s(.965, 1.02, k)); vec2 h = q.xy - vec2(H.x, H.y); c = mix(c, vec3(1.), s(.150, .125, length(h))); gl_FragColor = vec4(pow(c, vec3(2.2)), 1.);
    #include <colorspace_fragment>
  }`.replace('vec2(H.x, H.y)', 'uSpot').replace('uniform float uBig;', 'uniform float uBig; uniform vec2 uSpot;') });
/* ---- mouth: an opening with depth. shape = [half width, open, corners up, round, teeth, tongue] */
const mouthMat = L => new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -40, uniforms: { m: { value: new T.Vector4(.05, 0, .016, 0) }, t: { value: new T.Vector4(1, 0, 0, 0) }, C: { value: new T.Vector2(...L.mouth) }, ink: { value: c3(L.line) }, cat: { value: L.cat || 0 }, cam: { value: new V3() } },
  vertexShader: 'varying vec3 p; varying vec3 v; uniform vec3 cam; void main() { p = position; v = cam - position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 p, v; uniform vec4 m, t; uniform vec2 C; uniform vec3 ink; uniform float cat;
  float up(float x) { float u = x / m.x, e = max(0., 1. - u * u); return m.z * (u * u - .30) + m.w * m.y * .42 * sqrt(e) - mix(.0045 * exp(-x * x / .00012), .0135 * sin(3.14159 * min(1., abs(u))), cat) * (1. - m.w); }
  float lo(float x) { float u = x / m.x, e = max(0., 1. - u * u); return m.z * (u * u - .30) - cat * .0135 * sin(3.14159 * min(1., abs(u))) * (1. - m.w) * (1. - smoothstep(0., .02, m.y)) - m.y * mix(pow(e, .85), sqrt(e) * .62, m.w); }
  float box(vec2 q, vec2 h, float r) { q = abs(q) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  void main() { vec2 q = p.xy - C, d = v.xy / max(v.z, .3); float x = clamp(q.x, -m.x, m.x), a = up(x), b = lo(x), px = fwidth(p.x) + 1e-5;
    float over = length(vec2(q.x - x, 0.)); float e = max(max(q.y - a, b - q.y), 0.); float dist = length(vec2(over * 1.2, e)); float in_ = min(a - q.y, q.y - b); if (abs(q.x) > m.x) in_ = -dist;
    vec3 c = vec3(.27, .035, .045) * mix(.55, 1.25, clamp((a - q.y) / max(m.y, .01), 0., 1.));
    vec2 g = q - d * .020; float ty = m.z * -.30 + m.w * m.y * .42 - m.y * mix(1., .62, m.w); vec2 tc = vec2(0., ty + .012 + t.y * m.y * .55); float tg = length((g - tc) / vec2(max(m.x * .66, .012), max(m.y * .42, .004))) - 1.; vec3 tcol = mix(vec3(.93, .40, .40), vec3(.78, .24, .27), smoothstep(.002, .0, abs(g.x) - .0008) * .6 + .3 * smoothstep(-.6, 0., tg)); c = mix(c, tcol, smoothstep(.06, -.06, tg));
    vec2 z = q - d * .006; float th = .029 * t.x, tw = .0152; float t0 = up(0.) - th * .5 + .003; if (t.x > .05) { float te = min(box(z - vec2(-tw, t0), vec2(tw - .0008, th * .5 + .004), .006), box(z - vec2(tw, t0), vec2(tw - .0008, th * .5 + .004), .006)); c = mix(c, vec3(1., .985, .95) * mix(.86, 1., smoothstep(0., -.006, te)), smoothstep(px, -px, te)); }
    c *= mix(.62, 1., smoothstep(0., .010, a - q.y)); float line = .0018 + .0012 * smoothstep(m.x, 0., abs(q.x)); float A = smoothstep(line + px, line - px, dist); float ph = smoothstep(.0014 + px, .0014 - px, abs(q.x)) * step(q.y, .032) * step(a - .001, q.y) * .8; c = mix(ink, c, smoothstep(-px, px, in_ - .0005) * (1. - step(A, ph))); A = max(A, ph); if (A < .01) discard;
    gl_FragColor = vec4(pow(c, vec3(2.2)), A);
    #include <colorspace_fragment>
  }` });

async function load(base, opt = {}) {
  const [J, B] = await Promise.all([fetch(base + '.json').then(r => r.json()), fetch(base + '.bin').then(r => r.arrayBuffer())]), U = fresh(); HAIR.value ||= hairBlock(); const tex = (u, srgb, rep) => new T.TextureLoader().loadAsync(u).then(t => { if (srgb) t.colorSpace = T.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; }); [U.art.value, U.fell.value] = await Promise.all([tex(base + '-haut.webp', 1), tex(base + '-fell.webp', 0, 1)]); U.rows.value = J.skin.rows.map(r => new T.Vector2(...r)); U.artBox.value = new V3(J.skin.x[0], J.skin.x[1] - J.skin.x[0], J.skin.h);
  const L = Object.assign({ iris: [[.26, .10, .03], [.72, .39, .07]], ring: [.13, .045, .02], lid: [[.985, .665, .09], [.985, .665, .09]], mouth: [.012, .788], teeth: 1, lips: [1, 1], len: .024, line: [.45, .17, .09], tall: .98, open: 0, pupil: 1 }, J.look); U.len.value = L.len;
  const root = new T.Group(), bones = [], b = {}, at = {}; J.bones.forEach(([n, p, c], i) => { const o = new T.Bone(); o.name = n; at[n] = new V3(...c); o.position.copy(at[n]); if (p >= 0) { o.position.sub(at[J.bones[p][0]]); bones[p].add(o); } else root.add(o); bones.push(o); b[n] = o; o.home = o.position.clone(); });
  root.updateMatrixWorld(true); const skel = new T.Skeleton(bones), M = {}, I = new T.Matrix4(), lut = new Float32Array(256).map((_, i) => lin(i / 255));
  const geo = (e, inst) => { const g = inst ? new T.InstancedBufferGeometry() : new T.BufferGeometry(); if (inst) g.instanceCount = inst; const c8 = new Uint8Array(B, e.col, e.n * 3), c = new Float32Array(e.n * 3); for (let i = 0; i < c.length; i++) c[i] = lut[c8[i]];
    const A = (n, a, k, z) => g.setAttribute(n, new T.BufferAttribute(a, k, z)); A('position', new Float32Array(B, e.pos, e.n * 3), 3); A('normal', new Int8Array(B, e.nor, e.n * 3), 3, true); A('color', c, 3); A('hair', new Uint8Array(B, e.hair, e.n), 1, true); A('pl', new Uint8Array(B, e.pl, e.n * 4), 4, true); A('ao', new Uint8Array(B, e.ao, e.n), 1, true); A('skinIndex', new Uint8Array(B, e.skin, e.n * 4), 4); A('skinWeight', new Uint8Array(B, e.wei, e.n * 4), 4, true); g.setIndex(new T.BufferAttribute(new Uint16Array(B, e.idx, e.t), 1)); return g; };
  const put = (n, mat, inst) => { const m = new T.SkinnedMesh(geo(J.parts[n], inst), mat); m.bind(skel, I); m.frustumCulled = false; m.castShadow = !inst; m.receiveShadow = true; root.add(m); return m; };
  const soft = coat(U, 0, 0), silk = coat(U, 0, 26), wet = coat(U, 0, 90), cloth = coat(U, 0, 14), shells = opt.shells || 18, fur = coat(U, shells, 0), MAT = { fur: soft, soft, silk, wet, cloth }; const furs = []; U.layers.value = shells;
  for (const n in J.parts) { if (n === 'mund') continue; const k = J.parts[n].m; M[n] = put(n, k ? MAT[k] : n === 'nase' ? wet : n === 'locke' ? silk : /tasche|gurt/.test(n) ? cloth : /paspel|schnalle|sonne/.test(n) ? silk : soft); if (k ? k === 'fur' : /koerper|ohr|arm/.test(n)) furs.push(put(n, fur, shells)); if (/schnurr/.test(n)) M[n].castShadow = false; }
  // mouth sits on the head
  const mg = geo(J.parts.mund); const mouth = new T.Mesh(mg, mouthMat(L)); mouth.position.copy(at.head).negate(); mouth.renderOrder = 3; mouth.frustumCulled = false; b.head.add(mouth);
  // eyes, lids, lashes
  const lidMat = coat(U, 0, 0, 1), lidFur = coat(U, 9, 0, 1), dome = (r, inst, col) => { const s = new T.SphereGeometry(r, 40, 12, 0, 7, 0, Math.PI / 2), g = inst ? new T.InstancedBufferGeometry() : new T.BufferGeometry(), n = s.attributes.position.count; if (inst) g.instanceCount = inst; g.setIndex(s.index); for (const k of ['position', 'normal']) g.setAttribute(k, s.attributes[k]); const c = new Float32Array(n * 3), h = new Float32Array(n), a = new Float32Array(n).fill(.94); for (let i = 0; i < n; i++) { c.set(col.map(lin), i * 3); h[i] = Math.min(1, s.attributes.position.getY(i) / r * 1.6) * .42; } g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('hair', new T.BufferAttribute(h, 1)); g.setAttribute('ao', new T.BufferAttribute(a, 1)); g.setAttribute('pl', new T.BufferAttribute(new Float32Array(n * 4), 4)); return g; }, ink = new T.MeshLambertMaterial({ color: new T.Color(.05, .02, .012) }), eyes = J.eyes.map((e, i) => {
    const g = new T.Group(), k = i ? 1 : -1, r = J.eyeR; g.position.set(...e).sub(at.head); g.scale.set(1, L.tall, 1); b.head.add(g); const ball = new T.Mesh(new T.SphereGeometry(r, 40, 28), eyeMat(L)); g.add(ball);
    const lid = up => { const o = new T.Group(), d = new T.Mesh(dome(r * 1.04, 0, L.lid[i]), lidMat), f = new T.Mesh(dome(r * 1.04, 9, L.lid[i]), lidFur); for (const q of [d, f]) { if (!up) q.rotation.z = Math.PI; o.add(q); q.receiveShadow = true; }
      if (up) { const P = []; for (let j = 0; j <= 24; j++) { const a = Math.PI * (.03 + .94 * j / 24); P.push(new V3(Math.cos(a) * r * 1.055, 0, Math.sin(a) * r * 1.055)); } const c = new T.CatmullRomCurve3(P); o.add(new T.Mesh(new T.TubeGeometry(c, 40, .0044, 8), ink));
        for (let j = 0; j < 5; j++) { const a = k > 0 ? .34 + j * .19 : Math.PI - .34 - j * .19, s = new V3(Math.cos(a) * r * 1.05, 0, Math.sin(a) * r * 1.05), t = s.clone().multiplyScalar(1.13).add(new V3(k * .002, .007, 0)), mid = s.clone().lerp(t, .55).add(new V3(0, -.004, 0)); const hair = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([s, mid, t]), 8, .0017, 5), ink); o.add(hair); } }
      g.add(o); return o; };
    return { g, ball, up: lid(true), low: lid(false), k };
  });
  const v = new V3(), body = { fig: J.fig || {}, look: L, root, b, at, M, furs, fluff(n) { U.layers.value = n; furs.forEach(f => f.geometry.instanceCount = n); }, eyes, mouth, U, mouthAt: new V3(L.mouth[0], L.mouth[1] - .016, J.eyes[0][2] + .13), brows: [M.braueL, M.braueR],
    /* x, y = where the eyes look (radians); shut = [left, right] 0 open … 1 shut; joy 0…1 = laughing eyes; wide = surprised */
    face(x, y, shut, joy, wide, tilt = 0) { eyes.forEach((e, i) => { const s = shut[i], a = -1.16 - L.open - .12 * wide + y * .25; const line = .30 - .72 * joy; e.ball.rotation.set(-y - .02, x + e.k * -.26, 0); e.ball.material.uniforms.uSpot.value.set(.24 - e.k * .20 + x * .55, .24 + y * .55); e.up.rotation.set(a + (line - a) * s, 0, -e.k * (tilt + .12)); const c = .92 + .1 * wide; e.low.rotation.set(c + (line - c) * Math.min(1, s * 1.02) * (.25 + .75 * Math.max(joy, s * s)), 0, 0); e.ball.material.uniforms.uBig.value = L.pupil * (1 + .1 * wide); }); },
    lips(a) { const u = mouth.material.uniforms; u.m.value.set(a[0] * L.lips[0], a[1] * L.lips[1], a[2], a[3]); u.t.value.set(a[4] * L.teeth, a[5], 0, 0); },
    before(cam) { mouth.worldToLocal(v.copy(cam.position)); mouth.material.uniforms.cam.value.copy(v); } };
  return body;
}
/* a stage: sun, sky, grass light, soft real shadow on the ground */
/* the canvas is opened by hand: three would make it see-through, and the garden would shine through the fur */
function stage(canvas, opt = {}) {
  const r = new T.WebGLRenderer({ canvas, context: canvas.getContext('webgl2', { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance' }) }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; const s = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 60);
  const sun = new T.DirectionalLight(0xfff0d8, 1.8); sun.position.set(-2.2, 4.2, 3.4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -1.2, right: 1.2, top: 1.5, bottom: -1.0, near: 1, far: 11 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .03; sun.shadow.radius = 5; s.add(sun, sun.target);
  s.add(new T.HemisphereLight(0xdcecff, 0xe0b878, 2.0)); const floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: .34, color: 0x1c3a08 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor); 
  /* the picture behind him is part of the scene: the canvas has no see-through spots any more */
  const back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, b: { value: new T.Vector4(0, 0, 1, 1) } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 1., 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform vec4 b; void main() { gl_FragColor = vec4(texture2D(t, (vec2(u.x, 1. - u.y) - b.xy) / b.zw * vec2(1., -1.) + vec2(0., 1.)).rgb, 1.); }' })); back.frustumCulled = false; back.renderOrder = -99; back.visible = false; s.add(back);
  /* x, y, w, h = where the picture lies, as parts of the screen */
  const backdrop = (url) => new T.TextureLoader().loadAsync(url).then(t => { back.material.uniforms.t.value = t; back.visible = true; }), place = (x, y, w, h) => back.material.uniforms.b.value.set(x, y, w, h);
  return { r, s, cam, sun, floor, back, backdrop, place };
}
window.BODY3D = { load, stage };
})();

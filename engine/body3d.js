/* Buntelo's body: net + bones + fur + eyes + mouth, drawn live. Shapes come from scripts/buntelo3d.py.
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
const U = { hair: { value: null }, layers: { value: 18 }, push: { value: new V3() }, len: { value: .036 }, time: { value: 0 } };
/* soft coat for everything; with fur > 0 the same net is drawn in many thin layers, each a bit further out */
function coat(fur, gloss, rigid) {
  const m = gloss ? new T.MeshPhongMaterial({ vertexColors: true, shininess: gloss, specular: gloss > 60 ? 0x777777 : 0x2a2a2a }) : new T.MeshLambertMaterial({ vertexColors: true }); if (fur) { m.alphaToCoverage = true; }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uN: rigid ? { value: fur } : U.layers, uHair: U.hair, uPush: U.push, uLen: U.len });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float ao, hair; varying float vAo, vH, vL; varying vec3 vRest; uniform vec3 uPush; uniform float uLen, uN;`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>
      vAo = ao; vRest = position; vH = 0.; vL = hair;
      ${fur ? `vH = (float(gl_InstanceID) + 1.) / uN; vec3 fn = normalize(objectNormal), cb = vec3(position.x * .5, -1., -.25); cb -= normal * dot(cb, normal);
      ${rigid ? '' : 'cb = (bindMatrixInverse * skinMatrix * bindMatrix * vec4(cb, 0.)).xyz;'} vec3 pu = uPush - fn * min(dot(uPush, fn), 0.);
      transformed += (fn * vH * (1. - .3 * vH) + (cb * 1.05 + pu) * vH * vH) * uLen * hair;` : ''}${rigid ? '' : ' if (transformed.y < .035) { float dn = .035 - transformed.y; transformed.y = .035 - .032 * (1. - exp(-dn / .032)); }'}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vAo, vH, vL; varying vec3 vRest; uniform highp sampler3D uHair;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${fur ? `if (vL < .03) discard; float far = smoothstep(.0012, .0050, length(fwidth(vRest))); vec2 hr = texture(uHair, vRest * 6.6).rg; float clump = texture(uHair, vRest * 1.7 + .3).r; float cut = vH * (.66 + .11 * clump);
      diffuseColor.a = smoothstep(cut - .10, cut + .10, hr.r); if (diffuseColor.a < .12) discard;
      diffuseColor.rgb *= mix(mix(.82, 1.04, vH) * (.94 + .12 * hr.g), 1., far * .82);` : gloss ? '' : 'diffuseColor.rgb *= mix(1., mix(.80, .97, smoothstep(.0012, .0050, length(fwidth(vRest)))), vL);'}
      diffuseColor.rgb *= mix(vec3(.62, .40, .34), vec3(1.), vAo);`)
      .replace('#include <opaque_fragment>', `float rim = pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.);
      outgoingLight += diffuseColor.rgb * rim * ${fur ? '(.35 + .45 * vH)' : '.25'} * vec3(1., .93, .8) * (.4 + .6 * normal.y);
      float li = clamp(dot(outgoingLight, vec3(.5, .4, .1)) / max(dot(diffuseColor.rgb, vec3(.5, .4, .1)), .02), 0., 1.); outgoingLight = outgoingLight * mix(vec3(1.12, .90, .80), vec3(1.), li) + diffuseColor.rgb * vec3(.10, .055, .03);
      #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'coat' + fur + '/' + gloss + rigid; return m;
}
/* ---- eye: a real ball; the light spots stay where the sun is */
const eyeMat = () => new T.ShaderMaterial({ uniforms: { uBig: { value: 1 }, uLid: { value: 1 } }, vertexShader: 'varying vec3 p, q; void main() { p = normalize(position); q = normalize(mat3(modelViewMatrix) * position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 p, q; uniform float uBig, uLid; float s(float a, float b, float x) { return smoothstep(a, b, x); }
  void main() { float r = acos(clamp(p.z, -1., 1.)), a = atan(p.y, p.x); vec3 w = mix(vec3(.80, .74, .74), vec3(1., .985, .965), s(.1, .75, q.z)) * mix(.80, 1., s(.72, .15, q.y));
    float R = .72, k = r / R, f = .5 + .5 * sin(a * 37. + sin(a * 11.) * 3.); vec3 i = mix(vec3(.20, .075, .025), vec3(.60, .29, .075), s(.35, -.9, p.y / R) * s(1., .62, k)); i *= .86 + .2 * f; i = mix(i, vec3(.09, .03, .015), s(.80, .98, k)); i = mix(vec3(.022, .012, .012), i, s(.60 * uBig, .66 * uBig, k));
    vec3 c = mix(i, w, s(.97, 1.03, k)); float h1 = length((q.xy - vec2(.20, .30)) * vec2(1., .92)), h2 = length(q.xy - vec2(-.20, -.24)); c = mix(c, vec3(1.), s(.150, .125, h1)); c = mix(c, vec3(1.), .75 * s(.062, .045, h2)); gl_FragColor = vec4(pow(c, vec3(2.2)), 1.);
    #include <colorspace_fragment>
  }` });
/* ---- mouth: an opening with depth. shape = [half width, open, corners up, round, teeth, tongue] */
const mouthMat = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -40, uniforms: { m: { value: new T.Vector4(.05, 0, .016, 0) }, t: { value: new T.Vector4(1, 0, 0, 0) }, cam: { value: new V3() } },
  vertexShader: 'varying vec3 p; varying vec3 v; uniform vec3 cam; void main() { p = position; v = cam - position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 p, v; uniform vec4 m, t; const vec2 C = vec2(.012, .772);
  float up(float x) { float u = x / m.x, e = max(0., 1. - u * u); return m.z * (u * u - .30) + m.w * m.y * .42 * sqrt(e) - .0045 * exp(-x * x / .00012) * (1. - m.w); }
  float lo(float x) { float u = x / m.x, e = max(0., 1. - u * u); return m.z * (u * u - .30) - m.y * mix(pow(e, .85), sqrt(e) * .62, m.w); }
  float box(vec2 q, vec2 h, float r) { q = abs(q) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  void main() { vec2 q = p.xy - C, d = v.xy / max(v.z, .3); float x = clamp(q.x, -m.x, m.x), a = up(x), b = lo(x), px = fwidth(p.x) + 1e-5;
    float over = length(vec2(q.x - x, 0.)); float e = max(max(q.y - a, b - q.y), 0.); float dist = length(vec2(over * 1.2, e)); float in_ = min(a - q.y, q.y - b); if (abs(q.x) > m.x) in_ = -dist;
    vec3 c = vec3(.27, .035, .045) * mix(.55, 1.25, clamp((a - q.y) / max(m.y, .01), 0., 1.));
    vec2 g = q - d * .020; float ty = m.z * -.30 + m.w * m.y * .42 - m.y * mix(1., .62, m.w); vec2 tc = vec2(0., ty + .012 + t.y * m.y * .55); float tg = length((g - tc) / vec2(max(m.x * .66, .012), max(m.y * .42, .004))) - 1.; vec3 tcol = mix(vec3(.93, .40, .40), vec3(.78, .24, .27), smoothstep(.002, .0, abs(g.x) - .0008) * .6 + .3 * smoothstep(-.6, 0., tg)); c = mix(c, tcol, smoothstep(.06, -.06, tg));
    vec2 z = q - d * .006; float th = .029 * t.x, tw = .0152; float t0 = up(0.) - th * .5 + .003; float te = min(box(z - vec2(-tw, t0), vec2(tw - .0008, th * .5 + .004), .006), box(z - vec2(tw, t0), vec2(tw - .0008, th * .5 + .004), .006)); c = mix(c, vec3(1., .985, .95) * mix(.86, 1., smoothstep(0., -.006, te)), smoothstep(px, -px, te));
    c *= mix(.62, 1., smoothstep(0., .010, a - q.y)); float line = .0030 + .0012 * smoothstep(m.x, 0., abs(q.x)); float A = smoothstep(line + px, line - px, dist); c = mix(vec3(.36, .11, .06), c, smoothstep(-px, px, in_ - .0005)); if (A < .01) discard;
    gl_FragColor = vec4(pow(c, vec3(2.2)), A);
    #include <colorspace_fragment>
  }` });

async function load(base, opt = {}) {
  const [J, B] = await Promise.all([fetch(base + '.json').then(r => r.json()), fetch(base + '.bin').then(r => r.arrayBuffer())]); U.hair.value ||= hairBlock();
  const root = new T.Group(), bones = [], b = {}, at = {}; J.bones.forEach(([n, p, c], i) => { const o = new T.Bone(); o.name = n; at[n] = new V3(...c); o.position.copy(at[n]); if (p >= 0) { o.position.sub(at[J.bones[p][0]]); bones[p].add(o); } else root.add(o); bones.push(o); b[n] = o; o.home = o.position.clone(); });
  root.updateMatrixWorld(true); const skel = new T.Skeleton(bones), M = {}, I = new T.Matrix4(), lut = new Float32Array(256).map((_, i) => lin(i / 255));
  const geo = (e, inst) => { const g = inst ? new T.InstancedBufferGeometry() : new T.BufferGeometry(); if (inst) g.instanceCount = inst; const c8 = new Uint8Array(B, e.col, e.n * 3), c = new Float32Array(e.n * 3); for (let i = 0; i < c.length; i++) c[i] = lut[c8[i]];
    const A = (n, a, k, z) => g.setAttribute(n, new T.BufferAttribute(a, k, z)); A('position', new Float32Array(B, e.pos, e.n * 3), 3); A('normal', new Int8Array(B, e.nor, e.n * 3), 3, true); A('color', c, 3); A('hair', new Uint8Array(B, e.hair, e.n), 1, true); A('ao', new Uint8Array(B, e.ao, e.n), 1, true); A('skinIndex', new Uint8Array(B, e.skin, e.n * 4), 4); A('skinWeight', new Uint8Array(B, e.wei, e.n * 4), 4, true); g.setIndex(new T.BufferAttribute(new Uint16Array(B, e.idx, e.t), 1)); return g; };
  const put = (n, mat, inst) => { const m = new T.SkinnedMesh(geo(J.parts[n], inst), mat); m.bind(skel, I); m.frustumCulled = false; m.castShadow = !inst; m.receiveShadow = true; root.add(m); return m; };
  const soft = coat(0, 0), silk = coat(0, 26), wet = coat(0, 90), cloth = coat(0, 14), shells = opt.shells || 18, fur = coat(shells, 0); const furs = []; U.layers.value = shells;
  for (const n in J.parts) { if (n === 'mund') continue; M[n] = put(n, n === 'nase' ? wet : n === 'locke' ? silk : /tasche|gurt/.test(n) ? cloth : /paspel|schnalle|sonne/.test(n) ? silk : soft); if (/koerper|ohr|arm/.test(n)) furs.push(put(n, fur, shells)); if (/schnurr/.test(n)) M[n].castShadow = false; }
  // mouth sits on the head
  const mg = geo(J.parts.mund); const mouth = new T.Mesh(mg, mouthMat()); mouth.position.copy(at.head).negate(); mouth.renderOrder = 3; mouth.frustumCulled = false; b.head.add(mouth);
  // eyes, lids, lashes
  const lidMat = coat(0, 0, 1), lidFur = coat(9, 0, 1), dome = (r, inst) => { const s = new T.SphereGeometry(r, 40, 12, 0, 7, 0, Math.PI / 2), g = inst ? new T.InstancedBufferGeometry() : new T.BufferGeometry(), n = s.attributes.position.count; if (inst) g.instanceCount = inst; g.setIndex(s.index); for (const k of ['position', 'normal']) g.setAttribute(k, s.attributes[k]); const c = new Float32Array(n * 3), h = new Float32Array(n), a = new Float32Array(n).fill(.94); for (let i = 0; i < n; i++) { c.set([lin(.985), lin(.625), lin(.10)], i * 3); h[i] = Math.min(1, s.attributes.position.getY(i) / r * 1.6) * .42; } g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('hair', new T.BufferAttribute(h, 1)); g.setAttribute('ao', new T.BufferAttribute(a, 1)); return g; }, ink = new T.MeshLambertMaterial({ color: new T.Color(.05, .02, .012) }), eyes = J.eyes.map((e, i) => {
    const g = new T.Group(), k = i ? 1 : -1, r = J.eyeR; g.position.set(...e).sub(at.head); g.scale.set(1, 1.10, 1); b.head.add(g); const ball = new T.Mesh(new T.SphereGeometry(r, 40, 28), eyeMat()); g.add(ball);
    const lid = up => { const o = new T.Group(), d = new T.Mesh(dome(r * 1.04), lidMat), f = new T.Mesh(dome(r * 1.04, 9), lidFur); for (const q of [d, f]) { if (!up) q.rotation.z = Math.PI; o.add(q); q.receiveShadow = true; }
      if (up) { const P = []; for (let j = 0; j <= 24; j++) { const a = Math.PI * (.05 + .90 * j / 24); P.push(new V3(Math.cos(a) * r * 1.055, 0, Math.sin(a) * r * 1.055)); } const c = new T.CatmullRomCurve3(P); o.add(new T.Mesh(new T.TubeGeometry(c, 40, .0052, 8), ink));
        for (let j = 0; j < 3; j++) { const a = k > 0 ? .30 + j * .24 : Math.PI - .30 - j * .24, s = new V3(Math.cos(a) * r * 1.05, 0, Math.sin(a) * r * 1.05), t = s.clone().multiplyScalar(1.20).add(new V3(k * .006, .012 + j * .002, 0)), mid = s.clone().lerp(t, .55).add(new V3(0, -.004, 0)); const hair = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([s, mid, t]), 8, .0030, 6), ink); o.add(hair); } }
      g.add(o); return o; };
    return { g, ball, up: lid(true), low: lid(false), k };
  });
  const v = new V3(), body = { root, b, at, M, furs, fluff(n) { U.layers.value = n; furs.forEach(f => f.geometry.instanceCount = n); }, eyes, mouth, U, mouthAt: new V3(.012, .772, J.eyes[0][2] + .13), brows: [M.braueL, M.braueR],
    /* x, y = where the eyes look (radians); shut = [left, right] 0 open … 1 shut; joy 0…1 = laughing eyes; wide = surprised */
    face(x, y, shut, joy, wide, tilt = 0) { eyes.forEach((e, i) => { const s = shut[i], a = -1.0 - .16 * wide + y * .25; const line = .30 - .72 * joy; e.ball.rotation.set(-y, x, 0); e.up.rotation.set(a + (line - a) * s, 0, -e.k * tilt); const c = .92 + .1 * wide; e.low.rotation.set(c + (line - c) * Math.min(1, s * 1.02) * (.25 + .75 * Math.max(joy, s * s)), 0, 0); e.ball.material.uniforms.uBig.value = 1 + .1 * wide; }); },
    lips(a) { const u = mouth.material.uniforms; u.m.value.set(a[0], a[1], a[2], a[3]); u.t.value.set(a[4], a[5], 0, 0); },
    before(cam) { mouth.worldToLocal(v.copy(cam.position)); mouth.material.uniforms.cam.value.copy(v); } };
  return body;
}
/* a stage: sun, sky, grass light, soft real shadow on the ground */
function stage(canvas, opt = {}) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; const s = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 60);
  const sun = new T.DirectionalLight(0xfff0d8, 1.8); sun.position.set(-2.2, 4.2, 3.4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -1.2, right: 1.2, top: 1.5, bottom: -1.0, near: 1, far: 11 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .03; sun.shadow.radius = 5; s.add(sun, sun.target);
  s.add(new T.HemisphereLight(0xdcecff, 0xe0b878, 2.0)); const floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: .34, color: 0x1c3a08 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor); return { r, s, cam, sun, floor };
}
window.BODY3D = { load, stage, U };
})();

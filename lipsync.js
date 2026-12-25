/* =====================================================================
   Lip sync: which mouth shape belongs to this moment of a voice line?
   Data: audio/visemes.json (made by scripts/lipsync.py, one letter per mouth
   shape + its length in 1/50 s). Every character – today's picture puppets and
   the layered rigs of phase 3 – asks the same question:

     LIP.now()          → { shape, open, wide } for the line that is playing, or null
     LIP.at(id, sec)    → the same for any line and time

   shape: X rest · A closed M/B/P · B teeth, I · C open E · D wide open A ·
          E rounded O · F pursed U/W · G F/V · H L          (= the mouth layer to show)
   open : 0 closed … 1 wide open      wide: -1 pursed … 1 broad   (= for bending a painted mouth)
   null means "no data for this line": the caller then uses the loudness of the voice.
   ===================================================================== */
const LIP = (() => {
  const MOUTH = { X: [.10, 0], A: [0, 0], B: [.26, .25], C: [.55, .15], D: [1, 0], E: [.62, -.6], F: [.34, -1], G: [.16, .1], H: [.48, .05] };
  const LEAD = .04, BLEND = .05;          /* the eye wants to see the mouth a little before the ear hears it */
  const packs = {}, tracks = {};
  const parse = s => { const ends = [], keys = []; let t = 0; for (const m of s.matchAll(/([A-HX])(\d+)/g)) { t += +m[2] / 50; ends.push(t); keys.push(m[1]); } return { ends, keys }; };
  const add = (lang, data) => { packs[lang] = data.lines || {}; };
  function load(lang) {                   /* loaded once, with the first spoken line */
    if (packs[lang]) return; packs[lang] = {};
    fetch("audio/" + (lang === "de" ? "" : lang + "/") + "visemes.json").then(r => r.ok ? r.json() : null).then(d => d && add(lang, d)).catch(() => {});
  }
  function track(id, lang) {
    const k = lang + "/" + id; if (tracks[k]) return tracks[k];
    const s = packs[lang] && packs[lang][id]; return s ? (tracks[k] = parse(s)) : null;
  }
  function index(T, t) { let a = 0, b = T.ends.length - 1; while (a < b) { const m = (a + b) >> 1; if (T.ends[m] > t) b = m; else a = m + 1; } return a; }
  function at(id, sec, lang = "de") {
    const T = track(id, lang); if (!T || !T.keys.length) return null;
    const t = Math.max(0, sec + LEAD), i = index(T, t); if (t >= T.ends[T.ends.length - 1]) return { shape: "X", open: MOUTH.X[0], wide: 0 };
    const c = MOUTH[T.keys[i]], n = MOUTH[T.keys[i + 1]] || c, left = T.ends[i] - t, q = left < BLEND ? .5 * (1 - left / BLEND) : 0;   /* glide into the next shape */
    const p = i ? MOUTH[T.keys[i - 1]] : c, gone = t - (i ? T.ends[i - 1] : 0), r = gone < BLEND && i ? .5 * (1 - gone / BLEND) : 0;
    const mix = k => c[k] + (n[k] - c[k]) * q + (p[k] - c[k]) * r;
    return { shape: T.keys[i], open: mix(0), wide: mix(1) };
  }
  function now() {
    const a = typeof currentAudio !== "undefined" ? currentAudio : null; if (!a || a.paused || a.ended || a.readyState < 2) return null;
    const m = /audio\/(?:([a-z]{2})\/)?([^/]+)\.mp3/.exec(a.src); if (!m) return null;
    const lang = m[1] || "de"; load(lang); return at(decodeURIComponent(m[2]), a.currentTime, lang);
  }
  return { at, now, load, add, MOUTH };
})();
if (typeof module !== "undefined") module.exports = LIP;

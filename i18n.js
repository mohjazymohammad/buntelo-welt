/* =====================================================================
   Buntelo-Welt – languages (de is the source language)
   - LANG: chosen by the child/parents (top bar), else from the device.
   - tx(text): German text -> current language (exact dictionary, then
     patterns for texts with numbers/names). Unknown texts stay German
     and are listed in I18N_MISSING (the test checks it is empty).
   - The DOM observer translates every text node and label the app
     writes, so the game code itself stays German.
   - Voices: audio/<lang>/<id>.mp3 for other languages.
   ===================================================================== */
const LANGS = {
  de: { n: "Deutsch", f: "🇩🇪", voice: "de" },
  en: { n: "English", f: "🇬🇧", voice: "en" }
  /* 20.12.2026 Gründer: nur Deutsch + Englisch. Übersetzungen bleiben in den Daten, sind aber ausgeblendet.
  ar: { n: "العربية", f: "🇸🇦", voice: "ar", rtl: true },
  fr: { n: "Français", f: "🇫🇷", voice: "fr" },
  es: { n: "Español", f: "🇪🇸", voice: "es" } */
};
let LANG = (() => {
  try { const v = localStorage.getItem("bunteloLang"); if (v && LANGS[v]) return v; } catch (e) {}
  const d = (navigator.language || "de").slice(0, 2).toLowerCase();
  return LANGS[d] ? d : "de";
})();
const I18N_MISSING = new Set();
const TRV = new Set();                     /* texts that are already translations */
function trDict() { return (window.I18N && I18N[LANG]) || {}; }
function tx(s) {
  if (LANG === "de" || s == null) return s;
  const k = String(s).trim(); if (!k || TRV.has(k)) return s;
  if (!/[A-Za-zÄÖÜäöüß]{2}/.test(k)) return s;
  const D = trDict();
  let v = D[k];
  if (v == null) {
    for (const [re, f] of ((window.I18N_PAT && I18N_PAT[LANG]) || [])) { const m = k.match(re); if (m) { v = f(...m.slice(1)); break; } }
  }
  if (v == null) { const ps = k.split(/(?<=[.!?…])\s+(?=\S)/); if (ps.length > 1) { const n0 = new Set(I18N_MISSING), out = ps.map(x => tx(x)); const bad = ps.some(x => I18N_MISSING.has(x.trim())); ps.forEach(x => { if (!n0.has(x.trim())) I18N_MISSING.delete(x.trim()); }); if (!bad) v = out.join(" "); } }
  if (v == null) { const m = k.match(/^([^A-Za-zÄÖÜäöüß„"(]+)(.+)$/); if (m) { const r = tx(m[2]); if (!I18N_MISSING.has(m[2].trim())) v = m[1] + r; } }
  if (v == null) { I18N_MISSING.add(k); return s; }
  TRV.add(v.trim());
  return String(s).replace(k, v);
}
function setLang(l) {
  if (!LANGS[l]) return;
  try { localStorage.setItem("bunteloLang", l); } catch (e) {}
  location.reload();
}
(function applyDoc() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANGS[LANG].rtl ? "rtl" : "ltr";
})();

/* translate everything the app writes into the page */
(function observe() {
  if (LANG === "de") return;
  const ATTR = ["aria-label", "title", "placeholder", "alt"];
  const doText = n => { const p = n.parentElement; if (!p || p.closest("script,style,[data-notr]")) return; const v = n.nodeValue, t = tx(v); if (t !== v) n.nodeValue = t; };
  const doEl = e => { for (const a of ATTR) { const v = e.getAttribute && e.getAttribute(a); if (v) { const t = tx(v); if (t !== v) e.setAttribute(a, t); } } };
  const walk = root => {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 || root.closest("script,style,[data-notr]")) return;
    doEl(root); root.querySelectorAll("*").forEach(doEl);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) doText(n);
  };
  const mo = new MutationObserver(list => { for (const m of list) { if (m.type === "characterData") doText(m.target); else if (m.type === "attributes") doEl(m.target); else m.addedNodes.forEach(walk); } });
  const start = () => { walk(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR }); };
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  const t0 = document.title; document.title = tx(t0);
})();

/* the language button in the top bar */
function langButton() {
  const b = document.createElement("button");
  b.className = "icon langbtn"; b.setAttribute("aria-label", "Sprache"); b.setAttribute("data-notr", "");
  b.textContent = LANGS[LANG].f;
  b.onclick = () => {
    const old = document.getElementById("langpick"); if (old) { old.remove(); return; }
    const m = document.createElement("div"); m.id = "langpick"; m.setAttribute("data-notr", "");
    for (const [k, v] of Object.entries(LANGS)) {
      const o = document.createElement("button"); o.className = k === LANG ? "on" : ""; o.innerHTML = `<span>${v.f}</span>${v.n}`;
      o.onclick = () => setLang(k); m.append(o);
    }
    document.body.append(m);
    setTimeout(() => document.addEventListener("pointerdown", function off(e) { if (!e.target.closest("#langpick,.langbtn")) { m.remove(); document.removeEventListener("pointerdown", off); } }), 0);
  };
  return b;
}
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.langbtn{font-size:26px}
#langpick{position:fixed;z-index:2000;top:76px;inset-inline-end:16px;display:flex;flex-direction:column;gap:6px;padding:10px;background:#fff;border-radius:22px;box-shadow:0 16px 40px #3a2a5540}
#langpick button{display:flex;align-items:center;gap:12px;min-width:190px;padding:10px 16px;border:0;border-radius:14px;background:#f6f1ff;font-size:18px;font-weight:800;color:#3a2a55;cursor:pointer;text-align:start}
#langpick button span{font-size:26px}
#langpick button.on{background:#ffd43b}
@font-face{font-family:"Baloo Bhaijaan 2";src:url(fonts/baloo-arabic.woff2) format("woff2");font-weight:500 800;font-display:swap;unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF}
html[lang=ar],html[lang=ar] body,html[lang=ar] button{font-family:"Fredoka","Baloo Bhaijaan 2",system-ui,sans-serif}
html[dir=rtl] .hn-arrow,html[dir=rtl] .hs-arrow{transform:scaleX(-1)}
`}));
document.addEventListener("DOMContentLoaded", () => { const s = document.getElementById("sound"); if (s) s.before(langButton()); });

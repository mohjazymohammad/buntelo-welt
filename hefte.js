/* =====================================================================
   Buntelos Bücherregal – every printed Buntelo book as an interactive Heft.
   The books' own mechanics live on here: Backen-Pass (one nut per page fills
   Buntelo's cheeks), start at Buntelo's curl / finish at a nut, Hoppla pages
   (Buntelo makes mistakes), Linas Zauberstift (extra task), "Was Lina malt,
   wird lebendig" (finished pictures come alive).
   Content data comes from the book scripts: scripts/hefte_export.py -> hefte-data.js
   ===================================================================== */
const IMG = p => (window.HIMG && HIMG[p]) || p;
const LIVE = typeof HL !== "undefined" && HL;   /* the living Hefte (heftlive.js), online only */
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pickR = (r, a) => a[Math.floor(r() * a.length)];
const shufR = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hsh = t => { let h = 5381; for (const ch of t) h = (h * 33 + ch.codePointAt(0)) >>> 0; return h.toString(36); };
/* every spoken text gets a stable id: audio/h_<hash>.mp3 (Buntelo) or audio/hl_<hash>.mp3 (Lina) */
const SAID = new Set();   /* every line that was spoken – used to build the recordings */
const T = text => { const id = "h_" + hsh(text); LINES[id] = text; SAID.add(id); return id; };
const TL = text => { const id = "hl_" + hsh(text); LINES[id] = text; SAID.add(id); return id; };
const ZAHL = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn", "zwanzig"];
const ZAHL_GR = n => ZAHL[n][0].toUpperCase() + ZAHL[n].slice(1);
const LOB = ["Quiek! Super gemacht!", "Mampf! Die Nuss kommt in meine Backe!", "Quiek, quiek – du schaffst das!", "Toll! Meine Backe wird immer dicker!", "Hurra! Das war richtig!", "Quiek! Du bist ein Profi!"];
const HOPPLA = ["Hoppla! Probier es noch mal.", "Hmm, fast! Noch einmal.", "Quiek? Schau noch mal genau hin."];
const SVGNS = "http://www.w3.org/2000/svg";
const svgEl = (tag, a = {}) => { const e = document.createElementNS(SVGNS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
const svgPt = (svg, ev) => { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
const CURL_SVG = (x, y, s = 1, col = "#e58a1f") => `<path d="M${x} ${y}c${-9 * s} ${-2 * s} ${-12 * s} ${-12 * s} ${-5 * s} ${-17 * s}c${7 * s} ${-5 * s} ${16 * s} ${0} ${13 * s} ${8 * s}c${-2 * s} ${5 * s} ${-9 * s} ${5 * s} ${-9 * s} 0" fill="none" stroke="${col}" stroke-width="${4 * s}" stroke-linecap="round"/>`;
const NUT_AT = (x, y, s = 1) => LIVE ? `<image class="pnut" href="${HL.O("nuss")}" x="${x - 22 * s}" y="${y - 22 * s}" width="${44 * s}" height="${44 * s}"/>` : `<g transform="translate(${x - 20 * s} ${y - 20 * s}) scale(${s})"><path d="M20 6c9 2 13 10 13 16 0 7-6 12-13 12S7 29 7 22c0-6 4-14 13-16z" fill="#c98a4b" stroke="#5a3a1c" stroke-width="2.5"/><path d="M8 19c4-3 20-3 24 0-1-6-6-11-12-12C14 8 9 13 8 19z" fill="#8a5a2e" stroke="#5a3a1c" stroke-width="2.5"/></g>`;
const FACE = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-17" cy="-15" rx="8" ry="9" fill="#f6b45c" stroke="#3a2a55" stroke-width="3"/><ellipse cx="17" cy="-15" rx="8" ry="9" fill="#f6b45c" stroke="#3a2a55" stroke-width="3"/><circle r="22" fill="#f9c46b" stroke="#3a2a55" stroke-width="3"/><ellipse cx="-14" cy="8" rx="9" ry="7" fill="#ffd9a0"/><ellipse cx="14" cy="8" rx="9" ry="7" fill="#ffd9a0"/><circle cx="-8" cy="-4" r="3.6" fill="#3a2a55"/><circle cx="8" cy="-4" r="3.6" fill="#3a2a55"/><path d="M-5 6q5 5 10 0" fill="none" stroke="#3a2a55" stroke-width="2.5" stroke-linecap="round"/><path d="M0 -22c-6-6-2-14 5-12 5 2 3 8-1 7" fill="none" stroke="#e58a1f" stroke-width="3.5" stroke-linecap="round"/></g>`;

const LOCKE_AT = (x, y, s = 1) => LIVE ? `<image class="plocke" href="${HL.O("locke")}" x="${x - 20 * s}" y="${y - 20 * s}" width="${40 * s}" height="${32 * s}"/>` : CURL_SVG(x, y, s);
const nutH = () => LIVE ? HL.nutImg() : nutSVG();
const bfH = (k = 1) => Math.max(130, Math.min(320, innerHeight * .335)) * k;   /* height of the big Buntelo inside a task */
const buntelo = f => { const b = LIVE && HL.who(); if (b) f(b); };
const bigFace = (h, l, r) => LIVE ? HL.faceHTML(h, l, r) : FACE(60, 62, 2.2).replace("<g", '<svg viewBox="0 0 120 120"><g') + "</svg>";
/* painted pictures instead of drawings, wherever we have one */
const G5 = n => "img/spiele/g5-obj-" + String(n).padStart(2, "0") + ".webp";
const PAINTED = LIVE ? Object.assign({ auto: G5(9), schere: G5(11), birne: G5(5), banane: G5(4), tasse: G5(17), lok: G5(7), flieger: G5(8), katze: "img/tiere/tuti.webp", igel: "img/tiere/spitzo.webp", schnecke: "img/tiere/tropfi.webp", maus: "img/tiere/mimi.webp", vogel: "img/garten/blau-vogel.webp", ballon: HL.O("luftballon"), blatt: HL.O("laub"), schiff: HL.O("boot"), buntelo: HL.DIR + "b-front.webp" },
  Object.fromEntries(["apfel", "ball", "tulpe", "stern", "sonne", "eis", "boot", "drachen", "fisch", "erdbeere", "geschenk", "herz", "nuss", "schirm", "falter", "locke", "stift", "heft", "lineal", "radierer", "brotdose", "flasche", "buch", "kleber", "haus", "wolke", "rakete", "mond", "pilz", "krone", "biene", "moehre"].map(k => [k, HL.O(k)]))) : {};
/* extra object drawings for the school / maths books (in the style of thing()) */
function obj(id, c) {
  if (PAINTED[id]) return `<img class="hl-obj" src="${PAINTED[id]}" alt="">`;
  const k = "#3a2a55", s = `stroke="${k}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const X = {
    stift: `<g transform="rotate(35 50 50)"><rect x="40" y="14" width="20" height="60" rx="4" fill="#ffcf2e" ${s}/><path d="M40 74l10 18 10-18z" fill="#f5d6a8" ${s}/><path d="M46 85l4 7 4-7z" fill="#3a2a55"/></g>`,
    heft: `<rect x="22" y="14" width="56" height="72" rx="6" fill="#3d9be9" ${s}/><rect x="32" y="28" width="36" height="14" rx="3" fill="#fff" ${s}/><path d="M28 14v72" ${s}/>`,
    lineal: `<g transform="rotate(-25 50 50)"><rect x="8" y="38" width="84" height="24" rx="4" fill="#ffd43b" ${s}/><path d="M20 38v10M32 38v6M44 38v10M56 38v6M68 38v10M80 38v6" ${s} stroke-width="3"/></g>`,
    radierer: `<g transform="rotate(-20 50 50)"><rect x="18" y="34" width="64" height="32" rx="6" fill="#f06ba8" ${s}/><path d="M48 34v32" ${s}/><rect x="48" y="34" width="34" height="32" rx="6" fill="#3d9be9" ${s}/></g>`,
    brotdose: `<rect x="14" y="30" width="72" height="50" rx="10" fill="#4caf50" ${s}/><rect x="14" y="30" width="72" height="16" rx="8" fill="#7bc96f" ${s}/>`,
    flasche: `<rect x="40" y="10" width="20" height="14" rx="3" fill="#e53935" ${s}/><path d="M36 24h28l6 12v48a6 6 0 01-6 6H36a6 6 0 01-6-6V36z" fill="#9fd6ff" ${s}/>`,
    buch: `<path d="M50 24C38 16 22 16 12 18v58c10-2 26-2 38 6z" fill="#fff" ${s}/><path d="M50 24c12-8 28-8 38-6v58c-10-2-26-2-38 6z" fill="#e53935" ${s}/>`,
    schere: `<circle cx="30" cy="72" r="12" fill="#fff" ${s}/><circle cx="70" cy="72" r="12" fill="#fff" ${s}/><path d="M38 64L70 12M62 64L30 12" ${s}/>`,
    kleber: `<rect x="34" y="12" width="32" height="16" rx="4" fill="#8e4fd6" ${s}/><rect x="30" y="28" width="40" height="60" rx="8" fill="#fff" ${s}/><path d="M38 48h24" ${s}/>`,
    haus: `<path d="M16 48L50 16l34 32v38H16z" fill="#ffcf2e" ${s}/><rect x="42" y="60" width="16" height="26" fill="#e53935" ${s}/>`,
    eis: `<path d="M34 46l16 46 16-46z" fill="#f5c27a" ${s}/><circle cx="50" cy="34" r="20" fill="#f06ba8" ${s}/>`,
    boot: `<path d="M12 62h76l-12 22H24z" fill="#e53935" ${s}/><path d="M50 12v50M50 16l26 40H50z" fill="#fff" ${s}/>`,
    auto: `<path d="M10 66V52l14-4 10-16h32l12 16 12 4v14z" fill="#3d9be9" ${s}/><circle cx="30" cy="68" r="10" fill="#555" ${s}/><circle cx="72" cy="68" r="10" fill="#555" ${s}/>`,
    ballon: `<ellipse cx="50" cy="38" rx="26" ry="30" fill="#e53935" ${s}/><path d="M50 68q-6 12 2 26" fill="none" ${s} stroke-width="3"/>`,
    drachen: `<path d="M50 8l28 34-28 44-28-44z" fill="#ff8a1f" ${s}/><path d="M50 86q-10 8 0 12" fill="none" ${s} stroke-width="3"/>`,
    wolke: `<path d="M22 70a16 16 0 010-32 22 22 0 0142-8 16 16 0 0116 40z" fill="#fff" ${s}/>`,
    rakete: `<path d="M50 8c16 14 18 40 12 62H38C32 48 34 22 50 8z" fill="#fff" ${s}/><circle cx="50" cy="38" r="8" fill="#3d9be9" ${s}/><path d="M38 70l-12 14 16-4M62 70l12 14-16-4" fill="#e53935" ${s}/>`,
    fisch: thing("fisch", "#ff8a1f"), mond: thing("mond", "gelb"), pilz: thing("pilz", "rot"), apfel: thing("apfel", "rot"), ball: thing("ball", "rot"), krone: thing("krone", "#ffcf2e"), tulpe: thing("tulpe", "rot"), sonne: thing("sonne", "gelb"), stern: thing("stern", "gelb"), herz: thing("herz", "rot"), nuss: thing("nuss", "#c98a4b"), maus: thing("maus", "#b8b8c8"), tanne: thing("tanne", "#2f8f5b"), banane: thing("banane", "gelb"), erdbeere: thing("erdbeere", "rot"), biene: thing("biene", "gelb"), moehre: thing("moehre", "#ff8a1f"), blume: thing("blume", "#f06ba8"), geschenk: thing("geschenk", "#3d9be9"), muetze: thing("muetze", "blau")
  };
  const v = X[id];
  if (!v) return `<svg viewBox="0 0 100 100"><text x="50" y="62" font-size="40" text-anchor="middle">?</text></svg>`;
  return v.startsWith("<svg") ? v : `<svg viewBox="0 0 100 100">${v}</svg>`;
}
/* an Easter egg with one of the book's patterns; "locke" is Buntelo's own Locken-Ei */
function eggSVG(pat, col = "#ffcf2e", w = 70) {
  const k = "#3a2a55", P = {
    streifen: `<path d="M8 46h84M8 62h84M8 78h84" stroke="${k}" stroke-width="5"/>`,
    punkte: `<g fill="${k}"><circle cx="35" cy="40" r="5"/><circle cx="62" cy="48" r="5"/><circle cx="42" cy="66" r="5"/><circle cx="66" cy="78" r="5"/><circle cx="52" cy="26" r="4"/></g>`,
    zickzack: `<path d="M10 56l10-10 10 10 10-10 10 10 10-10 10 10 10-10 10 10" fill="none" stroke="${k}" stroke-width="5"/>`,
    locke: `<path d="M50 60c-12-3-15-17-6-23 9-6 21 0 17 11-3 6-11 6-12 0" fill="none" stroke="${k}" stroke-width="5" stroke-linecap="round"/>`,
    wellen: `<path d="M10 48q10-10 20 0t20 0 20 0 20 0M10 70q10-10 20 0t20 0 20 0 20 0" fill="none" stroke="${k}" stroke-width="5"/>`,
    karo: `<path d="M30 10v100M50 10v100M70 10v100M10 50h80M10 70h80" stroke="${k}" stroke-width="4"/>`
  };
  const id = "eg" + Math.random().toString(36).slice(2, 7);
  return `<svg viewBox="0 0 100 120" width="${w}"><clipPath id="${id}"><path d="M50 6C24 6 10 50 10 74a40 40 0 0080 0C90 50 76 6 50 6z"/></clipPath><path d="M50 6C24 6 10 50 10 74a40 40 0 0080 0C90 50 76 6 50 6z" fill="${col}"/><g clip-path="url(#${id})" class="eggp">${P[pat] || ""}</g>${LIVE ? `<radialGradient id="${id}s" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".28" stop-color="#fff" stop-opacity=".12"/><stop offset=".62" stop-color="#3a1a55" stop-opacity="0"/><stop offset="1" stop-color="#3a1a55" stop-opacity=".42"/></radialGradient><path d="M50 6C24 6 10 50 10 74a40 40 0 0080 0C90 50 76 6 50 6z" fill="url(#${id}s)"/>` : `<path d="M50 6C24 6 10 50 10 74a40 40 0 0080 0C90 50 76 6 50 6z" fill="none" stroke="${k}" stroke-width="5"/>`}</svg>`;
}
const EGGCOL = { streifen: "#3d9be9", punkte: "#f06ba8", zickzack: "#4caf50", locke: "#ffcf2e", wellen: "#8e4fd6", karo: "#ff8a1f" };
const PATS = ["streifen", "punkte", "zickzack", "locke", "wellen", "karo"];

/* ---------------- the books ---------------- */
const BOOKS = [
  { n: "01", t: "Meine Schwungübungen", age: "ab 4", c: "#2f7fe0", hi: "Quiek! Das ist mein Schwung-Heft. Fahr mit dem Finger meine Wege nach – Start ist immer meine Locke!", build: () => bSchwung(HD.schwung) },
  { n: "02", t: "Zahlen 1 bis 20", age: "ab 4", c: "#f08a1a", hi: "Quiek! Zahlen sind aus meinen Bewegungen gebaut: Rutsche, Backe, Locke. Schreib mit mir!", build: () => bZahlen20() },
  { n: "03", t: "Mein ABC", age: "ab 5", c: "#1fa79b", hi: "Quiek! Jeder Buchstabe hat einen Bewegungs-Vers. Sprich mit, wenn du schreibst!", build: () => bABC() },
  { n: "04", t: "Labyrinthe", age: "ab 4", c: "#7a4ee6", hi: "Quiek! Ich hab mich verlaufen! Bringst du mich nach Hause? Zieh mich durch die Gänge.", build: () => bMazes() },
  { n: "05", t: "Mein Vorschulblock", age: "ab 5", c: "#e2457f", hi: "Quiek! Heute machen wir eine Reise: Schwünge, Zahlen, Buchstaben und Labyrinthe!", build: () => bVorschul() },
  { n: "06", t: "Mal mit Buntelo", age: "ab 4", c: "#d93a8c", hi: "Quiek! Was Lina malt, wird lebendig. Und was du malst, auch! Tipp mit Linas Zauberstift in ein Feld.", build: () => bMal("malbuch") },
  { n: "07", t: "Mal mit Buntelo 2 – Zauberjahr", age: "ab 4", c: "#3aa64a", hi: "Quiek! Ein ganzes Jahr zum Ausmalen: Frühling, Sommer, Herbst und Winter!", build: () => bMal("malbuch2") },
  { n: "08", t: "Mal mit Buntelo 3 – Verkleidet", age: "ab 4", c: "#4a58d8", hi: "Quiek! Ich verkleide mich! Als was wohl heute? Mal mich bunt an!", build: () => bMal("malbuch3") },
  { n: "09", t: "Buntelos Scherenführerschein", age: "ab 4", c: "#e5466b", hi: "Quiek! Die Schere ist mein Mund: auf – zu – Mampf! Fahr mit der Schere auf meiner grauen Straße bis zur Nuss.", build: () => bSchere() },
  { n: "10", t: "Zahlen bis 10", age: "ab 3", c: "#19a6a6", hi: "Quiek! Zählen heißt füttern! Gib mir jede Nuss einzeln – und zähl laut mit. Mampf!", build: () => bZahlen10() },
  { n: "11", t: "Mal mit Buntelo 4 – Osterfest", age: "ab 4", c: "#2fa05a", hi: "Quiek! Ostern! Lina hat ein Zauber-Ei gemalt. Mal mit uns das Osterfest an!", build: () => bMal("malbuch4") },
  { n: "12", t: "Buntelos Oster-Rätselblock", age: "ab 4", c: "#f0a21a", hi: "Quiek … Hoppla! Ich hab alle Ostereier in die Backen gestopft und im Garten ausgespuckt. Jedes Rätsel bringt ein Ei zurück in den Korb!", build: () => bOster() },
  { n: "13", t: "Punkt zu Punkt mit Buntelo", age: "ab 4", c: "#e0661c", hi: "Quiek! Linas Zauberstift malt nur noch Punkte. Verbinde sie – dann wird Linas Bild lebendig! Erst raten, dann verbinden.", build: () => bPunkte() },
  { n: "14", t: "Mein erstes Malbuch", age: "ab 2", c: "#e9468e", hi: "Quiek! Guck mal in meine Backe! Rate, was ich versteckt habe – dann spuck ich es aus: Ptuh!", build: () => bBacke() },
  { n: "15", t: "Für Mama", age: "ab 3", c: "#ea4f8a", hi: "Quiek! Lina und ich machen eine Überraschung für Mama. Malst du mit?", build: () => bMal("mama") },
  { n: "16", t: "Buntelos Mandalas", age: "ab 5", c: "#8a3fd0", hi: "Quiek! In jedem Zauberkreis hab ich genascht. Finde zuerst die Krümel – dann mal den Kreis bunt!", build: () => bMandala() },
  { n: "17", t: "Mal mit Buntelo 5 – Backen-Express", age: "ab 4", c: "#2e86d6", hi: "Tuut tuut! Der Backen-Express fährt los. Mal alle Fahrzeuge bunt!", build: () => bMal("malbuch5") },
  { n: "18", t: "Buntelos Schulstart-Block", age: "ab 5", c: "#2a7ad1", hi: "Quiek! Ich komme in die Schule! Aber ich mache lauter Hamster-Fehler. Du weißt, wie Schule geht – hilfst du mir?", build: () => bSchule() },
  { n: "19", t: "Schwungübungen 2 für Profis", age: "ab 5", c: "#1e8fd8", hi: "Quiek! Jetzt werden zwei Bewegungen zu einem Profi-Schwung. Bereit?", build: () => bSchwung(HD.profi, true) },
  { n: "20", t: "Uhr lernen mit Buntelo", age: "ab 5", c: "#d8392f", hi: "Quiek! Die Nuss sagt die Stunde, die Locke sagt die Minuten. Und mein Tag ist ganz verdreht!", build: () => bUhr() },
  { n: "21", t: "Rechnen bis 10", age: "ab 5", c: "#8d45d6", hi: "Quiek! Plus heißt Mampf – ich stopfe Nüsse in die Backe. Minus heißt Ptui – ich spucke sie aus!", build: () => bRechnen() }
];
const LINA = ["Spring dreimal hoch und ruf: Quiek, quiek!", "Zeig mir mit dem Finger in die Luft, was du gerade gemacht hast!", "Such im Zimmer etwas, das rund ist wie Buntelos Backe!", "Mach Buntelos Backen nach: Puste sie ganz dick auf!", "Klatsch so oft in die Hände, wie du alt bist!", "Mal das Gleiche mit geschlossenen Augen in die Luft!"];
const hState = n => (S.hefte = S.hefte || {}, S.hefte[n] = S.hefte[n] || { d: {} });
const bookPages = {};
const pagesOf = b => bookPages[b.n] || (bookPages[b.n] = b.build());

/* ---------------- the shelf on the home page ---------------- */
const BOOK_CAT = { "09": "schere", "02": "zahl", "10": "zahl", "20": "zahl", "21": "zahl", "01": "abc", "03": "abc", "05": "abc", "18": "abc", "19": "abc", "04": "raetsel", "12": "raetsel" };
function heftRegal() {
  const box = el("div", { class: "regal rise", style: "--d:.32s" });
  box.innerHTML = `<div class="rhead"><img src="img/buntelo.webp" alt=""><div><h2>Buntelos Bücherregal</h2><p>Alle ${BOOKS.length} Buntelo-Bücher – zum Spielen! Jede Seite bringt eine 🌰 für Buntelos Backen.</p></div></div>`;
  const cats = [["alle", "Alle"], ["mal", "🎨 Malen"], ["zahl", "🔢 Zahlen & Uhr"], ["abc", "✏️ Schreiben & ABC"], ["raetsel", "🧩 Rätsel & Schere"]];
  const chips = el("div", { class: "rchips", role: "tablist" });
  const shelf = el("div", { class: "shelf" });
  const setCat = k => { S.regalCat = k; save(); chips.querySelectorAll("button").forEach(c => c.classList.toggle("on", c.dataset.k === k)); shelf.querySelectorAll(".rbook").forEach(r => r.hidden = k !== "alle" && r.dataset.cat !== k); shelf.scrollLeft = 0; };
  cats.forEach(([k, t]) => { const c = el("button", { class: "rchip", "data-k": k, role: "tab" }, t); c.onclick = () => { fx("tap"); setCat(k); }; chips.append(c); });
  box.append(chips);
  BOOKS.forEach((b, i) => {
    const st = hState(b.n), n = Object.keys(st.d).length, all = bookPages[b.n] ? bookPages[b.n].length : 0;
    const btn = el("button", { class: "rbook" + (st.fin ? " fin" : ""), style: `--c:${b.c};--i:${i}`, "aria-label": b.t },
      `<img src="${IMG("img/hefte/cover-" + b.n + ".webp")}" alt="" loading="lazy"><span class="rb-age">${b.age}</span>${LANG !== "de" ? `<span class="rb-t">${tx(b.t)}</span>` : ""}${n ? `<span class="rb-nuts">🌰 ${n}${all ? "/" + all : ""}</span>` : ""}${st.fin ? `<span class="rb-fin">★</span>` : ""}`);
    btn.dataset.cat = BOOK_CAT[b.n] || "mal";
    btn.onclick = () => { fx("tap"); btn.classList.add("auf"); setTimeout(() => openHeft(b), 380); };
    shelf.append(btn);
  });
  box.append(shelf); setCat(S.regalCat || "alle");
  return box;
}

/* ---------------- the player ---------------- */
let H = null;          /* current heft: { b, pages, i } */
function openHeft(b, i) {
  const pages = pagesOf(b), st = hState(b.n);
  if (i == null) { i = pages.findIndex((_, k) => !st.d[k]); if (i < 0) i = 0; }
  H = { b, pages, i };
  show("play"); const P = $("#play"); P.innerHTML = ""; ++run;
  P.className = "screen on heft" + (LIVE ? " live" : ""); P.style.setProperty("--hc", b.c);
  if (LIVE) P.append(HL.stage(HL.figOf(b)[1]));
  const bar = titlebar(`<img class="hcov" src="${b.cov || IMG("img/hefte/cover-" + b.n + ".webp")}" alt="">${b.t}`, () => { stopVoice(); P.className = "screen"; b.back ? b.back() : home(); });
  P.append(bar);
  const pass = el("div", { class: "hpass", title: "Buntelos Backen-Pass" }, `${LIVE ? HL.nutImg() : `<div class="hp-face"><img src="img/kopf.webp" alt=""><i class="ck l"></i><i class="ck r"></i></div>`}<div class="hp-bar"><b></b></div><span class="hp-n"></span>`);
  bar.append(pass);
  const page = el("div", { class: "hpage" });
  const nav = el("div", { class: "hnav" });
  if (LIVE) {                                 /* Buntelo from the cover sits on the edge of the paper */
    const bunt = HL.enter(b), mid = el("div", { class: "hl-mid" }), sitz = el("div", { class: "hl-sitz" }), ton = el("button", { class: "icon hl-ton", "aria-label": "Ton" }, S.sound ? "🔊" : "🔇");
    ton.onclick = () => { $("#sound").click(); ton.textContent = S.sound ? "🔊" : "🔇"; }; bar.append(ton);
    const ecke = el("button", { class: "hl-ecke", "aria-label": "Nächste Seite" }); ecke.onclick = () => { fx("mampf"); go(H.i + 1); };
    sitz.append(bunt.el); mid.append(page, sitz, ecke); P.append(mid, nav);
  } else P.append(page, nav);
  if (BOOKS.includes(b)) S.last = { k: "h", n: b.n }; if (!st.seen) st.seen = 1; save();
  renderPage(true);
  if (LIVE) HL.open(P, b.cov || IMG("img/hefte/cover-" + b.n + ".webp"));
}
const weltBild = () => { const W = ["haus", "bambus", "garten", "herbst", "savanne", "dschungel", "meer"], o = HL.figOf(H.b)[1]; let k = (H.i + 3) % 7; if (W[k] === o) k = (k + 3) % 7; return `url(${HL.DIR}bg/${W[k]}.webp)`; };
function updPass() {
  const st = hState(H.b.n), n = Object.keys(st.d).length, all = H.pages.length, f = n / all;
  if (LIVE) HL.fill(f);
  const P = $("#play .hpass"); if (!P) return;
  P.querySelector(".hp-bar b").style.width = (f * 100) + "%";
  P.querySelector(".hp-n").textContent = `${n}/${all}`;
  P.querySelectorAll(".ck").forEach(c => c.style.setProperty("--f", (0.35 + f * 0.9).toFixed(2)));
  const nav = $("#play .hnav"); nav.innerHTML = "";
  const prev = el("button", { class: "hn-arrow", "aria-label": "Seite zurück" }, "◀"); prev.disabled = H.i === 0; prev.onclick = () => go(H.i - 1);
  const dots = el("div", { class: "hn-dots" });
  H.pages.forEach((p, k) => { const d = el("button", { class: "hn-dot" + (st.d[k] ? " ok" : "") + (k === H.i ? " cur" : ""), "aria-label": "Seite " + (k + 1) }, st.d[k] ? (LIVE ? nutH() : "🌰") : String(k + 1)); d.onclick = () => go(k); dots.append(d); });
  const next = el("button", { class: "hn-arrow nx", "aria-label": "Nächste Seite" }, "▶"); next.disabled = H.i >= H.pages.length - 1; next.onclick = () => go(H.i + 1);
  nav.append(prev, dots, next);
  setTimeout(() => { const c = dots.querySelector(".cur"); if (c) dots.scrollTo({ left: c.offsetLeft - dots.clientWidth / 2, behavior: "smooth" }); }, 30);
}
function go(k) { if (k < 0 || k >= H.pages.length) return; const dir = k > H.i ? 1 : -1; H.i = k; renderPage(false, dir); }
function renderPage(first, dir = 1) {
  const my = ++run; stopVoice();
  const box = $("#play .hpage"), p = H.pages[H.i], st = hState(H.b.n);
  if (LIVE) { $("#play").classList.remove("gelost"); $("#play").querySelectorAll(".hfin").forEach(x => x.remove()); }
  if (LIVE && !first) HL.flip(box, dir);
  box.innerHTML = ""; if (!LIVE) { box.classList.remove("turnL", "turnR"); void box.offsetWidth; box.classList.add(dir > 0 ? "turnL" : "turnR"); }
  if (LIVE) $("#play .hl-mid").classList.toggle("ende", H.i >= H.pages.length - 1);
  const head = el("div", { class: "hph" }, `<button class="hp-bunt" aria-label="Buntelo noch mal hören">${LIVE ? `<img src="${HL.O("locke")}" alt="">` : FACE(30, 34, 1.05).replace("<g", '<svg viewBox="0 0 60 64"><g') + "</svg>"}</button><div class="hp-t"><small>Seite ${H.i + 1} von ${H.pages.length}${p.lv ? " · " + p.lv : ""}</small><h2>${p.t}</h2><p class="hp-say"></p></div>${st.d[H.i] ? '<span class="hp-ok">' + (LIVE ? HL.nutImg() : "🌰") + ' geschafft</span>' : ""}`);
  const body = el("div", { class: "hpb" });
  box.append(head, body);
  const lines = [].concat(first && H.i === 0 && !st.d[0] ? [T(H.b.hi)] : [], p.say ? [T(p.say)] : []);
  head.querySelector(".hp-say").textContent = lines.map(id => LINES[id]).join(" ");
  head.querySelector(".hp-bunt").onclick = () => { fx("tap"); say(lines); };
  updPass();
  const ctx = { my, box: body, p, done: (opts = {}) => pageDone(my, opts), sayNow: say };
  if (LIVE) { body.style.setProperty("--welt", weltBild()); HL.watch(body); }
  try { p.run(ctx); } catch (e) { console.error(e); body.innerHTML = `<p>Diese Seite klappt gerade nicht. Blättere weiter!</p>`; }
  if (lines.length) say(lines);
}
function flyNut(fromEl) {
  const P = $("#play .hp-face"); if (!P || !fromEl) return;
  const a = fromEl.getBoundingClientRect(), b = P.getBoundingClientRect();
  const n = el("div", { class: "flynut" }, nutH());
  n.style.left = (a.left + a.width / 2 - 22) + "px"; n.style.top = (a.top + a.height / 2 - 22) + "px";
  document.body.append(n);
  requestAnimationFrame(() => { n.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px,${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.45) rotate(540deg)`; n.style.opacity = ".2"; });
  setTimeout(() => n.remove(), 950);
}
async function pageDone(my, opts) {
  if (my !== run) return;
  const praise = opts.line ? [T(opts.line), T(LOB[(H.i + 1) % LOB.length])] : T(LOB[H.i % LOB.length]);   /* registered at once, so every line gets recorded */
  const st = hState(H.b.n), first = !st.d[H.i];
  st.d[H.i] = Date.now(); save();
  const body = $("#play .hpb");
  body.classList.add("solved");
  if (LIVE) { const at = HL.at(body); fx("win"); HL.burst(...at, "konfetti", 44); HL.eat(at, { size: 64 }).then(() => { fx("mampf"); updPass(); buntelo(b => b.cheer()); }); }
  else { flyNut(body); fx("win"); setTimeout(() => fx("mampf"), 650); }
  const sparks = el("div", { class: "hsparks" }, Array.from({ length: 14 }, (_, k) => `<i style="--a:${k * 26}deg;--d:${(k % 3) * .08}s"></i>`).join(""));
  if (!LIVE) { body.append(sparks); setTimeout(() => sparks.remove(), 1400); }
  setTimeout(updPass, 700);
  const allDone = H.pages.every((_, k) => st.d[k]);
  const lina = !opts.noLina && (H.i % 4 === 2) ? LINA[(H.i / 4 | 0) % LINA.length] : null;
  const fin = el("div", { class: "hfin" });
  if (lina) { const l = el("button", { class: "linab" }, `<img src="${LIVE ? "img/team/face-lina.webp" : IMG("img/hefte/pose/lina-stift.webp")}" alt="">${LIVE ? `<img class="stab" src="${HL.O("zauberstab")}" alt="">` : ""}<span><b>Linas Zauberstift-Aufgabe</b>${lina}</span>`); l.onclick = () => { fx("tap"); say(TL(lina)); }; fin.append(l); }
  if (allDone && first) {
    st.fin = 1; save();
    const big = el("button", { class: "big" }, "🎉 Backen voll!"); big.onclick = () => finale(); fin.append(big);
  } else if (H.i < H.pages.length - 1) {
    const nx = el("button", { class: "big pulse" }, "Weiter ▶"); nx.onclick = () => go(H.i + 1); fin.append(nx);
  } else { const nx = el("button", { class: "big" }, "📚 Zum Regal"); nx.onclick = () => { $("#play").className = "screen"; home(); }; fin.append(nx); }
  const again = el("button", {}, "↻ Noch mal"); again.onclick = () => renderPage(false, 1); fin.prepend(again);
  if (LIVE) { $("#play").append(fin); $("#play").classList.add("gelost"); } else $("#play .hpage").append(fin);
  if (!LIVE) setTimeout(() => fin.scrollIntoView({ block: "nearest", behavior: "smooth" }), 400);
  await sleep(500); if (my !== run) return;
  await say(praise);
  if (my !== run) return;
  if (allDone && first) finale();
}
function finale() {
  ++run; const box = $("#play .hpage"); box.innerHTML = ""; if (LIVE) { $("#play").classList.remove("gelost"); $("#play").querySelectorAll(".hfin").forEach(x => x.remove()); }
  box.append(el("div", { class: "hfinale" }, `${LIVE ? bigFace(innerHeight * .36, 1.1) : `<img class="fj" src="img/buntelo-jubel.webp" alt="">`}<h2>Quiek, quiek – Backen voll!</h2><p>Du hast „${H.b.t}“ geschafft. Alle ${H.pages.length} Nüsse sind in meinen Backen!</p><img class="fc" src="${(H.b.cov || IMG("img/hefte/cover-" + H.b.n + ".webp"))}" alt=""><div class="controls"></div>`));
  const c = box.querySelector(".controls");
  const a = el("button", {}, "↻ Von vorn"); a.onclick = () => { H.i = 0; renderPage(false); };
  const b = el("button", { class: "big" }, "📚 Nächstes Buch"); b.onclick = () => { const k = BOOKS.indexOf(H.b); openHeft(BOOKS[(k + 1) % BOOKS.length]); };
  c.append(a, b); fx("win"); say(T("Quiek, quiek – du hast es geschafft! Meine Backen sind voll. Danke!"));
  if (LIVE) { HL.mount(box); const reg = () => HL.burst(innerWidth * (.15 + Math.random() * .7), innerHeight * .2, "konfetti", 26); [200, 700, 1200, 1900, 2700].forEach(t => setTimeout(reg, t)); setTimeout(() => buntelo(b => b.cheer()), 700); }
  if (H.b.onFin) { b.textContent = "🧪 Zurück ins Labor"; b.onclick = () => H.b.onFin(); }
}

/* ======================= engines ======================= */
const dPath = pts => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
function resample(pts, step) {
  if (pts.length < 2) return pts.map(p => p.slice());
  const out = [pts[0].slice()]; let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0);
    let d = step - carry;
    while (d <= L) { out.push([x0 + (x1 - x0) * d / L, y0 + (y1 - y0) * d / L]); d += step; }
    carry = L - (d - step);
  }
  const last = pts[pts.length - 1]; if (Math.hypot(last[0] - out[out.length - 1][0], last[1] - out[out.length - 1][1]) > step * .3) out.push(last.slice());
  return out;
}
/* Trace (Stift) or cut (Schere): start at Buntelo's curl, follow the road, finish at the nut.
   The road is the tolerance – exactly like the grey road in the books. */
function traceEng(ctx, strokes, o = {}) {
  const [W, Hh] = o.vb || [700, 400], tol = o.tol || 26, cut = o.mode === "schere";
  if (LIVE && !cut && !o.nutDots && !o.ys && strokes.length > 5 && innerHeight > innerWidth * 1.15) {   /* upright phone: a long row becomes two rows, so every path stays big enough for a finger */
    const X = a => a.flat().map(p => p[0]), Y = strokes.flat().map(p => p[1]), h = Math.ceil(strokes.length / 2), A = strokes.slice(0, h), B = strokes.slice(h), w = Math.max(...X(strokes)) - Math.min(...X(strokes)), dy = Math.max(...Y) - Math.min(...Y) + tol * 2 + 34;
    if (w > (dy - tol * 2) * 1.5 && Math.min(...X(B)) > Math.max(...X(A)) - tol) { const dx = Math.min(...X(B)) - Math.min(...X(A)); strokes = A.concat(B.map(s => s.map(([x, y]) => [x - dx, y + dy]))); }
  }
  const S2 = strokes.map(s => resample(s, 3));
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${Hh}`, class: "trace" + (cut ? " cut" : "") });
  svg.innerHTML = (o.bg || "") + S2.map((s, i) => s.length > 1 ? `<g class="st" data-i="${i}"><path class="road" d="${dPath(s)}" stroke-width="${tol * 2}"/>${LIVE && !cut ? `<path class="bahn" d="${dPath(s)}" stroke-width="${tol * 2 - 9}"/>` : ""}<path class="guide" d="${dPath(s)}"/>${LIVE && !cut ? `<path class="ink2" d=""/>` : ""}<path class="ink" d=""/>${LIVE && !cut ? `<path class="ink3" d=""/>` : ""}</g>` : (o.nutDots ? `<g class="st nutdot" data-i="${i}"><circle class="road" cx="${s[0][0]}" cy="${s[0][1]}" r="${tol}"/><g class="nutg">${NUT_AT(s[0][0], s[0][1], .75)}</g><circle class="ink" cx="${s[0][0]}" cy="${s[0][1]}" r="0"/></g>` : `<g class="st" data-i="${i}"><circle class="road" cx="${s[0][0]}" cy="${s[0][1]}" r="${tol}"/><circle class="guide dotg" cx="${s[0][0]}" cy="${s[0][1]}" r="7"/><circle class="ink" cx="${s[0][0]}" cy="${s[0][1]}" r="0"/></g>`)).join("")
    + `<g class="marks"></g>${LIVE ? `<g class="demo"><circle r="20" class="dg"/><image href="${HL.O("stern")}" x="-17" y="-18" width="34" height="36"/></g>` : ""}<g class="tip">${LIVE ? (cut ? `<g transform="rotate(90)"><image class="sci" href="${G5(11)}" x="-46" y="-50" width="92" height="92"/></g>` : `<image href="${HL.O("zauberstab")}" x="-62" y="-20" width="80" height="96"/>`) : cut ? `<g class="scis"><path class="jaw a" d="M0 0L40 -10 40 -2z"/><path class="jaw b" d="M0 0L40 10 40 2z"/><circle cx="-10" cy="-10" r="9"/><circle cx="-10" cy="10" r="9"/></g>` : FACE(0, 0, .72)}</g>`;
  if (LIVE && !cut) {
    const all = S2.flat(), xs = all.map(p => p[0]), ys = all.map(p => p[1]).concat(o.ys || []), m = tol + 34, x0 = Math.min(...xs) - m, x1 = Math.max(...xs) + m, y0 = Math.min(...ys) - m, y1 = Math.max(...ys) + m;
    svg.setAttribute("viewBox", `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
    svg.classList.add("panel");
  }
  ctx.box.append(svg);
  if (o.after) o.after(svg);
  let si = 0, k = 0, drawing = false, chew = 0;
  const marks = svg.querySelector(".marks"), tip = svg.querySelector(".tip");
  const setup = () => {
    svg.querySelectorAll(".st").forEach((g, i) => g.classList.toggle("act", i === si));
    const s = S2[si];
    marks.innerHTML = s.length > 1 ? LOCKE_AT(s[0][0] - 4, s[0][1] - 10, 1.1) + NUT_AT(s[s.length - 1][0], s[s.length - 1][1], .8) : "";
    k = 0; place();
  };
  const place = () => { const p = S2[si][k]; tip.setAttribute("transform", `translate(${p[0]} ${p[1]})` + (cut && S2[si][k + 1] ? ` rotate(${Math.atan2(S2[si][k + 1][1] - p[1], S2[si][k + 1][0] - p[0]) * 180 / Math.PI})` : "")); };
  const ink = () => { const g = svg.querySelectorAll(".st")[si], s = S2[si]; if (s.length > 1) { const d = dPath(s.slice(0, k + 1)); g.querySelectorAll(".ink,.ink2,.ink3").forEach(x => x.setAttribute("d", d)); } };
  const scr = p => { const m = svg.getScreenCTM(), q = svg.createSVGPoint(); q.x = p[0]; q.y = p[1]; const z = q.matrixTransform(m); return [z.x, z.y]; };
  let idle = 0, dk = 0, fk = 0;
  if (LIVE) HL.tick(dt => {                    /* nobody draws? a star shows the way */
    if (!svg.isConnected) return false; const g = svg.querySelector(".demo"); if (drawing || si >= S2.length) { idle = 0; dk = 0; g.style.opacity = 0; return; }
    idle += dt; if (idle < 3.5) { g.style.opacity = 0; return; }
    const s = S2[si], n = s.length - k; if (n < 3) return; dk += dt * Math.max(70, n / 2.6); const j = Math.min(s.length - 1, k + Math.floor(dk)); g.style.opacity = Math.min(1, dk / 20); g.setAttribute("transform", `translate(${s[j][0]} ${s[j][1]}) rotate(${dk})`);
    if (j >= s.length - 1) { idle = 1.2; dk = 0; }
  });
  const finishStroke = async () => {
    const g = svg.querySelectorAll(".st")[si]; g.classList.add("fertig"); g.classList.remove("act");
    if (S2[si].length === 1 && !o.nutDots) g.querySelector(".ink").setAttribute("r", 9);
    fx(cut ? "mampf" : "ok"); drawing = false;
    if (LIVE) { const e = S2[si][S2[si].length - 1], at = scr(e); HL.burst(...at, "funke", 14, "#ffd84a"); if (S2[si].length > 1 && si < S2.length - 1) { marks.innerHTML = ""; HL.eat(at, { size: 40, n: 2 }); } }
    if (o.onStroke) o.onStroke(si, svg);
    si++;
    if (si >= S2.length) { tip.style.display = "none"; marks.innerHTML = ""; svg.classList.add("tanz"); ctx.done(); return; }
    if (!o.quiet && S2.length > 1) say(T(cut ? "Mampf! Und weiter!" : "Hüpfer!"));
    setup();
  };
  const move = ev => {
    const p = svgPt(svg, ev), s = S2[si];
    if (s.length === 1) { if (Math.hypot(p.x - s[0][0], p.y - s[0][1]) < tol * 1.4) finishStroke(); return; }
    let best = -1, bd = 1e9, acc = 0;            /* the nearest road point just ahead – never the farthest, so loops can't be cut short */
    for (let j = k; j < s.length && acc < tol * 2.4; j++) {
      if (j > k) acc += Math.hypot(s[j][0] - s[j - 1][0], s[j][1] - s[j - 1][1]);
      const d = Math.hypot(p.x - s[j][0], p.y - s[j][1]);
      if (d < bd) { bd = d; best = j; }
    }
    if (bd > tol) best = -1;
    if (best > k) {
      if (cut && (chew += best - k) > 9) { chew = 0; tip.classList.toggle("zu"); }
      k = best; ink(); place();
      if (LIVE && (fk += 1) % 4 === 0) HL.burst(...scr(s[k]), cut ? "konfetti" : "funke", 2, cut ? "#fff" : "#ffd84a");
      if (k >= s.length - 2) finishStroke();
    } else if (best < 0 && Math.hypot(p.x - s[k][0], p.y - s[k][1]) > tol * 2.2) {
      drawing = false; svg.classList.add("wack"); setTimeout(() => svg.classList.remove("wack"), 400); fx("no");
    }
  };
  svg.addEventListener("pointerdown", ev => {
    const p = svgPt(svg, ev), s = S2[si]; if (!s) return;
    if (Math.hypot(p.x - s[k][0], p.y - s[k][1]) < tol * 1.8 || s.length === 1) { drawing = true; svg.setPointerCapture(ev.pointerId); move(ev); }
    else { svg.classList.add("hint"); setTimeout(() => svg.classList.remove("hint"), 900); }
  });
  svg.addEventListener("pointermove", ev => { if (drawing) move(ev); });
  svg.addEventListener("pointerup", () => drawing = false);
  setup();
  return svg;
}
/* glyph strokes (cap height 1, y up) -> screen strokes */
function glyphStrokes(text, x0, base, s) {
  const out = []; let x = x0;
  for (const ch of text) {
    if (ch === " ") { x += .32 * s; continue; }
    const g = HD.glyph[ch]; if (!g) continue;
    g.st.forEach(st => out.push(st.map(([gx, gy]) => [x + gx * s, base - gy * s])));
    x += (g.w + .16) * s;
  }
  return out;
}
const textW = (text, s) => [...text].reduce((a, ch) => a + (ch === " " ? .32 : (HD.glyph[ch] ? HD.glyph[ch].w + .16 : 0)), -.16) * s;
function lineatur(W, base, s, small) { const xh = base - .55 * s, top = base - s; return `<g class="lin"><path d="M${LIVE ? -900 : 20} ${top}H${LIVE ? 1600 : W - 20}"/><path class="xh" d="M${LIVE ? -900 : 20} ${xh}H${LIVE ? 1600 : W - 20}"/><path class="bl" d="M${LIVE ? -900 : 20} ${base}H${LIVE ? 1600 : W - 20}"/>${small ? `<path d="M${LIVE ? -900 : 20} ${base + .4 * s}H${LIVE ? 1600 : W - 20}"/>` : ""}</g>`; }
function glyphPage(text, o = {}) {
  return ctx => {
    const W = 700, Hh = 400, s = Math.min(250, 560 / Math.max(.6, textW(text, 1)));
    const base = 310, x0 = (W - textW(text, s)) / 2;
    const v = el("div", { class: "verse" }, [...text].filter(c => HD.glyph[c]).map(c => `<b>${c}</b> ${HD.glyph[c].verse}`).join(" · "));
    ctx.box.append(v);
    traceEng(ctx, glyphStrokes(text, x0, base, s), { vb: [W, Hh], tol: Math.max(20, s * .11), ys: [base, base - s], bg: lineatur(W, base, s, /[a-zäöü]/.test(text)) + (o.bg || "") });
  };
}

/* ---- maze: Buntelo got lost, bring him home ---- */
function mazeGrid(cols, rows, r) {
  const wall = Array.from({ length: rows }, () => Array.from({ length: cols }, () => [1, 1, 1, 1])); /* N E S W */
  const seen = Array.from({ length: rows }, () => Array(cols).fill(0)), stack = [[0, 0]]; seen[0][0] = 1;
  const D = [[0, -1, 0, 2], [1, 0, 1, 3], [0, 1, 2, 0], [-1, 0, 3, 1]];
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const nb = D.filter(([dx, dy]) => x + dx >= 0 && y + dy >= 0 && x + dx < cols && y + dy < rows && !seen[y + dy][x + dx]);
    if (!nb.length) { stack.pop(); continue; }
    const [dx, dy, a, b] = nb[Math.floor(r() * nb.length)];
    wall[y][x][a] = 0; wall[y + dy][x + dx][b] = 0; seen[y + dy][x + dx] = 1; stack.push([x + dx, y + dy]);
  }
  return wall;
}
function mazeEng(ctx, cols, rows, seed, o = {}) {
  const hoch = LIVE && innerHeight > innerWidth * 1.15; if (hoch) [cols, rows] = [rows, cols];   /* upright phone: upright maze */
  const r = rng(seed), wall = mazeGrid(cols, rows, r), c = hoch ? Math.min(380 / cols, 600 / rows) : Math.min(600 / cols, 380 / rows), W = cols * c + 40, Hh = rows * c + 40;
  const goal = [cols - 1, rows - 1];
  const nuts = []; for (let i = 0; i < (o.nuts || 0); i++) { let p; do p = [Math.floor(r() * cols), Math.floor(r() * rows)]; while ((p[0] === 0 && p[1] === 0) || (p[0] === goal[0] && p[1] === goal[1]) || nuts.some(q => q[0] === p[0] && q[1] === p[1])); nuts.push(p); }
  let lines = "";
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const X = 20 + x * c, Y = 20 + y * c, w = wall[y][x];
    if (w[0]) lines += `M${X} ${Y}h${c}`; if (w[3]) lines += `M${X} ${Y}v${c}`;
    if (y === rows - 1 && w[2]) lines += `M${X} ${Y + c}h${c}`; if (x === cols - 1 && w[1]) lines += `M${X + c} ${Y}v${c}`;
  }
  const cx = x => 20 + (x + .5) * c;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${Hh}`, class: "maze" });
  const goalImg = LIVE ? `<image class="ziel" href="${HL.O(o.goal === "ei" ? "lockenei" : "zuhause")}" x="${cx(goal[0]) - c * .42}" y="${cx(goal[1]) - c * .45}" width="${c * .84}" height="${c * .84}"/>` : o.goal === "ei" ? `<g transform="translate(${cx(goal[0]) - c * .32} ${cx(goal[1]) - c * .42})">${eggSVG("locke", "#ffcf2e", c * .64).replace("<svg", `<svg height="${c * .8}"`)}</g>` : `<image href="${IMG("img/hefte/pose/zuhause.webp")}" x="${cx(goal[0]) - c * .55}" y="${cx(goal[1]) - c * .6}" width="${c * 1.1}" height="${c * 1.1}"/>`;
  svg.innerHTML = `<rect x="14" y="14" width="${W - 28}" height="${Hh - 28}" rx="16" class="mz-bg"/><path class="trail" d=""/><path class="walls" d="${lines}" stroke-width="${Math.max(4, c * .1)}"/>${goalImg}<g class="mnuts">${nuts.map((p, i) => `<g data-n="${i}">${NUT_AT(cx(p[0]), cx(p[1]), c / 70)}</g>`).join("")}</g><g class="tok">${FACE(0, 0, c / 64)}</g>`;
  svg.__wall = wall; const mz = el("div", { class: "mzw" }); if (LIVE) { mz.append(svg); ctx.box.append(mz); } else ctx.box.append(svg);
  let wk = null;
  if (LIVE) {
    const segs = []; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const X = 20 + x * c, Y = 20 + y * c, w = wall[y][x]; if (w[0]) segs.push([X, Y, X + c, Y]); if (w[3]) segs.push([X, Y, X, Y + c]); if (y === rows - 1 && w[2]) segs.push([X, Y + c, X + c, Y + c]); if (x === cols - 1 && w[1]) segs.push([X + c, Y, X + c, Y + c]); }
    HL.hedge(W, Hh, c, segs, seed + 1).then(u => { svg.insertBefore(svgEl("image", { href: u, x: 0, y: 0, width: W, height: Hh, class: "hk" }), svg.querySelector(".trail")); svg.classList.add("gemalt"); });
    wk = HL.walker(mz, ([x, y]) => { const m = svg.getScreenCTM(); return m && [m.a * cx(x) + m.e, m.d * (cx(y) + c * .36) + m.f, c * .98 * m.a]; }, [0, 0]);
  }
  let pos = [0, 0], trail = [[0, 0]], got = 0, drag = false;
  const tok = svg.querySelector(".tok");
  const draw = () => { tok.setAttribute("transform", `translate(${cx(pos[0])} ${cx(pos[1])})`); svg.querySelector(".trail").setAttribute("d", dPath(trail.map(p => [cx(p[0]), cx(p[1])]))); svg.querySelector(".trail").setAttribute("stroke-width", c * .34); };
  const tryTo = (x, y) => {
    const dx = x - pos[0], dy = y - pos[1]; if (Math.abs(dx) + Math.abs(dy) !== 1) return;
    const dir = dy === -1 ? 0 : dx === 1 ? 1 : dy === 1 ? 2 : 3;
    if (wall[pos[1]][pos[0]][dir]) { fx("no"); if (wk && !wk.p.s.act) wk.p.no(); return; }
    const prev = trail[trail.length - 2];
    if (prev && prev[0] === x && prev[1] === y) trail.pop(); else trail.push([x, y]);
    pos = [x, y]; fx("tap"); draw(); if (wk) wk.to([x, y]);
    const ni = nuts.findIndex(q => q[0] === x && q[1] === y);
    if (ni >= 0 && !nuts[ni].got) { nuts[ni].got = 1; got++; svg.querySelector(`[data-n="${ni}"]`).classList.add("weg"); fx("mampf"); if (wk) { wk.p.chew(3); wk.p.cheeks(.9 * got / nuts.length); } }
    if (x === goal[0] && y === goal[1]) {
      if (nuts.length && got < nuts.length) { say(T("Quiek! Da liegen noch Nüsse im Labyrinth. Sammelst du sie für mich?")); return; }
      drag = false; ctx.done({ line: o.goal === "ei" ? "Ein Ei ist wieder da!" : "Juhu, ich bin zu Hause!" });
    }
  };
  const at = ev => { const p = svgPt(svg, ev); return [Math.floor((p.x - 20) / c), Math.floor((p.y - 20) / c)]; };
  svg.addEventListener("pointerdown", ev => { drag = true; svg.setPointerCapture(ev.pointerId); const [x, y] = at(ev); tryTo(x, y); });
  svg.addEventListener("pointermove", ev => { if (!drag) return; const [x, y] = at(ev); if (x !== pos[0] || y !== pos[1]) { const dx = Math.sign(x - pos[0]), dy = Math.sign(y - pos[1]); if (Math.abs(x - pos[0]) >= Math.abs(y - pos[1])) tryTo(pos[0] + dx, pos[1]); else tryTo(pos[0], pos[1] + dy); } });
  svg.addEventListener("pointerup", () => drag = false);
  draw();
}

const DOTCOL = { haus: "#ff9a3d", pilz: "#e53935", glocke: "#ffcf2e", krone: "#ffcf2e", mond: "#ffe27a", wolke: "#dfeeff", moehre: "#ff8a1f", rakete: "#e53935", tanne: "#2f9f5b", eimer: "#3d9be9", burg: "#b79be0", dino: "#6cc04a" };
/* ---- Punkt zu Punkt: Lina's pen only draws dots; connected, the picture comes alive ---- */
function dotsEng(ctx, key, o = {}) {
  const D = HD.dots[key], n = D.d.length, X = x => 200 + x * 160, Y = y => 200 - y * 160;
  const pts = D.d.map(([x, y]) => [X(x), Y(y)]), mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n;
  const r = rng(o.seed || 7), gone = new Set(o.missing ? shufR(r, [...Array(n - 2).keys()].map(i => i + 1)).slice(0, o.missing) : []);
  const svg = svgEl("svg", { viewBox: "0 0 400 400", class: "dots" });
  const fs = n <= 15 ? 17 : n <= 20 ? 15 : 13;
  svg.innerHTML = `<path class="fillp" d="${dPath(pts)}Z"/><image class="deco" href="${IMG("img/hefte/dots/" + key + ".webp")}" x="0" y="0" width="400" height="400"/><path class="con" d=""/>` + pts.map((p, i) => {
    const dx = p[0] - mx, dy = p[1] - my, L = Math.hypot(dx, dy) || 1, lx = p[0] + dx / L * 15, ly = p[1] + dy / L * 15 + 5;
    return `<g class="dt" data-i="${i}"><circle cx="${p[0]}" cy="${p[1]}" r="16" class="hit"/>${LIVE ? `<image class="sp" href="${HL.O("stern")}" x="${p[0] - 9}" y="${p[1] - 9.5}" width="18" height="19" style="--d:${-i * .37}s"/>` : `<circle cx="${p[0]}" cy="${p[1]}" r="5.5" class="pt"/>`}<text x="${lx}" y="${ly}" font-size="${fs}">${gone.has(i) ? "?" : i + 1}</text></g>`;
  }).join("") + LOCKE_AT(pts[0][0] - 14, pts[0][1] - 16, .8) + NUT_AT(pts[n - 1][0] + 24, pts[n - 1][1] + 4, .55);
  ctx.box.append(svg);
  if (LIVE) { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), m = 36, x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m; svg.setAttribute("viewBox", `${x0} ${y0} ${Math.max(...xs) + m - x0} ${Math.max(...ys) + m - y0}`); svg.style.setProperty("--fc", DOTCOL[key] || "#ffcf2e"); if (PAINTED[key]) { svg.querySelector(".deco").remove(); svg.append(svgEl("image", { href: PAINTED[key], x: 50, y: 50, width: 300, height: 300, class: "wow" })); svg.classList.add("bunt"); } }
  let next = 0, busy = false; const con = [];
  const ask = async i => {
    busy = true; const opts = shufR(r, [i + 1, i + 2 <= n ? i + 2 : i - 1, i]).filter((v, k, a) => a.indexOf(v) === k);
    const q = el("div", { class: "dq" }, `<b>Welche Zahl hat Buntelo vergessen?</b>`);
    opts.forEach(v => { const b = el("button", {}, String(v)); b.onclick = () => { if (v === i + 1) { fx("ok"); q.remove(); svg.querySelector(`[data-i="${i}"] text`).textContent = v; busy = false; hit(i, true); } else { fx("no"); b.classList.add("shake"); } }; q.append(b); });
    ctx.box.append(q); say(T("Hoppla! Welche Zahl fehlt hier?"));
  };
  const hit = (i, ok) => {
    if (busy || i !== next) return;
    if (gone.has(i) && !ok) return ask(i);
    con.push(pts[i]); svg.querySelector(".con").setAttribute("d", dPath(con));
    svg.querySelector(`[data-i="${i}"]`).classList.add("on"); fx("tap"); next++;
    if (LIVE) { const b = svg.querySelector(`[data-i="${i}"] .hit`); HL.burst(...HL.at(b), "funke", 7, "#ffe27a"); }
    if (next === n) {
      con.push(pts[0]); svg.querySelector(".con").setAttribute("d", dPath(con));
      svg.classList.add("alive"); if (LIVE) HL.burst(...HL.at(svg), "stern", 26);
      ctx.done({ line: `Es ist ${D.ans}! Linas Bild ist lebendig geworden!` });
    }
  };
  let drag = false;
  const near = ev => { const p = svgPt(svg, ev); const j = next; if (j < n && Math.hypot(p.x - pts[j][0], p.y - pts[j][1]) < 18) hit(j); };
  svg.addEventListener("pointerdown", ev => { drag = true; svg.setPointerCapture(ev.pointerId); near(ev); });
  svg.addEventListener("pointermove", ev => { if (drag) near(ev); });
  svg.addEventListener("pointerup", () => drag = false);
}

/* ---- colouring with Lina's magic pen: tap a field, it fills. Finished pictures come alive. ---- */
const PALETTE = ["#e53935", "#ff8a1f", "#ffcf2e", "#a5d63f", "#4caf50", "#3d9be9", "#1d4fa8", "#8e4fd6", "#f06ba8", "#8a5a36", "#f5c79a", "#9e9e9e"];
function colourEng(ctx, src, o = {}) {
  const key = H.b.n + "/" + H.i, store = (S.hcol = S.hcol || {}), ops = store[key] = store[key] || [];
  const wrap = el("div", { class: "cwrap" }), cv = el("canvas", { class: "ccv" }), pal = el("div", { class: "cpal" });
  const cin = el("div", { class: "cin" }); if (LIVE) { cin.append(cv); wrap.append(cin); ctx.box.classList.add("paint"); } else wrap.append(cv);
  ctx.box.append(wrap, pal);
  let pen = PALETTE[0], base = null, data = null, W = 0, Hh = 0, img32 = null, lineMask = null;
  PALETTE.forEach((c, i) => { const b = el("button", { class: "cpot" + (i ? "" : " sel"), style: `--pc:${c}`, "aria-label": "Farbe" }); b.onclick = () => { pen = c; pal.querySelectorAll(".sel").forEach(x => x.classList.remove("sel")); b.classList.add("sel"); fx("tap"); }; pal.append(b); });
  const rgba = h => { const v = parseInt(h.slice(1), 16); return ((255 << 24) | ((v & 255) << 16) | (((v >> 8) & 255) << 8) | (v >> 16)) >>> 0; };
  const fill = (x, y, col, quiet) => {
    x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= Hh) return false;
    const i0 = y * W + x; if (lineMask[i0]) return false;
    const tgt = img32[i0], c = rgba(col); if (tgt === c) return false;
    const st = [i0];
    while (st.length) {
      let i = st.pop(); if (img32[i] !== tgt || lineMask[i]) continue;
      let l = i, rr = i; const row = Math.floor(i / W) * W;
      while (l > row && img32[l - 1] === tgt && !lineMask[l - 1]) l--;
      while (rr < row + W - 1 && img32[rr + 1] === tgt && !lineMask[rr + 1]) rr++;
      for (let j = l; j <= rr; j++) { img32[j] = c; if (j - W >= 0 && img32[j - W] === tgt && !lineMask[j - W]) st.push(j - W); if (j + W < img32.length && img32[j + W] === tgt && !lineMask[j + W]) st.push(j + W); }
    }
    if (!quiet) cv.getContext("2d").putImageData(data, 0, 0);
    return true;
  };
  /* the colour does not jump into the field: it runs outwards from the finger */
  const bloom = (old, x, y) => { cin.append(old); const g = old.getContext("2d"), R = Math.hypot(W, Hh); let t = 0; g.globalCompositeOperation = "destination-out"; HL.tick(dt => { t += dt; const q = Math.min(1, t / .7), r = R * q * q + W * .05 * q; g.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * 6.283, z = r * (1 + .09 * Math.sin(a * 5 + x) + .06 * Math.sin(a * 9 + y)); g.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } g.fill(); if (q >= 1 || !old.isConnected) { old.remove(); return false; } }); };
  const im = new Image(); im.onload = () => {
    W = cv.width = im.naturalWidth; Hh = cv.height = im.naturalHeight;
    const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, W, Hh); g.drawImage(im, 0, 0);
    data = g.getImageData(0, 0, W, Hh); img32 = new Uint32Array(data.data.buffer); base = img32.slice();
    lineMask = new Uint8Array(W * Hh); for (let i = 0; i < img32.length; i++) { const v = img32[i] & 255; if (v < 128) lineMask[i] = 1; else img32[i] = 0xffffffff; }
    ops.forEach(([x, y, c]) => fill(x, y, c, true)); g.putImageData(data, 0, 0);
    if (o.onReady) o.onReady(cv);
  };
  im.src = src;
  let gate = o.gate || null;
  cv.addEventListener("pointerdown", ev => {
    if (!img32) return;
    const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * W / r.width, y = (ev.clientY - r.top) * Hh / r.height;
    if (gate) { if (gate(x / W, y / Hh)) gate = null; return; }
    const old = LIVE && !HL.calm ? el("canvas", { class: "ccv alt" }) : null; if (old) { old.width = W; old.height = Hh; old.getContext("2d").drawImage(cv, 0, 0); }
    if (fill(x, y, pen)) { if (old) bloom(old, x, y); if (LIVE) { HL.burst(ev.clientX, ev.clientY, "farbe", 12, pen); buntelo(b => { b.s.cvl += 1.5; if (ops.length % 6 === 5) b.hop(); }); } ops.push([Math.round(x), Math.round(y), pen]); save(); fx("tap"); upd(); }
    const sp = el("i", { class: "cspark" }); sp.style.left = (ev.clientX - r.left) + "px"; sp.style.top = (ev.clientY - r.top) + "px"; wrap.append(sp); setTimeout(() => sp.remove(), 600);
  });
  const ctr = el("div", { class: "controls" });
  const undo = el("button", {}, "↶"), neu = el("button", {}, "🧽 Neu"), dl = el("button", {}, "💾 Speichern"), pr = el("button", {}, "🖨️ Drucken"), fin = el("button", { class: "big" }, "✨ Fertig");
  const redraw = () => { img32.set(base); for (let i = 0; i < img32.length; i++) if (!lineMask[i]) img32[i] = 0xffffffff; ops.forEach(([x, y, c]) => fill(x, y, c, true)); cv.getContext("2d").putImageData(data, 0, 0); upd(); };
  undo.onclick = () => { if (ops.pop()) { save(); redraw(); } };
  neu.onclick = () => { ops.length = 0; save(); redraw(); };
  dl.onclick = () => { const a = document.createElement("a"); a.download = "Buntelo-" + H.b.t.replace(/\W+/g, "-") + "-" + (H.i + 1) + ".png"; a.href = cv.toDataURL("image/png"); a.click(); };
  pr.onclick = () => { $("#print").innerHTML = `<h2>${H.b.t} – ${H.pages[H.i].t}</h2><img src="${src}" style="width:100%;max-height:90vh;object-fit:contain"><p>Buntelo-Welt</p>`; setTimeout(() => window.print(), 150); };
  const need = o.need || 4;
  const upd = () => fin.classList.toggle("pulse", ops.length >= need);
  fin.onclick = () => {
    if (ops.length < need) { say(T(`Quiek! Mal noch ein paar Felder an – mindestens ${ZAHL[need]}!`)); return; }
    if (LIVE) {                                /* the picture climbs out of the paper into a painted world */
      const g = cv.getContext("2d"), box = ctx.box; box.classList.add("welt"); g.putImageData(data, 0, 0);
      if (H.b.n === "16") HL.wheel(box, cv, lineMask, "nacht");
      else {
        /* everything around the figure stays behind on the paper: the regions that lie along the edge of the page */
        const out = new Uint8Array(W * Hh), seen = new Uint8Array(W * Hh), edge = i => i < W || i >= W * Hh - W || i % W === 0 || i % W === W - 1;
        const region = i0 => { if (seen[i0] || lineMask[i0]) return; const c = img32[i0], list = [i0]; let k = 0; seen[i0] = 1;
          for (let q = 0; q < list.length; q++) { const i = list[q], x = i % W; if (edge(i)) k++; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * Hh && !seen[j] && !lineMask[j] && img32[j] === c) { seen[j] = 1; list.push(j); } }
          if (c === 0xffffffff || k > (W + Hh) * .16) for (const i of list) out[i] = 1; };
        for (let x = 0; x < W; x++) { region(x); region((Hh - 1) * W + x); } for (let y = 0; y < Hh; y++) { region(y * W); region(y * W + W - 1); }
        const WELT = ["garten", "bambus", "savanne", "herbst", "meer", "dschungel", "haus"], bg = H.b.n === "17" ? "savanne" : H.b.n === "07" ? ["garten", "meer", "herbst", "nacht"][H.i % 4] : H.b.n === "11" || H.b.n === "15" ? "garten" : WELT[(H.i + parseInt(H.b.n, 10)) % WELT.length];
        HL.alive(box, HL.cutout(cv, out), bg);
      }
    }
    wrap.classList.add("lebendig"); ctx.done({ line: o.alive || "Was du malst, wird lebendig!", noLina: true });
  };
  if (LIVE) [[undo, "↶", "Zurück"], [neu, "🧽", "Neu"], [dl, "💾", "Speichern"], [pr, "🖨️", "Drucken"]].forEach(([b, t, a]) => { b.textContent = t; b.setAttribute("aria-label", a); b.classList.add("klein"); });
  ctr.append(undo, neu, dl, pr, fin); ctx.box.append(ctr); upd();
}

/* ---- choose: tiles, one (or several) right ---- */
function chooseEng(ctx, items, o = {}) {
  const g = el("div", { class: "chz" + (o.cls ? " " + o.cls : "") });
  let left = items.filter(x => x.ok).length;
  items.forEach(it => {
    const b = el("button", { class: "chb", "data-ok": it.ok ? 1 : 0 }, it.html);
    b.onclick = () => {
      if (b.classList.contains("right")) return;
      if (it.ok) { b.classList.add("right"); fx("ok"); if (LIVE && !o.top0) HL.eat(b, { html: it.html, size: 74 }); if (--left <= 0) ctx.done({ line: o.line }); else if (o.multi) say(T("Ja! Und noch eins?")); }
      else { b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); fx("no"); buntelo(z => z.no()); say(T(HOPPLA[Math.floor(Math.random() * 3)])); }
    };
    g.append(b);
  });
  if (o.top) ctx.box.append(o.top instanceof Node ? o.top : el("div", { class: "chtop" }, o.top));
  ctx.box.append(g); if (LIVE && ctx.box.scrollHeight > ctx.box.clientHeight + 8 && ctx.box.children.length > 1 && !o.top) ctx.box.scrollTop = 9999;
}
const numTiles = (r, n, lo = 0, hi = 10) => { const s = new Set([n]); while (s.size < 3) { const v = n + pickR(r, [-2, -1, 1, 2]); if (v >= lo && v <= hi) s.add(v); } return shufR(r, [...s]).map(v => ({ html: `<span class="bign">${v}</span>`, ok: v === n })); };
const nutsRow = (n, cls = "") => `<div class="nrow ${cls}">${Array.from({ length: n }, () => `<span class="nn">${nutH()}</span>`).join("")}</div>`;
const nutsTen = n => `<div class="nten">${Array.from({ length: 2 }, (_, r) => `<div>${Array.from({ length: 10 }, (_, k) => `<span class="${r * 10 + k < n ? "f" : "e"}">${r * 10 + k < n ? nutH() : ""}</span>`).join("")}</div>`).join("")}</div>`;

/* ---- Backen-Zählen: feed Buntelo nut by nut, count aloud ---- */
function feedEng(ctx, n, r, o = {}) {
  const st = el("div", { class: "feed" }, `<div class="fmouth">${bigFace(bfH())}<span class="fcount">0</span></div><div class="fpile"></div>`);
  ctx.box.append(st);
  const pile = st.querySelector(".fpile"), mouth = st.querySelector(".fmouth"), cnt = st.querySelector(".fcount"); let got = 0;
  for (let i = 0; i < n; i++) {
    const b = el("button", { class: "fnut", style: `--r:${Math.floor(r() * 40 - 20)}deg`, "aria-label": "Nuss" }, o.item ? obj(o.item) : nutH());
    b.onclick = async () => {
      if (b.disabled) return; b.disabled = true;
      if (LIVE) { const p = HL.eat(b, { html: b.innerHTML, size: 62 }); b.style.visibility = "hidden"; await p; fx("mampf"); got++; cnt.textContent = got; cnt.classList.remove("plopp"); void cnt.offsetWidth; cnt.classList.add("plopp"); buntelo(z => z.cheeks(Math.min(1.1, .12 + got * .1))); }
      else { const a = b.getBoundingClientRect(), m = mouth.getBoundingClientRect();
      b.style.transform = `translate(${m.left + m.width / 2 - a.left - a.width / 2}px,${m.top + m.height * .6 - a.top - a.height / 2}px) scale(.3)`; b.style.opacity = "0";
      got++; cnt.textContent = got; mouth.classList.remove("chomp"); void mouth.offsetWidth; mouth.classList.add("chomp"); fx("mampf"); }
      say(T(ZAHL_GR(got) + "!"));
      if (got === n) {
        await sleep(900); if (ctx.my !== run) return;
        if (LIVE) pile.remove();
        if (o.pick === false) return ctx.done({ line: `${ZAHL_GR(n)} – Mampf! Meine Backe ist voll.` });
        chooseEng(ctx, numTiles(r, n, 1, Math.max(10, n + 2)), { top: `Wie viele hast du mir gegeben? Tipp auf die Zahl!`, line: `Genau, ${ZAHL[n]}!` });
        say(T("Wie viele hast du mir gegeben? Tipp auf die Zahl!"));
      }
    };
    pile.append(b);
  }
}

/* ---- Buntelo's clock: the nut is the hour, the curl is the minutes ---- */
function clockSVG(h, m, cls = "") {
  const ah = ((h % 12) + m / 60) * 30, am = m * 6;
  const nums = Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * 30 * Math.PI / 180; return `<text x="${100 + 72 * Math.sin(a)}" y="${108 - 72 * Math.cos(a)}">${i + 1}</text>`; }).join("");
  const ticks = Array.from({ length: 60 }, (_, i) => { const a = i * 6 * Math.PI / 180, r0 = i % 5 ? 86 : 82; return `<path d="M${100 + r0 * Math.sin(a)} ${100 - r0 * Math.cos(a)}L${100 + 90 * Math.sin(a)} ${100 - 90 * Math.cos(a)}"/>`; }).join("");
  return `<svg viewBox="0 0 200 200" class="clock ${cls}">${LIVE ? `<radialGradient id="cfg" cx=".4" cy=".32" r=".8"><stop offset="0" stop-color="#fffef9"/><stop offset=".7" stop-color="#fff0d2"/><stop offset="1" stop-color="#f1cf96"/></radialGradient><linearGradient id="cfr" x2=".7" y2="1"><stop offset="0" stop-color="#ffd977"/><stop offset=".5" stop-color="#d98a1e"/><stop offset="1" stop-color="#8d4a12"/></linearGradient><circle cx="100" cy="100" r="98" fill="url(#cfr)"/><circle cx="100" cy="100" r="90.5" fill="url(#cfg)"/>` : ""}<circle cx="100" cy="100" r="95" class="cf"/><g class="tk">${ticks}</g><g class="cn">${nums}</g><g class="hm" transform="rotate(${am} 100 100)"><path d="M100 104V30" class="hand"/>${LIVE ? `<image href="${HL.O("locke")}" x="84" y="14" width="32" height="25"/>` : `<g transform="translate(100 26)">${CURL_SVG(4, 4, .6, "#e58a1f")}</g>`}</g><g class="hh" transform="rotate(${ah} 100 100)"><path d="M100 104V56" class="hand h"/>${NUT_AT(100, 52, LIVE ? .85 : .55)}</g><circle cx="100" cy="100" r="6" fill="#3a2a55"/></svg>`;
}
const zeitWort = (h, m) => { const H12 = x => ((x + 11) % 12) + 1; if (m === 0) return `${H12(h)} Uhr`; if (m === 30) return `halb ${H12(h + 1)}`; if (m === 15) return `Viertel nach ${H12(h)}`; if (m === 45) return `Viertel vor ${H12(h + 1)}`; return `${H12(h)}:${String(m).padStart(2, "0")}`; };
function clockSet(ctx, h, m, step) {
  const w = el("div", { class: "clockwrap", "data-h": h, "data-m": m }, `<div class="ctarget">Stell die Uhr auf <b>${zeitWort(h, m)}</b></div>` + clockSVG(12, 0, "set"));
  ctx.box.append(w);
  const svg = w.querySelector("svg"); let ch = 12, cm = 0, which = null;
  const sun = LIVE ? el("img", { class: "sonne", src: HL.O("sonne"), alt: "" }) : null; if (sun) { w.classList.add("himmel"); w.prepend(sun); }
  const upd = () => { if (sun) { const a = ((ch % 12) + cm / 60) * Math.PI / 6, y = Math.cos(a); w.style.setProperty("--hi", ((y + 1) / 2).toFixed(3)); w.style.setProperty("--sx", (50 + Math.sin(a) * 40).toFixed(1) + "%"); w.style.setProperty("--sy", (50 - y * 40).toFixed(1) + "%"); }
    svg.querySelector(".hm").setAttribute("transform", `rotate(${cm * 6} 100 100)`); svg.querySelector(".hh").setAttribute("transform", `rotate(${((ch % 12) + cm / 60) * 30} 100 100)`); };
  svg.addEventListener("pointerdown", ev => { const p = svgPt(svg, ev), d = Math.hypot(p.x - 100, p.y - 100); which = d > 58 ? "m" : "h"; svg.setPointerCapture(ev.pointerId); mv(ev); });
  const mv = ev => { if (!which) return; const p = svgPt(svg, ev); let a = Math.atan2(p.x - 100, 100 - p.y) * 180 / Math.PI; if (a < 0) a += 360;
    if (which === "m") { cm = (Math.round(a / 6 / step) * step) % 60; } else { ch = Math.round((a / 30) - cm / 60) % 12 || 12; } upd(); };
  svg.addEventListener("pointermove", mv);
  svg.addEventListener("pointerup", () => { if (!which) return; which = null; fx("tap"); if ((ch % 12) === (h % 12) && cm === m) { svg.classList.add("ok"); ctx.done({ line: `Genau! Es ist ${zeitWort(h, m)}.` }); } });
  upd();
}

/* ---- Mampf-Plus / Ptui-Minus with Buntelo's two cheeks ---- */
function cheeks(a, b, cls = "") { return `<div class="cheeks ${cls}"><div class="chk l">${nutsRow(a)}</div><div class="cface">${bigFace(bfH(.74), a * .11, b * .11)}</div><div class="chk r">${nutsRow(b)}</div></div>`; }
function plusEng(ctx, a, b, r) {
  const w = el("div", { class: "rech" }, `<div class="aufg">${a} + ${b} = ?</div>` + cheeks(a, 0) + `<div class="fpile"></div><p class="rtip">Tipp auf die Nüsse – Mampf! – sie kommen in die rechte Backe.</p>`);
  ctx.box.append(w); let got = 0; const pile = w.querySelector(".fpile"), R = w.querySelector(".chk.r .nrow");
  for (let i = 0; i < b; i++) { const n = el("button", { class: "fnut" }, nutH()); n.onclick = async () => { if (n.disabled) return; n.disabled = true; n.style.visibility = "hidden"; if (LIVE) { await HL.eat(n, { size: 56 }); buntelo(z => z.cheeks(a * .11, (got + 1) * .11)); } R.insertAdjacentHTML("beforeend", `<span class="nn pop">${nutH()}</span>`); fx("mampf"); got++; say(T("Mampf!")); if (got === b) { setTimeout(() => { if (ctx.my !== run) return; if (LIVE) { pile.remove(); w.querySelector(".rtip").remove(); } chooseEng(ctx, numTiles(r, a + b, 0, 10), { top: `Wie viele Nüsse sind jetzt in beiden Backen?`, line: `${a} plus ${b} ist ${a + b}!` }); say(T("Zähl beide Backen! Wie viele sind es?")); }, 600); } }; pile.append(n); }
}
function minusEng(ctx, a, b, r) {
  const w = el("div", { class: "rech" }, `<div class="aufg">${a} – ${b} = ?</div>` + cheeks(a, 0, "one") + `<p class="rtip">Ptui! Tipp auf ${b} Nüsse – ich spucke sie aus.</p>`);
  ctx.box.append(w); let got = 0;
  w.querySelectorAll(".chk.l .nn").forEach(n => n.onclick = () => { if (n.classList.contains("ptui") || got >= b) return; n.classList.add("ptui"); fx("ptui"); got++; buntelo(z => { z.spit(); z.cheeks((a - got) * .11, 0); }); say(T("Ptui!")); if (got === b) setTimeout(() => { if (ctx.my !== run) return; if (LIVE) w.querySelector(".rtip").remove(); chooseEng(ctx, numTiles(r, a - b, 0, 10), { top: `Wie viele Nüsse sind noch in der Backe?`, line: `${a} minus ${b} ist ${a - b}!` }); say(T("Wie viele sind noch in meiner Backe?")); }, 600); });
}

/* ---- memory pairs, 4x4 egg sudoku, patterns ---- */
function pairsEng(ctx, n, r) {
  const pats = shufR(r, PATS).slice(0, n), cards = shufR(r, pats.concat(pats));
  const g = el("div", { class: "pairs" }); let open = [], found = 0, lock = false;
  cards.forEach(p => { const c = el("button", { class: "card", "data-p": p }, `<span class="cb">${eggSVG(p, EGGCOL[p], 54)}</span><span class="cf">?</span>`); c.onclick = () => {
    if (lock || c.classList.contains("up")) return; c.classList.add("up"); fx("tap"); open.push([c, p]);
    if (open.length === 2) { lock = true; const [[c1, p1], [c2, p2]] = open; open = [];
      setTimeout(() => { if (p1 === p2) { c1.classList.add("got"); c2.classList.add("got"); fx("ok"); if (++found === n) ctx.done({ line: "Alle Paare gefunden!" }); } else { c1.classList.remove("up"); c2.classList.remove("up"); } lock = false; }, 700); } }; g.append(c); });
  ctx.box.append(g);
}
function sudokuEng(ctx, holes, r) {
  const base = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]], perm = shufR(r, [0, 1, 2, 3]), pats = ["punkte", "streifen", "locke", "zickzack"];
  const rowP = shufR(r, [0, 1]).concat(shufR(r, [2, 3])), sol = rowP.map(i => base[i].map(v => perm[v]));
  const hide = new Set(shufR(r, [...Array(16).keys()]).slice(0, holes)), cur = sol.map((row, y) => row.map((v, x) => hide.has(y * 4 + x) ? -1 : v));
  const g = el("div", { class: "sudo" });
  const paint = () => { g.innerHTML = ""; cur.forEach((row, y) => row.forEach((v, x) => { const fixed = !hide.has(y * 4 + x); const b = el("button", { class: "sc" + (fixed ? " fix" : ""), "data-s": sol[y][x], "data-v": v }, v < 0 ? "" : eggSVG(pats[v], EGGCOL[pats[v]], 40)); if (!fixed) b.onclick = () => { cur[y][x] = (cur[y][x] + 1) % 4; fx("tap"); paint(); check(); }; g.append(b); })); };
  const check = () => { if (cur.every((row, y) => row.every((v, x) => v === sol[y][x]))) ctx.done({ line: "Jede Reihe hat jedes Ei genau einmal!" }); };
  ctx.box.append(el("p", { class: "rtip" }, "Tipp auf ein leeres Feld – jedes Tippen bringt ein anderes Ei. In jeder Reihe und jeder Spalte gibt es jedes Ei nur einmal."), g); paint();
}

/* ======================= the books' pages ======================= */
/* several steps on one page: the next step starts when the previous one is solved */
const chain = (...steps) => ctx => {
  let k = 0; const real = ctx.done;
  const runStep = () => { let fertig = false; ctx.box.innerHTML = ""; ctx.box.classList.remove("solved", "paint", "welt"); const c = Object.assign({}, ctx, { done: o => { if (ctx.my !== run || fertig) return; fertig = true; if (++k < steps.length) { fx("ok"); ctx.box.classList.add("step"); setTimeout(() => { if (ctx.my !== run) return; ctx.box.classList.remove("step"); runStep(); if (steps[k].say) say(T(steps[k].say)); }, 900); } else real(o); } }); (steps[k].run || steps[k])(c); };
  runStep();
};
const step = (say_, run_) => ({ say: say_, run: run_ });
const poseImg = (name, cls = "pose") => `<img class="${cls}" src="${IMG("img/hefte/pose/" + name + ".webp")}" alt="">`;
const glyphSVG = (ch, mirror, w = 70) => { const g = HD.glyph[ch], s = 100, strokes = glyphStrokes(ch, 10, 120, s); return `<svg viewBox="0 0 ${g.w * s + 20} 140" width="${w}"><g ${mirror ? `transform="translate(${g.w * s + 20} 0) scale(-1 1)"` : ""}>${strokes.map(st => st.length > 1 ? `<path d="${dPath(st)}" class="gl"/>` : `<circle cx="${st[0][0]}" cy="${st[0][1]}" r="6" class="gld"/>`).join("")}</g></svg>`; };

/* Schwung 1 + 2: one Buntelo scene per move, trace the big row */
function bSchwung(list, profi) {
  return list.map((it, i) => ({ t: it.title, lv: (profi ? "Rezept: " : "") + it.move, say: it.voice, run: ctx => {
    if (!LIVE) ctx.box.insertAdjacentHTML("beforeend", `<div class="scene-pose">${poseImg(it.img)}</div>`);
    const strokes = it.rows.map(s => s.map(([x, y]) => [50 + x, 200 - y * 1.15]));
    traceEng(ctx, strokes, { vb: [700, 380], tol: 28, quiet: strokes.length > 4 });
  } }));
}
function hopplaGlyphs(chars, okMirror, r, n = 3) {
  const pool = shufR(r, [...chars].filter(c => okMirror.includes(c))), wrong = new Set(pool.slice(0, n));
  const shown = shufR(r, [...chars].slice(0, 9).concat([...wrong]).filter((c, i, a) => a.indexOf(c) === i)).slice(0, 9);
  wrong.forEach(c => { if (!shown.includes(c)) shown[Math.floor(r() * shown.length)] = c; });
  return shown.map(c => ({ html: glyphSVG(c, wrong.has(c), 64), ok: wrong.has(c) }));
}
function countPick(n, r) { return ctx => chooseEng(ctx, numTiles(r, n, 1, 20), { top: nutsTen(n) + `<p>Wie viele Nüsse sind in Buntelos Vorrat?</p>`, line: `Genau, ${ZAHL[n]}!` }); }
function bZahlen20() {
  const r = rng(202), P = [];
  for (let n = 1; n <= 10; n++) P.push({ t: `Die ${n}`, lv: "Schreiben + Backen-Zählen", say: `Die ${ZAHL[n]}: ${HD.glyph[String(n).slice(-1)] && n < 10 ? HD.glyph[String(n)].verse : "Rutsche – Hüpfer – Locke"}. Start an meiner Locke!`, run: chain(glyphPage(String(n)), step(`Und jetzt gib mir ${n === 1 ? "eine Nuss" : ZAHL[n] + " Nüsse"}!`, c => feedEng(c, n, r, { pick: false }))) });
  P.splice(5, 0, { t: "Hoppla! Buntelo hat geschrieben", lv: "Hoppla-Seite", say: "Quiek! Ich hab Zahlen geschrieben – aber manche sind falsch herum. Tipp auf die falschen!", run: ctx => chooseEng(ctx, hopplaGlyphs("123456789", "234567 9", r), { multi: true, cls: "glyphs", line: "Danke! Jetzt weiß ich, wie es richtig geht." }) });
  [11, 13, 15, 17, 20].forEach(n => P.push({ t: `Die ${n}`, lv: "Zahlen bis 20", say: `${ZAHL_GR(n)}! Erst die ${String(n)[0] === "1" ? "Eins" : "Zwei"}, dann ein Hüpfer – dann die ${ZAHL[n % 10]}.`, run: chain(glyphPage(String(n)), step("Zähl meinen Vorrat!", countPick(n, r))) }));
  return P;
}
const ANLAUT = { A: "apfel", B: "ball", E: "erdbeere", F: "fisch", G: "geschenk", H: "haus", K: "krone", M: "mond", N: "nuss", P: "pilz", R: "rakete", S: "sonne", T: "tulpe", W: "wolke", D: "drachen", L: "lineal", O: "boot", Z: "biene" };
const WORT = { apfel: "Apfel", ball: "Ball", erdbeere: "Erdbeere", fisch: "Fisch", geschenk: "Geschenk", haus: "Haus", krone: "Krone", mond: "Mond", nuss: "Nuss", pilz: "Pilz", rakete: "Rakete", sonne: "Sonne", tulpe: "Tulpe", wolke: "Wolke", drachen: "Drachen", lineal: "Lineal", stift: "Stift", heft: "Heft", schere: "Schere", buch: "Buch", eis: "Eis", auto: "Auto", maus: "Maus", herz: "Herz", stern: "Stern" };
/* first-sound words in the child's own language (non-German): picture keys → word */
const NATW = {
  en: { apfel: "Apple", ball: "Ball", erdbeere: "Strawberry", fisch: "Fish", geschenk: "Present", haus: "House", krone: "Crown", mond: "Moon", nuss: "Nut", pilz: "Mushroom", rakete: "Rocket", sonne: "Sun", tulpe: "Tulip", wolke: "Cloud", drachen: "Kite", lineal: "Ruler", boot: "Boat", biene: "Bee", stift: "Pen", buch: "Book", eis: "Ice cream", auto: "Car", maus: "Mouse", herz: "Heart", stern: "Star", banane: "Banana", moehre: "Carrot", blume: "Flower", muetze: "Hat", ballon: "Balloon" },
  fr: { apfel: "Pomme", ball: "Balle", erdbeere: "Fraise", fisch: "Poisson", geschenk: "Cadeau", haus: "Maison", krone: "Couronne", mond: "Lune", nuss: "Noisette", pilz: "Champignon", rakete: "Fusée", sonne: "Soleil", tulpe: "Tulipe", wolke: "Nuage", lineal: "Règle", boot: "Bateau", biene: "Abeille", stift: "Crayon", heft: "Cahier", schere: "Ciseaux", buch: "Livre", eis: "Glace", auto: "Voiture", maus: "Souris", herz: "Cœur", stern: "Étoile", banane: "Banane", moehre: "Carotte", blume: "Fleur", muetze: "Bonnet", ballon: "Ballon" },
  es: { apfel: "Manzana", ball: "Pelota", erdbeere: "Fresa", fisch: "Pez", geschenk: "Regalo", haus: "Casa", krone: "Corona", mond: "Luna", nuss: "Nuez", pilz: "Seta", rakete: "Cohete", sonne: "Sol", tulpe: "Tulipán", wolke: "Nube", drachen: "Cometa", lineal: "Regla", boot: "Barco", biene: "Abeja", stift: "Lápiz", heft: "Cuaderno", schere: "Tijeras", buch: "Libro", eis: "Helado", auto: "Coche", maus: "Ratón", herz: "Corazón", stern: "Estrella", banane: "Plátano", moehre: "Zanahoria", blume: "Flor", muetze: "Gorro", ballon: "Globo" },
  ar: { apfel: "تفاحة", ball: "كرة", erdbeere: "فراولة", fisch: "سمكة", geschenk: "هدية", haus: "بيت", krone: "تاج", mond: "قمر", nuss: "بندقة", pilz: "فطر", rakete: "صاروخ", sonne: "شمس", wolke: "غيمة", lineal: "مسطرة", boot: "قارب", biene: "نحلة", stift: "قلم", heft: "دفتر", schere: "مقص", buch: "كتاب", eis: "بوظة", auto: "سيارة", maus: "فأر", herz: "قلب", stern: "نجمة", banane: "موزة", moehre: "جزرة", blume: "زهرة", muetze: "قبعة", ballon: "بالون" }
};
const NAT_TPL = {
  en: { or: " or ", q: (l, L) => `${l} – which one starts with ${L}?`, ok: (w, L) => `${w} starts with ${L}!`, ask: L => `What starts with ${L}?`, an: "First sounds", sil: (w, n) => `${w} – ${["", "one syllable", "two syllables", "three syllables"][n]}!` },
  fr: { or: " ou ", q: (l, L) => `${l} – lequel commence par ${L} ?`, ok: (w, L) => `${w} commence par ${L} !`, ask: L => `Qu'est-ce qui commence par ${L} ?`, an: "Sons du début", sil: (w, n) => `${w} – ${["", "une syllabe", "deux syllabes", "trois syllabes"][n]} !` },
  es: { or: " o ", q: (l, L) => `${l}: ¿cuál empieza por ${L}?`, ok: (w, L) => `¡${w} empieza por ${L}!`, ask: L => `¿Qué empieza por ${L}?`, an: "Sonidos iniciales", sil: (w, n) => `¡${w}: ${["", "una sílaba", "dos sílabas", "tres sílabas"][n]}!` },
  ar: { or: " أو ", q: (l, L) => `${l} – أيّها يبدأ بحرف ${L}؟`, ok: (w, L) => `«${w}» تبدأ بحرف ${L}!`, ask: L => `ما الذي يبدأ بحرف ${L}؟`, an: "الأصوات الأولى", sil: (w, n) => `${w} – ${["", "مقطع واحد", "مقطعان", "ثلاثة مقاطع"][n]}!` }
};
const nat = s => { if (typeof TRV !== "undefined") TRV.add(String(s).trim()); return s; };   /* already in the child's language */
const first = w => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "")[0].toUpperCase();
const firstAr = w => w.replace(/^[أإآ]/, "ا")[0];
function anlautNat(L, r) {
  const W = NATW[LANG], C = NAT_TPL[LANG]; if (!W || !C) return null;
  const f = LANG === "ar" ? firstAr : first, keys = Object.keys(W), hits = keys.filter(k => f(W[k]) === L);
  if (!hits.length) return null;
  const ok = pickR(r, hits), others = shufR(r, keys.filter(k => f(W[k]) !== L)).slice(0, 2), opts = shufR(r, [ok, ...others]);
  const list = opts.map(k => W[k]); const ls = list.slice(0, -1).join(LANG === "ar" ? "، " : ", ") + C.or + list[list.length - 1];
  return step(nat(C.q(ls, L)), c => chooseEng(c, opts.map(k => ({ html: obj(k), ok: k === ok })), { cls: "pics", line: nat(C.ok(W[ok], L)) }));
}
function anlautStep(L, r) {
  if (LANG !== "de") return LANG === "ar" ? null : anlautNat(L, r);
  const ok = ANLAUT[L]; if (!ok || L === "O" || L === "Z") return null;
  const others = shufR(r, Object.entries(ANLAUT).filter(([k, v]) => k !== L && v[0].toUpperCase() !== L && k !== "O" && k !== "Z").map(e => e[1])).slice(0, 2);
  const opts = shufR(r, [ok, ...others]);
  return step(`${opts.map(k => WORT[k]).join(", ").replace(/, ([^,]*)$/, " oder $1")} – was fängt mit ${L} an?`, c => chooseEng(c, opts.map(k => ({ html: obj(k), ok: k === ok })), { cls: "pics", line: `${WORT[ok]} fängt mit ${L} an!` }));
}
function bABC() {
  const r = rng(303), P = [];
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach((L, i) => {
    const l = L.toLowerCase(), an = anlautStep(L, r);
    P.push({ t: `${L} und ${l}`, lv: HD.glyph[L].verse, say: `${L}: ${HD.glyph[L].verse}. Start an meiner Locke!`, run: chain(glyphPage(L), step(`Und das kleine ${l}: ${HD.glyph[l].verse}.`, glyphPage(l)), ...(an ? [an] : [])) });
    if (i === 9 || i === 20) P.push({ t: "Hoppla! Spiegel-Buchstaben", lv: "Hoppla-Seite", say: "Quiek! Ich hab Buchstaben geschrieben – manche sind gespiegelt. Zeig mir die falschen!", run: ctx => chooseEng(ctx, hopplaGlyphs(i === 9 ? "BCDEFGJKL" : "NPQRSZEFJ", "BCDEFGJKLNPQRSZ", r), { multi: true, cls: "glyphs", line: "Danke! Du bist mein Lehrer!" }) });
  });
  return P;
}
const MAZE_SAY = ["Quiek! Ich hab mich verlaufen! Wo ist mein Hügel-Zuhause?", "Oh nein, schon wieder verlaufen! Hilfst du mir?", "Erst mit dem Finger den Weg suchen – dann zieh mich nach Hause!", "Sag laut: links, rechts, oben, unten – und zieh mich mit!", "Unterwegs liegen Nüsse! Sammelst du sie alle ein?"];
function bMazes() {
  const S_ = [[4, 3], [5, 4], [6, 4], [6, 5], [7, 5], [8, 5], [8, 6], [9, 6], [10, 6], [10, 7], [11, 7], [12, 8]];
  return S_.map(([c, rr], i) => ({ t: `Labyrinth ${i + 1}`, lv: i < 4 ? "leicht" : i < 8 ? "mittel" : "knifflig", say: MAZE_SAY[i >= 6 ? 4 : i % 4], run: ctx => mazeEng(ctx, c, rr, 400 + i, { nuts: i >= 6 ? 2 + (i > 9) : 0 }) }));
}
function bVorschul() {
  const r = rng(505), sw = k => HD.schwung.find(s => s.kind === k), P = [];
  ["welle", "zickzack", "schlaufe"].forEach(k => P.push(bSchwung([sw(k)])[0]));
  [1, 2, 3].forEach(n => P.push({ t: `Die ${n}`, lv: "Zahlen", say: `Die ${ZAHL[n]}: ${HD.glyph[String(n)].verse}.`, run: chain(glyphPage(String(n)), step(`Gib mir ${n === 1 ? "eine Nuss" : ZAHL[n] + " Nüsse"}!`, c => feedEng(c, n, r, { pick: false }))) }));
  ["A", "B", "M"].forEach(L => P.push({ t: `Das ${L}`, lv: HD.glyph[L].verse, say: `${L}: ${HD.glyph[L].verse}.`, run: chain(glyphPage(L), ...[anlautStep(L, r)].filter(Boolean)) }));
  [[5, 4], [6, 5], [8, 5]].forEach(([c, rr], i) => P.push({ t: `Labyrinth ${i + 1}`, lv: "Reise nach Hause", say: MAZE_SAY[i], run: ctx => mazeEng(ctx, c, rr, 520 + i, { nuts: i }) }));
  return [P[0], P[3], P[6], P[9], P[1], P[4], P[7], P[10], P[2], P[5], P[8], P[11]];
}
/* Malbücher: Linas Mal-Rezept (trace the thing from Buntelo's moves) – then the scene is alive: colour it */
function recipeStep(rec) {
  return c => {
    const strokes = [], labels = [];
    rec.forEach(([lab, ss]) => ss.forEach(s => { strokes.push(s.map(([x, y]) => [180 + x * 340, 20 + (1 - y) * 340])); labels.push(lab); }));
    const lab = el("div", { class: "verse" }, `<b>Linas Mal-Rezept:</b> ${rec.map(r_ => r_[0]).join(" · ")}`);
    c.box.append(lab);
    traceEng(c, strokes, { vb: [700, 380], tol: 22, quiet: true, onStroke: i => { if (labels[i + 1] && labels[i + 1] !== labels[i]) say(T(labels[i + 1])); } });
  };
}
function bMal(bk) {
  if (bk === "mama") return HD.mama.map(m => ({ t: m.t, say: m.v1 + " Rate mal: " + m.hint, run: chain(step("", c => { c.box.innerHTML = `<div class="hriddle"><div class="rface">${bigFace(bfH(1.1), .1, 1)}<span class="rq">?</span></div><p>„${m.hint}“</p><button class="big">👀 Umblättern!</button></div>`; c.box.querySelector("button").onclick = () => { fx("ptui"); c.done(); }; }),
    step(m.v2, c => colourEng(c, IMG(m.img), { need: 5 }))) }));
  return HD.mal[bk].map(s => ({ t: s.t, lv: "Male " + s.o, say: s.v1, run: chain(recipeStep(s.rec), step(s.v2 + " Was du malst, wird lebendig – mal es bunt!", c => colourEng(c, IMG(s.img), { need: 5, alive: s.lina || "Was du malst, wird lebendig!" }))) }));
}
/* Scherenführerschein: the scissors are Buntelo's mouth */
function cutStrokes(e, r) {
  const out = [], W = 700, Hh = 400, sch = k => HD.schwung.find(s => s.kind === k).rows[0];
  const rows = (n, f) => { for (let i = 0; i < n; i++) out.push(f(40 + (i + .5) * (320 / n), i)); };
  const shape = (pts, cx, cy, s) => { const q = pts.map(([x, y]) => [cx + x * s, cy - y * s]); q.push(q[0]); return q; };
  switch (e.k) {
    case "fringe": for (let i = 0; i < e.n; i++) { const x = 60 + i * (580 / (e.n - 1)); out.push([[x, 392], [x, 392 - e.L * 70]]); } break;
    case "straight": case "stops": rows(e.n, y => [[8, y], [692, y]]); break;
    case "diag": rows(e.n, y => [[8, y - 40], [692, y + 40]]); break;
    case "corner": for (let i = 0; i < e.n; i++) out.push([[8, 60 + i * 90], [480 - i * 60, 60 + i * 90], [480 - i * 60, 392]]); break;
    case "pat": rows(e.n, y => sch(e.p).map(([x, yy]) => [50 + x, y - yy * (e.small ? .3 : .45)])); break;
    case "mix": ["zickzack", "welle", "bogen", "treppe"].forEach((p, i) => out.push(sch(p).map(([x, yy]) => [50 + x, 70 + i * 85 - yy * .4]))); break;
    case "spiral": { const q = []; for (let t = 0; t <= 1; t += .004) { const a = t * Math.PI * 6, rr = 170 * (1 - t) + 8; q.push([350 + rr * Math.cos(a), 200 + rr * Math.sin(a) * .95]); } out.push([[8, 200], ...q]); break; }
    case "spiral2": [180, 520].forEach(cx => { const q = []; for (let t = 0; t <= 1; t += .006) { const a = t * Math.PI * 4, rr = 120 * (1 - t) + 6; q.push([cx + rr * Math.cos(a), 200 + rr * Math.sin(a)]); } out.push(q); }); break;
    case "shapes": e.s.forEach((s, i) => { const cx = 700 / (e.s.length + 1) * (i + 1), cy = 200, R = Math.min(140, 280 / e.s.length + 40);
      const poly = { kreis: Array.from({ length: 48 }, (_, k) => [Math.cos(k / 48 * 6.283), Math.sin(k / 48 * 6.283)]), quadrat: [[-.8, -.8], [.8, -.8], [.8, .8], [-.8, .8]], dreieck: [[0, .9], [.9, -.7], [-.9, -.7]],
        stern: Array.from({ length: 10 }, (_, k) => { const a = Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? .42 : 1; return [rr * Math.cos(a), rr * Math.sin(a)]; }),
        wolke: Array.from({ length: 60 }, (_, k) => { const a = k / 60 * 6.283; const rr = .75 + .13 * Math.abs(Math.sin(a * 3.5)); return [rr * Math.cos(a) * 1.25, rr * Math.sin(a) * .8]; }) }[s];
      out.push(shape(poly, cx, cy, R * (s === "kreis" ? .55 : .7))); }); break;
    case "objects": e.s.forEach((s, i) => { const k = s === "blume" ? "tulpe" : s; out.push(shape(HD.dots[k].d, 200 + i * 300, 200, 140)); }); break;
    case "licence": out.push([[110, 60], [590, 60], [590, 340], [110, 340], [110, 60]]); break;
  }
  return out;
}
function bSchere() {
  const r = rng(909), LV = ["", "Stufe 1 · Schnipp", "Stufe 2 · lange Wege", "Stufe 3 · Kurven und Zacken", "Stufe 4 · Locken und Formen", "Stufe 5 · Was du ausschneidest, wird lebendig"];
  const papers = ["#ffd6e0", "#d8f0ff", "#fff1b8", "#dff5d8", "#efe0ff"];
  return HD.schere.map((e, i) => ({ t: e.t, lv: LV[e.lv], say: e.say, run: ctx => {
    if (!LIVE) ctx.box.insertAdjacentHTML("beforeend", `<div class="scene-pose small">${poseImg(e.img)}</div>`);
    const col = papers[i % papers.length];
    const bg = `<defs><pattern id="pp${i}" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="3" fill="#ffffff99"/></pattern></defs><rect x="4" y="4" width="692" height="392" rx="6" fill="${col}"/><rect x="4" y="4" width="692" height="392" rx="6" fill="url(#pp${i})"/>`;
    const closed = ["shapes", "objects", "licence"].includes(e.k);
    traceEng(ctx, cutStrokes(e, r), { vb: [700, 400], tol: [0, 30, 25, 22, 20, 18][e.lv], mode: "schere", bg, quiet: e.k === "fringe",
      onStroke: (k, svg) => { if (closed) { const p = svg.querySelectorAll(".st")[k].querySelector(".guide"); const art = LIVE && ({ kreis: "ball", quadrat: "geschenk", stern: "stern", herz: "herz", blume: "tulpe", nuss: "nuss", ballon: "ballon", sonne: "sonne", krone: "krone", wolke: "wolke" })[(e.s || [])[k]];
      if (art) { const bb = p.getBBox(), z = Math.max(bb.width, bb.height) * 1.12; svg.insertBefore(svgEl("image", { href: PAINTED[art], x: bb.x + bb.width / 2 - z / 2, y: bb.y + bb.height / 2 - z / 2, width: z, height: z, class: "cutout wow2" }), svg.querySelector(".marks")); return; }
      const f = svgEl("path", { d: p.getAttribute("d") + "Z", class: "cutout", fill: pickR(r, ["#e53935", "#ffcf2e", "#3d9be9", "#4caf50", "#f06ba8", "#ff8a1f"]) }); svg.insertBefore(f, svg.querySelector(".marks")); } } });
  } }));
}
function bZahlen10() {
  const r = rng(1010), P = [];
  for (let n = 1; n <= 10; n++) P.push({ t: n === 1 ? "Eine Nuss für Buntelo" : `${ZAHL_GR(n)} Nüsse für Buntelo`, lv: "Backen-Zählen", say: `Quiek, ich hab Hunger! Gib mir ${n === 1 ? "eine Nuss" : ZAHL[n] + " Nüsse"} – eine nach der anderen. Zähl laut mit!`, run: ctx => feedEng(ctx, n, r, { pick: n > 1 }) });
  const groups = n => shufR(r, [n, n + 1 > 6 ? n - 2 : n + 1, n > 2 ? n - 1 : n + 2]).map(v => ({ html: `<div class="grp">${nutsRow(v)}</div>`, ok: v === n }));
  [[3, 3], [5, 7], [4, 11]].forEach(([n, at]) => P.splice(at, 0, { t: `Wo sind ${ZAHL[n]}?`, lv: "Locken-Kreis", say: `Wo liegen genau ${ZAHL[n]} Nüsse? Mach meine Locke drum – tipp drauf!`, run: ctx => chooseEng(ctx, groups(n), { cls: "groups", line: `Ja, da sind ${ZAHL[n]}!` }) }));
  [[3, 5], [6, 4]].forEach(([a, b]) => P.push({ t: "Volle Backen", lv: "Vergleichen", say: "Welche Backe ist voller? Tipp drauf!", run: ctx => { ctx.box.insertAdjacentHTML("beforeend", cheeks(a, b, "cmp")); const sides = [...ctx.box.querySelectorAll(".chk")]; sides.forEach((x, k) => x.dataset.ok = (k === 0 ? a > b : b > a) ? 1 : 0); sides.forEach((s, k) => s.onclick = () => { if ((k === 0 ? a : b) > (k === 0 ? b : a)) { s.classList.add("right"); ctx.done({ line: `Ja! In dieser Backe sind ${ZAHL[Math.max(a, b)]}.` }); } else { s.classList.add("shake"); fx("no"); buntelo(z => z.no()); setTimeout(() => s.classList.remove("shake"), 500); } }); } }));
  P.push({ t: "Hoppla! Buntelo hat sich verzählt", lv: "Hoppla-Seite", say: "Quiek! Das sind fünf Nüsse! … Oder? Zähl nach und tipp auf die richtige Zahl.", run: ctx => chooseEng(ctx, numTiles(r, 4, 1, 10), { top: nutsRow(4), line: "Stimmt, es sind vier! Danke!" }) });
  P.push({ t: "Zauberbild bis 10", lv: "Punkt zu Punkt", say: "Verbinde eins bis zehn – was wird lebendig?", run: ctx => dotsEng(ctx, "stern") });
  return P;
}
function bOster() {
  const r = rng(1212), P = [];
  const muster = () => { const a = shufR(r, PATS).slice(0, 2 + (r() < .5)), row = Array.from({ length: 6 }, (_, k) => a[k % a.length]), ans = a[6 % a.length];
    return ctx => chooseEng(ctx, shufR(r, [ans, ...shufR(r, PATS.filter(p => p !== ans)).slice(0, 2)]).map(p => ({ html: eggSVG(p, EGGCOL[p], 60), ok: p === ans })), { top: `<div class="eggrow">${row.map(p => eggSVG(p, EGGCOL[p], 46)).join("")}<span class="qm">?</span></div>`, cls: "eggs", line: "Das Muster geht weiter!" }); };
  const zaehlen = () => { const pat = pickR(r, PATS), n = 3 + Math.floor(r() * 5), all = shufR(r, [...Array(n).fill(pat), ...Array.from({ length: 10 - n }, () => pickR(r, PATS.filter(p => p !== pat)))]);
    return ctx => chooseEng(ctx, numTiles(r, n, 1, 10), { top: `<div class="eggfield">${all.map(p => `<span style="transform:rotate(${Math.floor(r() * 40 - 20)}deg)">${eggSVG(p, EGGCOL[p], 44)}</span>`).join("")}</div><p>Wie viele ${{ streifen: "Streifen", punkte: "Punkte", zickzack: "Zickzack", locke: "Locken", wellen: "Wellen", karo: "Karo" }[pat]}-Eier findest du? ${eggSVG(pat, EGGCOL[pat], 30)}</p>`, line: `Richtig, ${ZAHL[n]}!` }); };
  const anders = () => { const a = pickR(r, PATS), b = pickR(r, PATS.filter(p => p !== a)), k = Math.floor(r() * 5);
    return ctx => chooseEng(ctx, Array.from({ length: 5 }, (_, i) => ({ html: eggSVG(i === k ? b : a, EGGCOL[i === k ? b : a], 60), ok: i === k })), { cls: "eggs", line: "Das Ei ist anders!" }); };
  P.push({ t: "Weg zum ersten Ei", lv: "Labyrinth", say: "Quiek! Hinter dem Busch liegt ein Ei. Zieh mich hin!", run: ctx => mazeEng(ctx, 5, 4, 1201, { goal: "ei" }) });
  P.push({ t: "Gleiche Eier", lv: "Paare finden", say: "Immer zwei Eier sind gleich. Dreh zwei Karten um – findest du die Paare?", run: ctx => pairsEng(ctx, 3, r) });
  P.push({ t: "Eier-Muster", lv: "Muster", say: "Wie geht das Muster weiter? Tipp auf das richtige Ei!", run: muster() });
  P.push({ t: "Eier zählen", lv: "Zählen", say: "Ich hab die Eier überall verstreut! Zähl die gleichen.", run: zaehlen() });
  P.push({ t: "Welches Ei ist anders?", lv: "Genau hinschauen", say: "Ein Ei passt nicht dazu. Welches?", run: anders() });
  P.push({ t: "Eier-Sudoku", lv: "Knobeln", say: "In jeder Reihe darf jedes Ei nur einmal sein. Schaffst du das?", run: ctx => sudokuEng(ctx, 4, r) });
  P.push({ t: "Volle Oster-Backen", lv: "Vergleichen", say: "In welcher Backe hab ich mehr Eier versteckt?", run: ctx => { const a = 2 + Math.floor(r() * 3), b = a + 2; ctx.box.insertAdjacentHTML("beforeend", `<div class="cheeks cmp"><div class="chk l">${Array.from({ length: a }, () => eggSVG("locke", "#ffcf2e", 30)).join("")}</div><div class="cface">${bigFace(bfH(.95), a * .13, b * .13)}</div><div class="chk r">${Array.from({ length: b }, () => eggSVG("punkte", "#f06ba8", 30)).join("")}</div></div>`); const s = ctx.box.querySelectorAll(".chk"); s[1].dataset.ok = 1; s[1].onclick = () => { s[1].classList.add("right"); ctx.done({ line: "Ja, rechts sind mehr!" }); }; s[0].onclick = () => { fx("no"); s[0].classList.add("shake"); setTimeout(() => s[0].classList.remove("shake"), 500); }; } });
  P.push({ t: "Weg durch den Garten", lv: "Labyrinth", say: "Das nächste Ei liegt weit weg. Hilfst du mir?", run: ctx => mazeEng(ctx, 7, 5, 1202, { goal: "ei", nuts: 1 }) });
  P.push({ t: "Noch mehr Paare", lv: "Paare finden", say: "Jetzt sind es mehr Karten. Merk dir gut, wo welches Ei liegt!", run: ctx => pairsEng(ctx, 5, r) });
  P.push({ t: "Muster-Profi", lv: "Muster", say: "Ein schwereres Muster! Wie geht es weiter?", run: muster() });
  P.push({ t: "Zählen im Gras", lv: "Zählen", say: "Zähl noch einmal – ganz genau!", run: zaehlen() });
  P.push({ t: "Schon wieder anders!", lv: "Genau hinschauen", say: "Hihi, ich hab noch ein falsches Ei dazugelegt. Findest du es?", run: anders() });
  P.push({ t: "Großes Eier-Sudoku", lv: "Knobeln", say: "Das große Sudoku! Jedes Ei einmal in jeder Reihe und Spalte.", run: ctx => sudokuEng(ctx, 7, r) });
  P.push({ t: "Das letzte Ei", lv: "Labyrinth", say: "Das allerletzte Ei – mein Locken-Ei! Bring mich hin!", run: ctx => mazeEng(ctx, 9, 6, 1203, { goal: "ei", nuts: 2 }) });
  return P;
}
function bPunkte() {
  const r = rng(1313), STF = { 10: "Stufe 1 · bis 10", 15: "Stufe 2 · bis 15", 20: "Stufe 3 · bis 20" };
  return HD.dotPlan.map(([key, n, miss], i) => { const D = HD.dots[key]; return { t: miss ? "Hoppla! Zahlen vergessen" : `Zauberbild ${i + 1}`, lv: STF[n] || "Stufe 4 · Profi", say: miss ? "Quiek! Ich war so schnell, da habe ich Zahlen vergessen. Verbinde – und wo ein Fragezeichen ist, sag mir die Zahl!" : `Erst raten: ${D.hint} ${D.voice || "Dann verbinde die Punkte – Start an meiner Locke!"}`, run: ctx => dotsEng(ctx, key, { missing: miss || 0, seed: 50 + i }) }; });
}
function bBacke() {
  const r = rng(1414), keys = HD.backe.map(b => b.key), HINT = { ball: "Er ist rund und hüpft: hopp, hopp!" };
  return HD.backe.map(b => ({ t: "Was ist in meiner Backe?", lv: "Raten – Ptuh! – Malen", say: `Quiek! Rate mal! „${b.hint || HINT[b.key]}“`, run: chain(
    c => { const opts = shufR(r, [b.key, ...shufR(r, keys.filter(k => k !== b.key)).slice(0, 2)]);
      c.box.innerHTML = `<div class="hriddle"><div class="rface xl">${bigFace(bfH(.88), .1, 1.1)}<span class="rq">?</span></div></div>`;
      chooseEng(c, opts.map(k => ({ html: PAINTED[k] ? obj(k) : `<img src="${IMG("img/hefte/backe/" + k + ".webp")}" alt="">`, ok: k === b.key })), { cls: "pics", line: "Ptuh!", top0: 1 }); if (LIVE) c.box.querySelectorAll('[data-ok="1"]').forEach(x => x.addEventListener("click", () => buntelo(z => { z.spit(); z.cheeks(.05, .05); fx("ptui"); HL.burst(...HL.at(z.el), "stern", 12); }))); },
    step(b.voice, c => colourEng(c, IMG("img/hefte/backe/" + b.key + ".webp"), { need: 2 }))) }));
}
function bMandala() {
  return HD.mandala.map((m, i) => ({ t: `${i + 1}. ${m.name}`, lv: ["", "Stufe 1 · leicht", "Stufe 2 · mittel", "Stufe 3 · schwer", "Stufe 4 · knifflig"][m.level], say: "Quiek! Wo hab ich genascht? Such zuerst die Krümel – und tipp drauf!", run: ctx => {
    ctx.box.dataset.gap = [.5 + m.gx * .5, .5 - m.gy * .5].join(",");
    colourEng(ctx, IMG(`img/hefte/mandala/m${String(i + 1).padStart(2, "0")}.webp`), { need: 6, alive: "Dein Zauberkreis dreht sich!", gate: (x, y) => {
      const gx = .5 + m.gx * .5, gy = .5 - m.gy * .5;
      if (Math.hypot(x - gx, y - gy) < Math.max(.06, m.gr * .5)) { const w = ctx.box.querySelector(".cwrap"); w.insertAdjacentHTML("beforeend", `<i class="gapring" style="left:${gx * 100}%;top:${gy * 100}%"></i>`); fx("ok"); say(T("Gefunden! Da hab ich genascht. Jetzt mal den Zauberkreis bunt!")); return true; }
      fx("no"); say(T("Hier nicht. Such die Krümel!")); return false; } });
  } }));
}
const tuete = (v, w = 70) => `<svg viewBox="0 0 100 140" width="${w}"><path d="M20 30L50 134 80 30z" fill="${["#e53935", "#3d9be9", "#4caf50", "#8e4fd6"][v[0]]}" stroke="#3a2a55" stroke-width="5" stroke-linejoin="round"/><path d="M14 30q36-14 72 0" fill="${["#ffcf2e", "#f06ba8", "#fff"][v[1]]}" stroke="#3a2a55" stroke-width="5"/>${v[2] ? CURL_SVG(56, 22, 1.2) : `<circle cx="50" cy="16" r="9" fill="#ffcf2e" stroke="#3a2a55" stroke-width="4"/>`}${[0, 1].map(k => v[3] ? `<circle cx="${42 + k * 16}" cy="${64 + k * 18}" r="5" fill="#fff"/>` : `<path d="M${38 + k * 14} ${60 + k * 18}l8 4" stroke="#fff" stroke-width="5"/>`).join("")}</svg>`;
function bSchule() {
  const r = rng(1818), P = [], SCH = ["stift", "heft", "lineal", "radierer", "brotdose", "flasche", "buch", "schere", "kleber"], NOT = ["ball", "krone", "boot", "fisch", "tulpe", "drachen", "auto", "eis", "mond"];
  const ranzen = () => { const items = shufR(r, [...shufR(r, SCH).slice(0, 5), "nuss", pickR(r, NOT)]); return ctx => chooseEng(ctx, items.map(k => ({ html: obj(k), ok: k === "nuss" || NOT.includes(k) })), { multi: true, cls: "pics", top: "Was gehört NICHT in den Ranzen? Tipp auf alles, was raus muss!", line: "Danke! Jetzt ist mein Ranzen richtig gepackt." }); };
  const silben = [["rakete", 3, "Ra-ke-te"], ["sonne", 2, "Son-ne"], ["ball", 1, "Ball"], ["tulpe", 2, "Tul-pe"], ["krone", 2, "Kro-ne"], ["mond", 1, "Mond"]];
  const SIL_NAT = { en: [["erdbeere", 3, "Straw-ber-ry"], ["apfel", 2, "Ap-ple"]], fr: [["pilz", 3, "Cham-pi-gnon"], ["moehre", 2, "Ca-rotte"]], es: [["rakete", 3, "Co-he-te"], ["mond", 2, "Lu-na"]], ar: [["fisch", 3, "سَ-مَ-كة"], ["rakete", 2, "صا-روخ"]] };
  if (SIL_NAT[LANG]) silben.splice(0, 2, ...SIL_NAT[LANG]);
  const silbe = ([k, n, w]) => ctx => { ctx.box.insertAdjacentHTML("beforeend", `<div class="silbe">${obj(k)}<button class="klatsch">👏 Klatsch!</button><span class="kz"></span></div>`); let c = 0; ctx.box.querySelector(".klatsch").onclick = () => { c++; fx("tap"); ctx.box.querySelector(".kz").textContent = "👏".repeat(c); if (c === n) setTimeout(() => chooseEng(ctx, [1, 2, 3].map(v => ({ html: `<span class="bign">${v}</span>`, ok: v === n })), { top: "Wie oft hast du geklatscht?", line: LANG === "de" ? `${w} – ${ZAHL[n]} ${n === 1 ? "Silbe" : "Silben"}!` : nat(NAT_TPL[LANG].sil(w, n)) }), 400); }; };
  const formen = () => { const F = ["kreis", "dreieck", "quadrat"], f = pickR(r, F), sh = { kreis: `<circle cx="50" cy="50" r="36"/>`, dreieck: `<path d="M50 12L88 84H12z"/>`, quadrat: `<rect x="16" y="16" width="68" height="68" rx="4"/>` }, cols = ["#e53935", "#ffcf2e", "#3d9be9", "#4caf50"];
    const items = shufR(r, [f, f, f, ...shufR(r, F.filter(x => x !== f)).concat(F.filter(x => x !== f))].slice(0, 7)); return ctx => chooseEng(ctx, items.map(x => ({ html: `<svg viewBox="0 0 100 100"><g fill="${pickR(r, cols)}" stroke="#3a2a55" stroke-width="6">${sh[x]}</g></svg>`, ok: x === f })), { multi: true, cls: "pics", top: `Tipp auf alle ${{ kreis: "Kreise", dreieck: "Dreiecke", quadrat: "Vierecke" }[f]}!`, line: "Alle gefunden!" }); };
  const gleich = () => { const model = [Math.floor(r() * 4), Math.floor(r() * 3), 1, Math.floor(r() * 2)], vs = [model, [model[0], model[1], 0, model[3]], [(model[0] + 1) % 4, model[1], 1, model[3]], [model[0], (model[1] + 1) % 3, 1, 1 - model[3]]];
    return ctx => chooseEng(ctx, shufR(r, vs.map((v, k) => ({ html: tuete(v), ok: k === 0 }))), { cls: "pics", top: `<div class="model">${tuete(model, 90)}<p>Das ist meine Schultüte – mit Locke oben drauf! Welche ist genau gleich?</p></div>`, line: "Ja, das ist meine!" }); };
  const ampel = c => { let red = true; const draw = () => { c.box.innerHTML = `<div class="ampel"><div class="am"><i class="${red ? "r on" : "r"}"></i><i class="${red ? "g" : "g on"}"></i></div>${LIVE ? bigFace(bfH(.95)) : poseImg("huepfen", "pose mid")}</div>`; const ch = el("div", { class: "chz pics" }); [["🧍 Stehen bleiben", red], ["🚶 Gehen", !red]].forEach(([t, ok]) => { const b = el("button", { class: "chb wide", "data-ok": ok ? 1 : 0 }, t); b.onclick = () => { if (ok) { fx("ok"); if (red) { say(T("Richtig, bei Rot bleibe ich stehen. Und jetzt?")); red = false; setTimeout(draw, 900); } else c.done({ line: "Bei Grün darf ich gehen. Danke!" }); } else { b.classList.add("shake"); fx("no"); buntelo(z => z.no()); say(T(red ? "Halt! Bei Rot bleibt man stehen!" : "Jetzt ist es grün – jetzt darfst du gehen!")); } }; ch.append(b); }); c.box.append(ch); }; draw(); };
  const lr = side => ctx => chooseEng(ctx, [0, 1].map(k => ({ html: `<div class="lrside">${k ? "▶" : "◀"}${nutH()}</div>`, ok: (k === 1) === (side === "rechts") })), { top: `Tipp auf die Nuss auf der ${side === "links" ? "LINKEN" : "RECHTEN"} Seite! Tipp: Die rechte Hand ist meistens die Malhand.`, line: `Genau, ${side}!` });
  const zaehl = () => { const k = pickR(r, ["stift", "radierer", "heft"]), n = 3 + Math.floor(r() * 6); return ctx => chooseEng(ctx, numTiles(r, n, 1, 10), { top: `<div class="eggfield">${Array.from({ length: n }, () => `<span style="transform:rotate(${Math.floor(r() * 40 - 20)}deg)">${obj(k)}</span>`).join("")}</div><p>Wie viele sind es?</p>`, line: `Genau ${ZAHL[n]}!` }); };
  const name = ctx => { const f = el("div", { class: "nameform" }, `<label>Wie heißt du? <input maxlength="8" value="${(S.kidName || "").replace(/"/g, "")}" placeholder="Dein Name"></label><button class="big">✏️ Schreiben!</button>`); ctx.box.append(f); f.querySelector("button").onclick = () => { const raw = f.querySelector("input").value.trim(), v = raw.toUpperCase().replace(/[À-ÿ]/g, ch => "ÄÖÜ".includes(ch) ? ch : ch.normalize("NFD")[0]).replace(/[^A-ZÄÖÜ ]/g, "");
      if (!v.trim() && /\p{L}/u.test(raw)) { S.kidName = raw.slice(0, 12); save(); f.remove(); ctx.box.insertAdjacentHTML("beforeend", `<div class="bigname" dir="auto">${raw.slice(0, 12).replace(/[<>&"]/g, "")}</div>`); ctx.done({ line: "Super! So schön geschrieben!" }); return; }
      if (!v.trim()) { say(T("Schreib zuerst deinen Namen in das Feld – ein Erwachsener hilft dir!")); return; } S.kidName = v; save(); f.remove(); glyphPage(v.replace(/Ä/g, "A").replace(/Ö/g, "O").replace(/Ü/g, "U").slice(0, 8))(ctx); say(T("Jetzt schreib deinen Namen – Buchstabe für Buchstabe!")); }; };
  P.push({ t: "Ranzen-Check", lv: "Schulsachen", say: "Quiek! Ich hab meinen Ranzen gepackt. Ist alles richtig?", run: ranzen() });
  const AL = LANG === "ar" ? ["ش", "ق"] : ["A", "M"], NC = NAT_TPL[LANG];
  const anPage = (L, ar) => LANG === "de" ? { t: `Anlaute: ${L}`, lv: "Anlaute", say: `Was fängt mit ${L} an?`, run: anlautStep(L, r).run } : { t: nat(`${NC.an}: ${L}`), lv: nat(NC.an), say: nat(NC.ask(L)), run: anlautNat(L, r).run };
  P.push(anPage(AL[0]));
  P.push({ t: "Silben klatschen", lv: "Silben", say: "Bun-te-lo – drei Silben! Klatsch das Wort in Silben.", run: silbe(silben[0]) });
  P.push({ t: "Formen", lv: "Formen", say: "In der Schule lernst du Formen. Findest du alle?", run: formen() });
  P.push({ t: "Bei Rot stehen", lv: "Schulweg", say: "Quiek! Da ist die Schule – schnell rüber! … Oder?", run: ampel });
  P.push({ t: "Gleiche Schultüte", lv: "Genau hinschauen", say: "Alle Schultüten sehen fast gleich aus. Welche ist meine?", run: gleich() });
  P.push({ t: "Links und rechts", lv: "Links – rechts", say: "Links oder rechts? Das verwechsle ich immer!", run: lr("rechts") });
  P.push({ t: "Schulsachen zählen", lv: "Zählen", say: "Wie viele Schulsachen liegen da?", run: zaehl() });
  P.push({ t: "Noch ein Ranzen-Check", lv: "Schulsachen", say: "Hihi, ich hab schon wieder etwas eingepackt …", run: ranzen() });
  P.push(anPage(AL[1]));
  P.push({ t: "Noch mehr Silben", lv: "Silben", say: "Klatsch mit mir!", run: silbe(silben[1]) });
  P.push({ t: "Links oder rechts?", lv: "Links – rechts", say: "Und jetzt die andere Seite!", run: lr("links") });
  P.push({ t: "Mein Name", lv: "Schreiben", say: "Ein Schulkind kann seinen Namen schreiben! Wie heißt du?", run: name });
  return P;
}
function bUhr() {
  const r = rng(2020), P = [], ST = [[[3, 0], [7, 0], [11, 0]], [[2, 30], [8, 30], [5, 30]], [[4, 15], [9, 45], [6, 15]], [[10, 10], [1, 25], [7, 50]]], STEP = [60, 30, 15, 5], NAME = ["volle Stunden", "halb", "Viertel", "5 Minuten"];
  ST.forEach((ts, s) => {
    ts.slice(0, 2).forEach(([h, m], k) => { const opts = shufR(r, [[h, m], [h % 12 + 1, m], s ? [h, (m + 30) % 60] : [(h + 5) % 12 + 1, m]]);
      P.push({ t: "Wie spät ist es?", lv: `Stufe ${s + 1} · ${NAME[s]}`, say: s === 0 && k === 0 ? "Die Nuss zeigt die Stunde, die Locke die Minuten. Steht die Locke oben, ist es eine volle Stunde. Wie spät ist es?" : "Wie spät ist es? Schau zuerst auf die Nuss!", run: ctx => chooseEng(ctx, opts.map(([a, b]) => ({ html: `<span class="zeit">${zeitWort(a, b)}</span>`, ok: a === h && b === m })), { top: clockSVG(h, m), line: `Es ist ${zeitWort(h, m)}.` }) }); });
    const [h, m] = ts[2]; P.push({ t: "Stell die Uhr", lv: `Stufe ${s + 1} · ${NAME[s]}`, say: `Dreh die Zeiger: Es soll ${zeitWort(h, m)} sein. Die Locke ist lang, die Nuss ist kurz.`, run: ctx => clockSet(ctx, h, m, STEP[s] === 60 ? 30 : STEP[s]) });
  });
  HD.uhrTag.slice(0, 5).forEach(([h, m, kid, bunt], i) => P.splice(3 + i * 3, 0, { t: "Buntelos verdrehter Tag", lv: "Dein Tag – Buntelos Tag", say: `${kid} ${bunt}`, run: ctx => { ctx.box.insertAdjacentHTML("beforeend", `<div class="htag"><div><b>Du</b><p>${kid}</p></div><div><b>Buntelo</b><p>${bunt}</p></div></div>`); clockSet(ctx, h, m, 30); } }));
  return P;
}
function bRechnen() {
  const r = rng(2121), P = [];
  [[3, 2], [4, 3], [5, 4]].forEach(([a, b], i) => P.push({ t: "Mampf-Plus", lv: "Plus", say: i ? "Mampf-Plus! Noch mehr Nüsse in die Backe!" : "Plus heißt: Ich stopfe noch mehr Nüsse in meine Backe. Mampf! Gib mir die Nüsse.", run: ctx => plusEng(ctx, a, b, r) }));
  [[5, 2], [7, 3], [8, 5]].forEach(([a, b], i) => P.push({ t: "Ptui-Minus", lv: "Minus", say: i ? "Ptui-Minus! Ich spucke wieder welche aus." : "Minus heißt: Ich spucke Nüsse aus. Ptui! Tipp auf die Nüsse, die rausfliegen.", run: ctx => minusEng(ctx, a, b, r) }));
  [[6, 2], [8, 5]].forEach(([n, a]) => P.push({ t: `Backen-Haus der ${n}`, lv: "Zerlegen", say: `In meinen Backen sind zusammen ${ZAHL[n]} Nüsse. Links sind ${ZAHL[a]}. Wie viele sind rechts?`, run: ctx => chooseEng(ctx, numTiles(r, n - a, 0, 10), { top: `<div class="haus"><div class="dach">${n}</div>${cheeks(a, 0)}</div>`, line: `${a} und ${n - a} sind ${n}!` }) }));
  [[2, 3], [4, 4]].forEach(([s, k]) => P.push({ t: "Locken-Hüpfer", lv: "Zahlenstrahl", say: `Ich stehe auf der ${ZAHL[s]} und hüpfe ${ZAHL[k]}-mal. Tipp, und ich hüpfe! Wo lande ich?`, run: ctx => { const w = el("div", { class: "hupf" }, `<div class="stones">${Array.from({ length: 11 }, (_, i) => `<span class="${i === s ? "here" : ""}">${i}</span>`).join("")}</div><button class="big">${LIVE ? "" : "🐹 "}Hüpf!</button>`); ctx.box.append(w); let pos = s, c = 0; const ste = [...w.querySelectorAll(".stones span")];
    const wk = LIVE ? (w.classList.add("hl-solo"), HL.walker(w, ([p]) => { const a = ste[Math.floor(p)].getBoundingClientRect(), b = ste[Math.min(10, Math.ceil(p))].getBoundingClientRect(), q = p % 1; return [a.left + a.width / 2 + (b.left - a.left) * q, a.top + a.height * .22 + (b.top - a.top) * q, bfH(.55)]; }, [s, 0], { ms: .42, arc: .5 })) : null; w.querySelector("button").onclick = () => { if (c >= k) return; c++; pos++; fx("tap"); if (wk) wk.to([pos, 0]); w.querySelectorAll(".stones span").forEach((x, i) => x.classList.toggle("here", i === pos)); w.querySelectorAll(".stones span")[pos].classList.add("hop"); if (c === k) setTimeout(() => chooseEng(ctx, numTiles(r, s + k, 0, 10), { top: `${s} + ${k} = ?`, line: `${s} plus ${k} ist ${s + k}!` }), 500); }; } }));
  [3, 6].forEach(a => P.push({ t: "Der Zehner-Sack", lv: "Bis 10 ergänzen", say: `Mein Wintersack hat Platz für genau zehn Nüsse. Wie viele fehlen noch?`, run: ctx => chooseEng(ctx, numTiles(r, 10 - a, 0, 10), { top: `<div class="sack">${Array.from({ length: 10 }, (_, i) => `<span class="${i < a ? "f" : "e"}">${i < a ? nutH() : ""}</span>`).join("")}</div>`, line: `${a} und ${10 - a} sind zehn!` }) }));
  HD.rechenGesch.slice(0, 4).forEach(([txt, op, a, b]) => { const res = op === "+" ? a + b : a - b; P.push({ t: "Rechengeschichte", lv: op === "+" ? "Plus" : "Minus", say: txt + " Wie viele sind es jetzt?", run: ctx => chooseEng(ctx, numTiles(r, res, 0, 10), { top: `<div class="gesch"><p>${txt}</p><b>${a} ${op} ${b} = ?</b></div>`, line: `${a} ${op === "+" ? "plus" : "minus"} ${b} ist ${res}!` }) }); });
  P.push({ t: "Hoppla! Buntelo rechnet", lv: "Hoppla-Seite", say: "Quiek! Ich hab gerechnet – aber eine Aufgabe ist falsch. Findest du sie?", run: ctx => { const tasks = [[2, "+", 3, 5], [7, "–", 2, 5], [4, "+", 4, 9], [6, "–", 3, 3]]; chooseEng(ctx, tasks.map(([a, o, b, res]) => ({ html: `<span class="zeit">${a} ${o} ${b} = ${res}</span>`, ok: (o === "+" ? a + b : a - b) !== res })), { line: "Stimmt! 4 plus 4 ist 8. Danke!" }); } });
  return P;
}

/* ======================= look ======================= */
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.regal{margin:10px 0 34px;padding:18px 16px 8px;border-radius:30px;background:linear-gradient(#8a5a36,#6e4526);box-shadow:0 8px 0 #4a2e18,inset 0 3px 0 #ffffff30;color:#fff}
.rhead{display:flex;align-items:center;gap:14px;margin:0 6px 10px}.rhead img{width:74px;filter:drop-shadow(0 4px 0 #0003);animation:bob 2.6s ease-in-out infinite}
.rhead h2{margin:0;font-size:clamp(22px,3vw,30px);text-shadow:0 3px 0 #0004}.rhead p{margin:2px 0 0;opacity:.92;font-weight:600}
@keyframes bob{50%{transform:translateY(-6px) rotate(-3deg)}}
.shelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:22px 14px;padding:12px 10px 26px;perspective:900px}
.rbook:before{content:"";position:absolute;left:-16px;right:-16px;bottom:-15px;height:13px;background:#5a3920;box-shadow:0 4px 0 #3f2714;z-index:-1}
.rbook{position:relative;z-index:0;padding:0;border:0;border-radius:6px 12px 12px 6px;background:#fff;box-shadow:-6px 0 0 color-mix(in srgb,var(--c) 70%,#000),0 10px 18px #0006;aspect-ratio:.77;overflow:visible;transform-origin:left center;transition:transform .35s cubic-bezier(.2,1.6,.4,1);animation:rbin .5s backwards calc(var(--i)*45ms)}
.bigname{font-size:64px;font-weight:800;color:var(--hc,#3a2a55);text-align:center;margin:18px 0;letter-spacing:2px}
.rbook .rb-t{position:absolute;left:5px;right:5px;bottom:6px;padding:3px 6px;border-radius:9px;background:#fffaf0ee;color:#3a2a55;font-weight:800;font-size:12px;line-height:1.2;text-align:center;box-shadow:0 2px 0 #0003;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rbook img{width:100%;height:100%;object-fit:cover;border-radius:4px 10px 10px 4px;display:block}
.rbook:hover{transform:translateY(-10px) rotate(-2deg)}.rbook.auf{transform:rotateY(-70deg) scale(1.1);transition:transform .38s ease-in}
.rbook.fin:after{content:"";position:absolute;inset:-4px;border-radius:10px 14px 14px 10px;box-shadow:0 0 0 4px #ffd84a,0 0 22px #ffd84a}
.rb-age{position:absolute;top:-8px;right:-6px;background:#fff;color:var(--c);font-size:12px;font-weight:900;padding:2px 7px;border-radius:10px;box-shadow:0 2px 0 #0002}
.rb-nuts{position:absolute;bottom:-10px;left:50%;translate:-50%;background:#3a2a55;color:#fff;font-size:12px;padding:2px 8px;border-radius:10px;white-space:nowrap}
.rb-fin{position:absolute;top:-12px;left:-10px;font-size:24px;color:#ffd84a;text-shadow:0 2px 0 #7a5a00}
@keyframes rbin{from{opacity:0;transform:translateY(30px) rotate(6deg)}}
#play.heft .titlebar h1{display:flex;align-items:center;gap:10px;font-size:clamp(18px,2.4vw,26px)}.hcov{height:46px;border-radius:4px;box-shadow:0 3px 8px #0003}
.hpass{display:flex;align-items:center;gap:8px;background:#fff;border-radius:22px;padding:4px 12px 4px 4px;box-shadow:0 4px 0 var(--line)}
.hp-face{position:relative;width:48px;height:48px}.hp-face img{width:100%}.ck{position:absolute;bottom:4px;width:16px;height:14px;border-radius:50%;background:#f7a35c;transform:scale(var(--f,.35));transition:transform .6s cubic-bezier(.2,2,.4,1)}.ck.l{left:2px}.ck.r{right:2px}
.hp-bar{width:clamp(60px,12vw,140px);height:12px;border-radius:8px;background:#f1e6d3;overflow:hidden}.hp-bar b{display:block;height:100%;background:linear-gradient(90deg,#c98a4b,#ffcf2e);transition:width .8s}.hp-n{font-size:14px;font-weight:900}
.hpage{position:relative;background:#fff;border-radius:26px;box-shadow:0 8px 0 var(--line),0 14px 30px #3a2a5512;padding:14px 16px 18px;border-top:8px solid var(--hc);transform-origin:left center}
.hpage.turnL{animation:turnL .45s ease-out}.hpage.turnR{animation:turnR .45s ease-out}
@keyframes turnL{from{opacity:0;transform:perspective(1200px) rotateY(18deg) translateX(40px)}}@keyframes turnR{from{opacity:0;transform:perspective(1200px) rotateY(-18deg) translateX(-40px)}}
.hph{display:flex;gap:12px;align-items:flex-start}.hp-bunt{flex:none;width:64px;height:64px;padding:0;border-radius:50%;background:#fff3df;border:3px solid #fff;animation:bob 3s ease-in-out infinite}
.hp-t{flex:1;min-width:0}.hp-t small{color:var(--hc);font-weight:900;font-size:13px}.hp-t h2{margin:0;font-size:clamp(20px,2.6vw,28px);line-height:1.15}.hp-say{margin:4px 0 0;font-weight:600;font-size:16px;color:#5b4a75}
.hp-ok{background:#fff3df;border-radius:14px;padding:4px 10px;font-size:14px;white-space:nowrap}
.hpb{position:relative;margin-top:10px;min-height:200px;display:flex;flex-direction:column;align-items:center;gap:10px;transition:opacity .3s}.hpb.step{opacity:.25}
.hfin{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:14px;animation:rbin .4s}
.pulse{animation:pulse 1.2s ease-in-out infinite}@keyframes pulse{50%{transform:scale(1.07)}}
.linab{display:flex;align-items:center;gap:10px;text-align:left;background:#fff6fb;border-color:#f6c6de;max-width:420px}.linab img{width:54px}.linab b{display:block;color:#c63376;font-size:14px}.linab span{font-size:15px;font-weight:600}
.hnav{display:flex;align-items:center;gap:8px;margin:14px 0 30px}.hn-arrow{flex:none;width:52px;height:52px;padding:0;border-radius:50%;font-size:20px}.hn-arrow:disabled{opacity:.3}
.hn-dots{flex:1;display:flex;gap:6px;overflow-x:auto;padding:6px 2px 10px;scrollbar-width:thin}.hn-dot{flex:none;min-width:38px;height:38px;padding:0 4px;border-radius:19px;font-size:14px;box-shadow:0 3px 0 var(--line)}.hn-dot.ok{background:#fff3df}.hn-dot.cur{outline:3px solid var(--hc)}
.flynut{position:fixed;width:44px;height:44px;z-index:99;transition:transform .9s cubic-bezier(.5,-.4,.6,1),opacity .9s;pointer-events:none}
.hsparks{position:absolute;left:50%;top:40%;pointer-events:none}.hsparks i{position:absolute;width:12px;height:12px;border-radius:50%;background:var(--hc);animation:spk 1.1s ease-out var(--d) forwards;opacity:0}.hsparks i:nth-child(3n){background:#ffcf2e}.hsparks i:nth-child(3n+1){background:#f06ba8}
@keyframes spk{0%{opacity:1;transform:rotate(var(--a)) translateX(0)}100%{opacity:0;transform:rotate(var(--a)) translateX(160px) scale(.4)}}
.hfinale{text-align:center;padding:10px}.hfinale .fj{height:240px;animation:bob 1.4s infinite}.hfinale .fc{height:160px;border-radius:6px;box-shadow:0 8px 20px #0003;margin:6px}
.verse{background:#fff3df;border-radius:16px;padding:6px 14px;font-size:15px;font-weight:700;text-align:center}
svg.trace,svg.maze,svg.dots{width:100%;max-width:860px;max-height:min(62vh,560px);touch-action:none;user-select:none;display:block}
.trace .road{fill:none;stroke:#efe6f7;stroke-linecap:round;stroke-linejoin:round}.trace circle.road{fill:#efe6f7;stroke:none}
.trace .guide{fill:none;stroke:#b9a7d6;stroke-width:5;stroke-dasharray:2 11;stroke-linecap:round;stroke-linejoin:round}.trace .dotg{fill:#b9a7d6;stroke:none}
.trace .nutg{opacity:.35;transition:opacity .3s,transform .3s}.trace .nutdot.fertig .nutg{opacity:1}.arl{font-size:64px;font-weight:800;line-height:1.1;color:#3a2a55;display:block;padding:4px 14px}
.trace .ink{fill:none;stroke:var(--hc);stroke-width:11;stroke-linecap:round;stroke-linejoin:round}.trace circle.ink{fill:var(--hc)}
.trace .st{opacity:.4}.trace .st.act,.trace .st.fertig{opacity:1}.trace .st.act .road{stroke:#e6d8f7}.trace.hint .st.act .road{stroke:#ffe08a}
.trace.wack{animation:wack .35s}@keyframes wack{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.trace .lin path{stroke:#cfc3e3;stroke-width:2}.trace .lin .bl{stroke:#9d8bc0;stroke-width:3}.trace .lin .xh{stroke-dasharray:8 8}
.trace.cut .road{stroke:#00000018}.trace.cut .guide{stroke:#3a2a55;stroke-dasharray:10 9;stroke-width:3.5}.trace.cut .ink{stroke:#fff;stroke-width:7}.trace.cut .st{opacity:.55}
.trace .scis .jaw{fill:#9aa6b5;stroke:#3a2a55;stroke-width:3;transition:transform .08s}.trace .scis circle{fill:#e53935;stroke:#3a2a55;stroke-width:3}.trace .tip.zu .jaw.a{transform:rotate(9deg)}.trace .tip.zu .jaw.b{transform:rotate(-9deg)}
.trace .cutout{stroke:#3a2a55;stroke-width:3;animation:alive 1.2s cubic-bezier(.2,1.8,.4,1) both;transform-box:fill-box;transform-origin:center}
@keyframes alive{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.08) rotate(-4deg);opacity:1}100%{transform:none}}
.scene-pose{align-self:flex-start;margin:-6px 0 -60px 4px;pointer-events:none}.scene-pose img{height:120px}.scene-pose.small img{height:90px}
.maze .mz-bg{fill:#eaf7dc}.maze .walls{fill:none;stroke:#2f8f5b;stroke-linecap:round}.maze .trail{fill:none;stroke:#ffcf2e88;stroke-linecap:round;stroke-linejoin:round}.maze .weg{opacity:0;transition:opacity .4s}
.dots .hit{fill:transparent}.dots .pt{fill:#3a2a55}.dots text{fill:#3a2a55;font-weight:800;text-anchor:middle;font-family:inherit}.dots .on .pt{fill:var(--hc);r:8}
.dots .con{fill:none;stroke:var(--hc);stroke-width:5;stroke-linecap:round;stroke-linejoin:round}.dots .fillp{fill:var(--hc);opacity:0;transition:opacity 1s}.dots .deco{opacity:0;transition:opacity 1s .3s}
.dots.alive .fillp{opacity:.35}.dots.alive .deco{opacity:1}.dots.alive{animation:wob 1.4s ease-in-out 2}@keyframes wob{25%{transform:rotate(-3deg) scale(1.03)}75%{transform:rotate(3deg) scale(1.03)}}
.dq{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;background:#fff3df;border-radius:18px;padding:10px}
.cwrap{position:relative;max-width:min(100%,620px);touch-action:manipulation}.ccv{display:block;width:100%;height:auto;max-height:68vh;object-fit:contain;border-radius:14px;cursor:crosshair}
.cwrap.lebendig .ccv{animation:wob 1.3s ease-in-out 3}.cspark{position:absolute;width:30px;height:30px;margin:-15px;border-radius:50%;border:4px solid #ffcf2e;animation:cs .55s ease-out forwards;pointer-events:none}@keyframes cs{to{transform:scale(2.2);opacity:0}}
.gapring{position:absolute;width:18%;aspect-ratio:1;translate:-50% -50%;border:5px dashed #e53935;border-radius:50%;animation:alive .8s both;pointer-events:none}
.cpal{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:640px}.cpot{width:44px;height:44px;padding:0;border-radius:50% 50% 46% 46%;background:var(--pc);border:4px solid #fff;box-shadow:0 4px 0 #0002,inset 0 -6px 0 #0002}.cpot.sel{transform:translateY(-6px) scale(1.12);box-shadow:0 0 0 4px #3a2a55,0 8px 0 #0002}
.chz{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}.chb{min-width:90px;min-height:90px;padding:10px;display:flex;align-items:center;justify-content:center;border-radius:22px}.chb svg{width:76px;height:auto}.chz.pics .chb img{width:110px;height:110px;object-fit:contain}
.chb.wide{min-width:200px;font-size:20px}.chb.right{background:#dff5d8;border-color:#4caf50;animation:alive .6s}.shake{animation:wack .4s}
.chz.glyphs .chb{min-width:84px;min-height:110px}.gl{fill:none;stroke:#3a2a55;stroke-width:9;stroke-linecap:round;stroke-linejoin:round}.gld{fill:#3a2a55}
.chtop{font-size:20px;font-weight:800;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px}.chtop p{margin:0}
.bign{font-size:46px;font-weight:900;color:var(--hc)}.zeit{font-size:24px;font-weight:900}
.nrow{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:300px}.nrow .nn{width:34px;height:34px;display:inline-block}.nrow .nn svg{width:100%}.nn.pop{position:static;animation:alive .5s}.nn.ptui{animation:ptui .7s forwards}@keyframes ptui{to{transform:translate(120px,-90px) rotate(400deg) scale(.3);opacity:0}}
.nten>div{display:flex;gap:4px;margin:3px 0}.nten span{width:32px;height:32px;border-radius:50%;border:2px dashed #e0d2bb}.nten span.f{border:0}.nten svg{width:100%}
.feed{display:flex;flex-direction:column;align-items:center;gap:14px;width:100%}.fmouth{position:relative;width:150px}.fmouth.chomp{animation:chomp .35s}@keyframes chomp{40%{transform:scale(1.15,0.88)}}
.fcount{position:absolute;right:-24px;top:-6px;background:var(--hc);color:#fff;font-size:30px;font-weight:900;border-radius:50%;width:54px;height:54px;display:grid;place-items:center;border:4px solid #fff}
.fpile{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:620px}.fnut{width:72px;height:72px;padding:8px;border-radius:50%;transform:rotate(var(--r));transition:transform .55s cubic-bezier(.5,-.3,.6,1),opacity .55s}.fnut svg{width:100%;height:100%}
.clock{width:min(300px,70vw)}.clock .cf{fill:#fff8ec;stroke:#3a2a55;stroke-width:6}.clock .tk path{stroke:#3a2a55;stroke-width:2}.clock .cn text{font-size:16px;font-weight:900;text-anchor:middle;fill:#3a2a55}
.clock .hand{stroke:#e58a1f;stroke-width:5;stroke-linecap:round}.clock .hand.h{stroke:#8a5a2e;stroke-width:9}.clock.set{touch-action:none;cursor:grab}.clock.ok{animation:alive .6s}
.clockwrap{display:flex;flex-direction:column;align-items:center;gap:8px}.ctarget{font-size:22px}.ctarget b{color:var(--hc)}
.cheeks{display:flex;align-items:center;justify-content:center;gap:6px}.cface{width:120px}.chk{min-width:120px;min-height:110px;border-radius:50%;background:#ffe2c0;border:4px solid #f0b37c;display:flex;align-items:center;justify-content:center;padding:14px;flex-wrap:wrap;gap:3px}
.cheeks.one .chk.r{visibility:hidden}.chk .nrow{max-width:150px}.chk .nn{width:28px;height:28px}.cheeks.cmp .chk{cursor:pointer}.chk.right{background:#dff5d8;border-color:#4caf50}
.rech{display:flex;flex-direction:column;align-items:center;gap:10px}.aufg{font-size:38px;font-weight:900;color:var(--hc)}.rtip{margin:0;font-weight:600;text-align:center}
.haus{display:flex;flex-direction:column;align-items:center}.dach{width:240px;height:76px;background:var(--hc);clip-path:polygon(50% 0,100% 100%,0 100%);color:#fff;font-size:34px;font-weight:900;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px}
.sack{display:grid;grid-template-columns:repeat(5,44px);gap:6px;padding:16px;background:#e3c79b;border-radius:40px 40px 26px 26px;border:4px solid #8a5a36}.sack span{width:44px;height:44px;border-radius:50%;border:2px dashed #8a5a36}.sack span.f{border:0}.sack svg{width:100%}
.stones{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.stones span{width:46px;height:46px;border-radius:50%;background:#e6eef5;display:grid;place-items:center;font-weight:900;border:3px solid #fff;box-shadow:0 3px 0 #c9d6e2}.stones .here{background:var(--hc);color:#fff;transform:translateY(-8px)}
.hupf{display:flex;flex-direction:column;align-items:center;gap:14px}.gesch{text-align:center;font-size:20px}.gesch b{font-size:32px;color:var(--hc)}
.pairs{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:10px;width:100%;max-width:560px}.card{aspect-ratio:.8;padding:0;border-radius:16px;position:relative;background:var(--hc)}.card .cb{display:none}.card .cf{font-size:34px;color:#fff;font-weight:900}.card.up{background:#fff}.card.up .cb{display:block}.card.up .cf{display:none}.card.got{background:#dff5d8;animation:alive .5s}
.sudo{display:grid;grid-template-columns:repeat(4,64px);gap:6px;background:#3a2a55;padding:6px;border-radius:14px}.sc{width:64px;height:64px;padding:4px;border-radius:10px;border:0;box-shadow:none}.sc.fix{background:#f1e6d3}.sc:nth-child(4n+2),.sc:nth-child(4n+3){}.sudo .sc:nth-child(n+5):nth-child(-n+8){margin-bottom:4px}
.eggrow,.eggfield{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;max-width:560px}.qm{font-size:48px;font-weight:900;color:var(--hc)}.chz.eggs .chb{min-height:110px}
.hriddle{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}.hriddle p{font-size:22px;margin:0}.rface{position:relative;width:170px}.rface.xl{width:200px}.rq{position:absolute;right:-12px;bottom:18px;width:84px;height:84px;border-radius:50%;background:#ffd9a0;border:4px solid #3a2a55;display:grid;place-items:center;font-size:44px;font-weight:900;animation:pulse 1.4s infinite}
.silbe{display:flex;align-items:center;gap:16px;flex-wrap:wrap;justify-content:center}.silbe>svg{width:120px}.klatsch{font-size:24px}.kz{font-size:30px;min-width:60px}
.ampel{display:flex;align-items:center;gap:20px}.am{background:#3a2a55;border-radius:20px;padding:10px;display:flex;flex-direction:column;gap:10px}.am i{width:54px;height:54px;border-radius:50%;background:#555;display:block}.am .r.on{background:#e53935;box-shadow:0 0 20px #e53935}.am .g.on{background:#4caf50;box-shadow:0 0 20px #4caf50}.pose.mid{height:140px}
.lrside{display:flex;align-items:center;gap:6px;font-size:30px}.lrside svg{width:60px}.model{display:flex;align-items:center;gap:12px;font-size:18px;text-align:left}.model p{max-width:300px}
.nameform{display:flex;flex-direction:column;align-items:center;gap:12px;font-size:20px}.nameform input{font:inherit;font-size:28px;padding:8px 14px;border-radius:14px;border:3px solid var(--line);text-transform:uppercase;width:240px;text-align:center}
.htag{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}.htag>div{background:#fff3df;border-radius:18px;padding:8px 14px;max-width:300px}.htag>div:last-child{background:#efe6f7}.htag p{margin:2px 0;font-weight:600}
.grp{min-width:150px;min-height:80px;display:flex;align-items:center}
@media (max-width:760px){.shelf{grid-template-columns:repeat(3,1fr);gap:18px 10px}.hpass .hp-bar{display:none}#play.heft .titlebar{flex-wrap:wrap}.hp-bunt{width:52px;height:52px}.hp-say{font-size:15px}.scene-pose{margin-bottom:-24px}.scene-pose img{height:70px}.cface{width:90px}.chk{min-width:96px;min-height:90px}.sudo{grid-template-columns:repeat(4,56px)}.sc{width:56px;height:56px}.chb{min-width:76px;min-height:76px}.chz.pics .chb img{width:86px;height:86px}}
`}));

/* ---------------- Linas Labor: three little lab notebooks ---------------- */
const LAB_BOOKS = [
  { n: "L1", t: "Linas Zauber-Experimente", c: "#067977", cov: "img/team/face-lina.webp", hi: "Willkommen in meinem Labor! Hier probiere ich neue Zaubertricks aus. Hilfst du mir? Quiek, quiek!", build: () => pagesOf(BOOKS.find(b => b.n === "12")).slice(0, 8) },
  { n: "L2", t: "Das Schwung-Labor", c: "#0b8f7c", cov: "img/team/face-lina.webp", hi: "Mein Zauberstift braucht Schwung! Fahr die Linien nach, dann funkelt er wieder.", build: () => pagesOf(BOOKS.find(b => b.n === "19")).slice(0, 6) },
  { n: "L3", t: "Was Lina malt, wird lebendig", c: "#d93a8c", cov: "img/team/face-lina.webp", hi: "Pssst! Ich zeige dir mein Geheimnis: Was ich male, wird lebendig. Mal mit – dann siehst du es!", build: () => pagesOf(BOOKS.find(b => b.n === "06")).slice(0, 6) }
];
function labHeft(k) {
  const b = LAB_BOOKS[k];
  b.back = () => { stopVoice(); $("#play").className = "screen"; leave(); };
  b.onFin = () => { $("#play").className = "screen"; finishStation(); };
  openHeft(b);
}

/* =====================================================================
   Home page: Buntelos Backen (one nut counter for everything) and the
   "aus der Backe geholt" card that brings the child back to where it was.
   ===================================================================== */
const BACKEN_SAY = [
  "Meine Backen sind noch ganz leer. Spiel mit mir, dann füllen wir sie! Quiek, quiek – ich schaff das!",
  "Mmh! Da sind schon Nüsse in meinen Backen. Ich will noch mehr!",
  "Schau mal, wie dick meine Backen schon sind! Du bist toll!",
  "Meine Backen sind kugelrund! So viele Nüsse – danke, mein Freund!"];
const BACKEN_NEU = "Mampf! Neue Nüsse für meine Backen!";
function allNuts() {
  const w = typeof nutsTotal === "function" ? nutsTotal()[0] : 0;
  return w + BOOKS.reduce((a, b) => a + Object.keys(hState(b.n).d).length, 0);
}
const backenF = n => (0.25 + Math.min(1, n / 80) * 0.95).toFixed(2);
function backen() {
  const n = allNuts(), seen = Math.min(S.seenNuts == null ? n : S.seenNuts, n);
  const b = el("button", { class: "bbacken", "aria-label": "Buntelos Backen – tippen!" },
    `<span class="bb-face"><span class="bb-ck l"></span><span class="bb-ck r"></span><img src="img/kopf.webp" alt=""></span><span class="bb-txt"><b>${seen}</b><small>${seen === 1 ? "Nuss" : "Nüsse"} in Buntelos Backen</small></span>`);
  const setF = k => b.querySelectorAll(".bb-ck").forEach(c => c.style.setProperty("--f", backenF(k)));
  setF(seen);
  const mampf = () => { b.classList.remove("mampf"); void b.offsetWidth; b.classList.add("mampf"); };
  b.onclick = () => { fx("tap"); mampf(); const k = allNuts(); say(T(BACKEN_SAY[k === 0 ? 0 : k < 20 ? 1 : k < 60 ? 2 : 3])); };
  if (n > seen) {   /* new nuts since the last visit: they drop into his mouth one after another */
    const face = b.querySelector(".bb-face"), steps = Math.min(n - seen, 6);
    setTimeout(async () => {
      for (let k = 1; k <= steps; k++) {
        if (!b.isConnected) return;
        const nut = el("span", { class: "bb-nut" }, nutH()); face.append(nut);
        await sleep(520); nut.remove(); mampf(); fx("mampf");
        const v = k === steps ? n : seen + Math.round((n - seen) * k / steps);
        b.querySelector("b").textContent = v; b.querySelector("small").textContent = (v === 1 ? "Nuss" : "Nüsse") + " in Buntelos Backen"; setF(v);
        await sleep(160);
      }
      say(T(BACKEN_NEU));
    }, 900);
  }
  S.seenNuts = n; save();
  return b;
}
function weiterCard() {
  const L = S.last; if (!L) return null;
  let pic, title, sub, go;
  if (L.k === "h") {
    const b = BOOKS.find(x => x.n === L.n); if (!b) return null;
    const st = hState(b.n), all = pagesOf(b).length, got = Object.keys(st.d).length;
    pic = `<img class="wt-cov" src="${IMG("img/hefte/cover-" + b.n + ".webp")}" alt="">`; title = b.t;
    sub = st.fin ? "Fertig! Noch mal spielen?" : `Seite ${Math.min(all, got + 1)} von ${all}`; go = () => openHeft(b);
  } else if (L.k === "w" && typeof WORLDS !== "undefined") {
    const w = WORLDS.find(x => x.id === L.id); if (!w || !w.open || !w.friend) return null;
    const got = w.stations.filter(s => isDone(w.id, s.id)).length;
    pic = `<img class="wt-face" src="${w.friend.face}" alt="">`; title = w.name;
    sub = got >= w.stations.length ? "Alle Nüsse geschafft! Noch mal?" : `${got} von ${w.stations.length} Nüssen`; go = () => openWorld(w.id);
  } else return null;
  const c = el("button", { class: "weiter" }, `<span class="wt-pic">${pic}</span><span class="wt-txt"><small>Aus Buntelos Backe geholt:</small><b>${title}</b><em>${sub}</em></span><span class="wt-go">▶<i>Weiter</i></span>`);
  c.onclick = () => { fx("tap"); go(); };
  return c;
}
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.hhead .bbacken{display:flex;align-items:center;gap:10px;background:#fff;border:0;border-radius:999px;padding:6px 20px 6px 8px;box-shadow:0 6px 0 var(--line),0 10px 24px #3a2a5514;cursor:pointer;color:var(--ink)}
.bb-face{position:relative;width:72px;height:72px;flex:none;border-radius:50%;overflow:hidden;background:#fff3dd;box-shadow:inset 0 0 0 3px #ffd9a0;animation:bbBreath 3.2s ease-in-out infinite;transform-origin:50% 100%}
.bb-face img{position:relative;z-index:0;width:124%;height:auto;margin:-4% 0 0 -12%;display:block;mix-blend-mode:multiply}
.bb-ck{position:absolute;z-index:2;top:57%;width:36%;height:30%;border-radius:50%;background:radial-gradient(circle at 50% 42%,#ffd08a 0,#f9ad55 40%,#f9ad5500 70%);transform:scale(var(--f,.3));transition:transform .5s cubic-bezier(.2,2,.4,1);pointer-events:none}
.bb-ck.l{left:-3%;transform-origin:15% 60%}.bb-ck.r{right:-3%;transform-origin:85% 60%}
.bbacken.mampf .bb-face{animation:bbMampf .45s ease}
.bb-txt{display:flex;flex-direction:column;align-items:flex-start;line-height:1.05;text-align:left}
.bb-txt b{font-size:30px;color:#c06a12}.bb-txt small{font-size:13.5px;opacity:.8;max-width:120px}
.bb-nut{position:absolute;left:50%;top:-10px;width:30px;height:30px;margin-left:-15px;z-index:3;animation:bbDrop .52s cubic-bezier(.5,0,.8,.6) forwards}
.bb-nut svg{width:100%;height:100%}
@keyframes bbBreath{50%{transform:scale(1.03,.98)}}
@keyframes bbMampf{30%{transform:scale(1.14,.86)}65%{transform:scale(.95,1.06)}}
@keyframes bbDrop{0%{transform:translateY(-30px) scale(.6) rotate(-30deg);opacity:0}25%{opacity:1}100%{transform:translateY(58px) scale(.5) rotate(40deg);opacity:0}}
.weiter{display:flex;align-items:center;gap:16px;width:100%;margin:0 0 18px;padding:12px 16px 12px 12px;border:0;border-radius:26px;background:linear-gradient(90deg,#fff6e6,#fff);box-shadow:0 6px 0 #f0c98f,0 12px 26px -14px #a0651a88;cursor:pointer;color:var(--ink);text-align:left;animation:wtIn .7s cubic-bezier(.3,1.6,.5,1) both .4s}
.wt-pic{flex:none;width:74px;height:74px;border-radius:20px;overflow:hidden;background:#ffe3b5;display:grid;place-items:center}
.wt-pic img{width:100%;height:100%;object-fit:cover}
.wt-txt{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}
.wt-txt small{font-size:13px;color:#b0681a;font-weight:800}.wt-txt b{font-size:21px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wt-txt em{font-style:normal;font-size:14px;opacity:.75}
.wt-go{flex:none;display:flex;align-items:center;gap:8px;background:#ffd43b;color:#3a2a55;font-weight:900;font-size:18px;padding:12px 20px;border-radius:999px;box-shadow:0 5px 0 #d9a400}
.wt-go i{font-style:normal}
@keyframes wtIn{0%{transform:translateX(-60px) scale(.6);opacity:0}100%{transform:none;opacity:1}}
@media (max-width:760px){.bb-face{width:56px;height:56px}.bb-txt b{font-size:24px}.hhead .bbacken{padding:4px 14px 4px 6px}.hhead .bbacken .bb-txt small{display:none}.wt-pic{width:58px;height:58px}.wt-txt b{font-size:17px}.wt-go{padding:10px 14px}.wt-go i{display:none}}
@media (prefers-reduced-motion:reduce){.bb-face,.weiter{animation:none!important}}
.rchips{display:flex;gap:8px;flex-wrap:wrap;margin:12px 4px 4px}
.rchip{border:0;border-radius:999px;padding:8px 14px;font-size:15px;font-weight:800;background:#ffffff22;color:#fff;box-shadow:inset 0 0 0 2px #ffffff40;cursor:pointer}
.rchip.on{background:#ffd43b;color:#3a2a55;box-shadow:0 4px 0 #c79800}
.rbook[hidden]{display:none}
@media (max-width:760px){
 .rchips{flex-wrap:nowrap;overflow-x:auto;margin-inline:-6px;padding:0 6px 4px;scrollbar-width:none}.rchip{flex:none;font-size:14px}
 .regal .shelf{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:22px;padding:14px 18px 28px;margin-inline:-10px;scrollbar-width:none}
 .regal .shelf .rbook{flex:none;width:31vw;scroll-snap-align:start}
 #home .doors{grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-bottom:22px}#home .door{min-height:86px;font-size:12px;padding:8px 2px;border-radius:20px;gap:4px}#home .door svg{width:40px;height:40px}
}
`}));

/* ================= حروفي مع بونتيلو – the Arabic letters book (only in Arabic) =================
   Every letter is drawn from Buntelo's moves, starting at his curl; the letter dots are his nuts. */
const ARG = (() => {
  const AL = (x0, y0, x1, y1) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) * 40)); return Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); };
  const AP = (cx, cy, rx, ry, a) => [cx + rx * Math.cos(a * Math.PI / 180), cy + ry * Math.sin(a * Math.PI / 180)];
  const AA = (cx, cy, rx, ry, a0, a1) => { const n = Math.max(8, Math.round(Math.abs(a1 - a0) / 4)); return Array.from({ length: n + 1 }, (_, i) => AP(cx, cy, rx, ry, a0 + (a1 - a0) * i / n)); };
  const S = (...segs) => segs.reduce((o, g) => o.concat(o.length && Math.hypot(o[o.length - 1][0] - g[0][0], o[o.length - 1][1] - g[0][1]) < 1e-3 ? g.slice(1) : g), []);
  const D = (x, y) => [[x, y]];
  const bowl = S(AA(.5, .3, .45, .26, 0, -180));
  const hah = [S(AL(.15, .75, .7, .75), AL(.7, .75, ...AP(.48, .05, .38, .36, 135)), AA(.48, .05, .38, .36, 135, 315))];
  const dal = [S(AL(.25, .7, .58, .06), AL(.58, .06, .06, .06))];
  const ra = [S(AA(.08, .38, .47, .68, 0, -90))];
  const sin = [S(AL(1.42, .3, 1.4, .06), AL(1.4, .06, 1.28, .06), AL(1.28, .06, 1.25, .26), AL(1.25, .26, 1.22, .06), AL(1.22, .06, 1.1, .06), AL(1.1, .06, 1.07, .26), AL(1.07, .26, 1.04, .06), AL(1.04, .06, .95, .08), AA(.5, .08, .45, .32, 0, -195))];
  const sad = [S(AA(1.15, .2, .27, .16, 200, -160), AL(...AP(1.15, .2, .27, .16, 200), .92, .06), AA(.48, .06, .44, .32, 0, -195))];
  const tah = [S(AA(.5, .18, .38, .17, 180, 540)), S(AL(.32, 1, .32, .34))];
  const ain = [S(AA(.45, .62, .2, .16, 20, 270), AL(.45, .46, .68, .42), AL(.68, .42, ...AP(.45, .02, .36, .34, 135)), AA(.45, .02, .36, .34, 135, 315))];
  const G = {
    "ا": [.3, [S(AL(.15, 1, .15, 0))], "زحليقة"],
    "ب": [1, [bowl, D(.5, -.22)], "خد – قفزة – بندقة تحت"],
    "ت": [1, [bowl, D(.6, .55), D(.4, .55)], "خد – قفزة – بندقتان فوق"],
    "ث": [1, [bowl, D(.6, .55), D(.4, .55), D(.5, .78)], "خد – قفزة – ثلاث بندقات فوق"],
    "ج": [.85, [...hah, D(.48, .05)], "شارب – زحليقة مائلة – خد – بندقة في الوسط"],
    "ح": [.85, hah, "شارب – زحليقة مائلة – خد"],
    "خ": [.85, [...hah, D(.42, 1)], "شارب – زحليقة مائلة – خد – بندقة فوق"],
    "د": [.65, dal, "زحليقة مائلة – شارب"],
    "ذ": [.65, [...dal, D(.25, .95)], "زحليقة مائلة – شارب – بندقة فوق"],
    "ر": [.6, ra, "خد نازل"],
    "ز": [.6, [...ra, D(.55, .68)], "خد نازل – بندقة فوق"],
    "س": [1.45, sin, "ثلاث أسنان – خد كبير"],
    "ش": [1.45, [...sin, D(1.3, .55), D(1.08, .55), D(1.19, .78)], "ثلاث أسنان – خد كبير – ثلاث بندقات فوق"],
    "ص": [1.45, sad, "خصلة – خد كبير"],
    "ض": [1.45, [...sad, D(1.15, .58)], "خصلة – خد كبير – بندقة فوق"],
    "ط": [.9, tah, "خصلة – قفزة – زحليقة"],
    "ظ": [.9, [...tah, D(.62, .62)], "خصلة – قفزة – زحليقة – بندقة فوق"],
    "ع": [.8, ain, "خد صغير – زحليقة مائلة – خد كبير"],
    "غ": [.8, [...ain, D(.45, 1)], "خد صغير – زحليقة مائلة – خد كبير – بندقة فوق"],
    "ف": [1, [S(AA(.8, .3, .13, .12, 270, 630), AL(.8, .18, .78, .06), AL(.78, .06, .12, .06), AL(.12, .06, .05, .28)), D(.8, .62)], "خصلة – شارب – بندقة فوق"],
    "ق": [.95, [S(AA(.72, .38, .13, .12, 270, 630), AL(.72, .26, .85, .18), AA(.45, .18, .4, .38, 0, -185)), D(.82, .75), D(.64, .75)], "خصلة – خد كبير – بندقتان فوق"],
    "ك": [.9, [S(AL(.85, 1, .85, .06), AL(.85, .06, .06, .06), AL(.06, .06, .05, .3)), S(AL(.52, .42, .38, .5), AL(.38, .5, .52, .58), AL(.52, .58, .4, .66))], "زحليقة – شارب – قفزة – همزة صغيرة"],
    "ل": [.8, [S(AL(.75, 1, .75, .25), AA(.42, .25, .33, .33, 0, -180))], "زحليقة – خد"],
    "م": [.62, [S(AA(.42, .15, .15, .13, 180, 540), AL(.27, .15, .22, -.55))], "خصلة – زحليقة"],
    "ن": [.9, [S(AA(.45, .25, .4, .42, 10, -190)), D(.45, .62)], "خد كبير – بندقة فوق"],
    "ه": [.7, [S(AA(.35, .32, .28, .3, 90, 450)), S(AA(.35, .26, .09, .09, 90, 450))], "خصلة – قفزة – خصلة صغيرة"],
    "و": [.7, [S(AA(.48, .48, .15, .14, -40, 320), AA(.095, .39, .5, .7, 0, -90))], "خصلة – خد نازل"],
    "ي": [1, [S(AA(.78, .45, .15, .15, 90, 270), AL(.78, .3, .88, .14), AA(.47, .14, .41, .3, 0, -190)), D(.56, -.4), D(.38, -.4)], "خد صغير – خد كبير – بندقتان تحت"]
  };
  const o = {}; for (const [k, [w, st, verse]] of Object.entries(G)) o[k] = { w, st, verse }; return o;
})();
function glyphPageAr(ch) {
  return ctx => {
    const g = ARG[ch], W = 700, Hh = 400, ys = g.st.flat().map(q => q[1]), yT = Math.max(...ys, .3), yB = Math.min(...ys, 0);
    const s = Math.min(300, 640 / g.w, 330 / (yT - yB)), base = 35 + yT * s + (330 - (yT - yB) * s) / 2, x0 = (W - g.w * s) / 2;
    ctx.box.append(el("div", { class: "verse", dir: "rtl" }, `<b>${ch}</b> ${g.verse}`));
    const lin = `<g class="lin"><path d="M20 ${base - s}H${W - 20}"/><path class="bl" d="M20 ${base}H${W - 20}"/><path d="M20 ${base + .5 * s}H${W - 20}"/></g>`;
    traceEng(ctx, g.st.map(st => st.map(([x, y]) => [x0 + x * s, base - y * s])), { vb: [W, Hh], tol: Math.max(20, s * .11), bg: lin, nutDots: true });
  };
}
function bArabic() {
  const r = rng(2828), P = [];
  const nutQ = (opts, ok, q) => ({ t: nat("بونتيلو أكل البندقات!"), lv: nat("صفحة البندقات"), say: nat(`كويك! أكلتُ نقاط الحروف لأنها تشبه البندق! ${q}`), run: ctx => chooseEng(ctx, shufR(r, opts).map(c => ({ html: `<span class="arl">${c}</span>`, ok: c === ok })), { cls: "pics", line: nat(`صحيح، هذا هو حرف ${ok}! شكراً، سأعيد البندقات إلى مكانها.`) }) });
  const after = { "ث": nutQ(["ب", "ت", "ث"], "ت", "أيّ حرف له بندقتان فوق؟"), "خ": nutQ(["ج", "ح", "خ"], "ج", "أيّ حرف بندقته في الوسط؟"), "ز": nutQ(["ر", "ز", "و"], "ز", "أيّ حرف له بندقة فوق؟"), "ش": nutQ(["س", "ش", "ص"], "ش", "أيّ حرف له ثلاث بندقات فوق؟"), "ظ": nutQ(["ط", "ظ", "ض"], "ط", "أيّ حرف ليس له أي بندقة؟"), "غ": nutQ(["ع", "غ", "ف"], "ع", "أيّ حرف هو ع، بلا بندقة؟"), "ي": nutQ(["ي", "ب", "ت"], "ي", "أيّ حرف له بندقتان تحت؟") };
  Object.keys(ARG).forEach(ch => {
    const an = anlautNat(ch, r), g = ARG[ch];
    P.push({ t: nat(`حرف ${ch}`), lv: nat(g.verse), say: nat(`${ch}: ${g.verse}. ابدأ من خصلتي!`), run: chain(glyphPageAr(ch), ...(an ? [an] : [])) });
    if (after[ch]) P.push(after[ch]);
  });
  return P;
}
if (LANG === "ar") { BOOKS.unshift({ n: "A1", t: nat("حروفي مع بونتيلو"), age: "ab 4", c: "#e0661c", hi: nat("كويك! نقاط الحروف العربية تشبه بندقاتي! ابدأ دائماً من خصلتي، وضع كل بندقة في مكانها."), build: () => bArabic() }); BOOK_CAT.A1 = "abc"; }

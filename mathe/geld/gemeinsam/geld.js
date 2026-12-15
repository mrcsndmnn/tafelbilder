/* =====================================================================
   Rechnen mit Geld – gemeinsame Bausteine (window.Geld)
   Beträge werden immer in Cent gerechnet (345 = 3,45 €).
   Münzen und Scheine sind vereinfacht gezeichnet (SVG, ohne Schatten).
   Farben: Euro blau, Cent rot – nur mit der Hilfe „Farben (Euro/Cent)“.
   ===================================================================== */
(function () {
  "use strict";
  const G = {};
  G.MUENZEN = [1, 2, 5, 10, 20, 50, 100, 200];
  G.SCHEINE = [500, 1000, 2000, 5000, 10000, 20000, 50000];
  G.ALLE = [...G.MUENZEN, ...G.SCHEINE];

  // ---------------- Schreibweisen ----------------
  const zwei = c => String(c % 100).padStart(2, "0");
  G.euro = c => Math.floor(c / 100);
  G.kz = c => `${G.euro(c)},${zwei(c)} €`;                                    // 3,45 €
  G.kzH = c => `<span class="eu">${G.euro(c)}</span>,<span class="ct">${zwei(c)}</span> €`;
  G.sepH = c => c % 100 ? `<span class="eu">${G.euro(c)}</span> € <span class="ct">${c % 100}</span> ct` : `<span class="eu">${G.euro(c)}</span> €`;
  G.ctH = c => c >= 100 ? `<span class="eu">${G.euro(c)}</span><span class="ct">${zwei(c)}</span> ct` : `<span class="ct">${c}</span> ct`;
  G.ohne = h => String(h).replace(/<[^>]+>/g, "");
  // kurz und so, wie man es spricht: 50 ct · 2 € · 3,45 €
  G.nett = c => c < 100 ? `${c} ct` : c % 100 ? G.kz(c) : `${c / 100} €`;
  G.nettH = c => c < 100 ? `<span class="ct">${c}</span> ct` : c % 100 ? G.kzH(c) : `<span class="eu">${c / 100}</span> €`;
  G.wert = v => v < 100 ? `${v} ct` : `${v / 100} €`;           // Name eines Geldstücks
  // Eingabe lesen: 3,45 € · 3.45 · 345 ct · 3 € 45 ct · 3 €
  G.lies = s => {
    s = String(s || "").trim().toLowerCase().replace(/\s+/g, " "); let m;
    if ((m = s.match(/^(\d+) ?(€|euro) ?(und )?(\d{1,2}) ?(ct|cent)?$/))) return m[1] * 100 + +m[4];
    if ((m = s.match(/^(\d+)[,.](\d{1,2}) ?(€|euro)?$/))) return m[1] * 100 + (m[2].length === 1 ? m[2] * 10 : +m[2]);
    if ((m = s.match(/^(\d+) ?(ct|cent)$/))) return +m[1];
    if ((m = s.match(/^(\d+) ?(€|euro)?$/))) return m[1] * 100;
    return null;
  };
  // möglichst wenige Münzen und Scheine
  G.wenigste = (c, den = G.ALLE) => { const out = []; for (const v of [...den].sort((a, b) => b - a)) while (c >= v) { out.push(v); c -= v; } return out; };
  G.summe = l => l.reduce((s, v) => s + v, 0);

  // ---------------- Münzen und Scheine zeichnen ----------------
  const D = { 1: 16.25, 2: 18.75, 5: 21.25, 10: 19.75, 20: 22.25, 50: 24.25, 100: 23.25, 200: 25.75 };   // Durchmesser in mm
  const NS = { 500: [120, 62, "#858b92"], 1000: [127, 67, "#c4483e"], 2000: [133, 72, "#3b6fc0"], 5000: [140, 77, "#e0822a"],
    10000: [147, 82, "#3f9459"], 20000: [153, 82, "#c9a72c"], 50000: [160, 82, "#7a4e9e"] };
  const FARBE = { kupfer: "#c47a4e", gold: "#e2bd5a", silber: "#cfd5db" };
  G.muenze = (v, s = 1) => {
    const d = Math.round(D[v] * 4.4 * s);
    const [aussen, innen] = v <= 5 ? ["kupfer"] : v < 100 ? ["gold"] : v === 100 ? ["gold", "silber"] : ["silber", "gold"];
    return `<svg class="geldbild muenze" width="${d}" height="${d}" viewBox="0 0 100 100" role="img" aria-label="${G.wert(v)}">` +
      `<circle cx="50" cy="50" r="48" fill="${FARBE[aussen]}" stroke="#1d2320" stroke-width="2.5"/>` +
      (innen ? `<circle cx="50" cy="50" r="32" fill="${FARBE[innen]}" stroke="#1d2320" stroke-width="1.5"/>` : `<circle cx="50" cy="50" r="41" fill="none" stroke="#1d2320" stroke-opacity=".25" stroke-width="2"/>`) +
      `<text x="50" y="57" text-anchor="middle" font-size="${v >= 100 ? 38 : 34}" font-weight="700" fill="#1d2320">${v < 100 ? v : v / 100}</text>` +
      `<text x="50" y="76" text-anchor="middle" font-size="12" font-weight="700" fill="#1d2320">${v < 100 ? "CENT" : "EURO"}</text></svg>`;
  };
  G.schein = (v, s = 1) => {
    const [w, h, f] = NS[v], t = v / 100;
    return `<svg class="geldbild schein" width="${Math.round(w * 1.5 * s)}" height="${Math.round(h * 1.5 * s)}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${t} €">` +
      `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="5" fill="${f}" stroke="#1d2320" stroke-width="1.5"/>` +
      `<rect x="${w * .66}" y="7" width="${w * .26}" height="${h - 14}" rx="3" fill="#fff" opacity=".3"/>` +
      `<text x="9" y="${h * .4}" font-size="${h * .34}" font-weight="700" fill="#fff">${t}</text>` +
      `<text x="${w - 9}" y="${h - 9}" text-anchor="end" font-size="${h * .17}" font-weight="700" fill="#fff">EURO</text></svg>`;
  };
  G.stueck = (v, s = 1) => v >= 500 ? G.schein(v, s) : G.muenze(v, s);

  // ---------------- Hilfen für die Tafelbilder (brauchen tafel.js) ----------------
  // Lehrkraftmenü mit der Hilfe „Farben (Euro/Cent)“ statt „Farben (H/Z/E)“
  G.menue = (T, opt) => {
    const f = T.schalter("Farben (Euro/Cent)", false, v => T.S.classList.toggle("farben-geld", v));
    return T.kopf(Object.assign({ menue: true, farben: false, satzmuster: false }, opt, { hilfen: [f, ...(opt.hilfen || [])] }));
  };
  // Antwortkarten: opts = [{ html, ok }]; richtig → onOk(), falsch → Karte verblasst, onNein()
  G.antworten = (box, opts, { onOk, onNein } = {}) => {
    const T = window.Tafel; box.innerHTML = ""; let fertig = false;
    opts.forEach(o => {
      const k = T.knopf(`<span>${o.html}</span>`, () => {
        if (fertig || k.classList.contains("weg")) return;
        if (o.ok) { fertig = true; k.classList.add("richtig"); box.querySelectorAll(".knopf").forEach(x => { if (x !== k) x.disabled = true; }); if (onOk) onOk(); }
        else { k.classList.add("weg"); if (onNein) onNein(o); }
      });
      k.setAttribute("aria-label", G.ohne(o.html)); box.appendChild(k);
    });
    return { zeigeLoesung() { if (fertig) return; fertig = true; box.querySelectorAll(".knopf").forEach((x, i) => { if (opts[i].ok) x.classList.add("richtig"); else x.disabled = true; }); } };
  };
  // Falsche Beträge, die man leicht verwechselt (n Stück, alle verschieden und > 0)
  G.ablenker = (c, n, extra = []) => {
    const e = G.euro(c), ct = c % 100, kand = [...extra, ct < 10 ? e * 100 + ct * 10 : null, ct * 100 + e, c + 100, c - 100, c + 10, c - 10, c * 10, Math.round(c / 10)];
    const out = [];
    for (const x of kand) if (x != null && x > 0 && x !== c && !out.includes(x) && x < 100000) out.push(x);
    const T = window.Tafel; return (T ? T.mischen(out.slice(0, n + 2)) : out).slice(0, n);
  };

  // ---------------- Zahlenraum ----------------
  // Alle Zahlen (Euro-Zahl und Cent-Zahl) bleiben im Zahlenraum: SEP 2 bis 20, SEP 3 bis 100, Klasse 3 bis 1000, Klasse 4 ohne Grenze (0).
  // Bis 20 gibt es keine Kommazahlen: nur volle Euro (höchstens 20 €) oder reine Cent-Beträge (höchstens 20 ct).
  G.zr = 1000;
  G.ZAHLENRAUM = { 20: "SEP 2", 100: "SEP 3", 1000: "Klasse 3", 0: "Klasse 4" };
  G.ganz = (zr = G.zr) => zr === 20;
  // passt der Betrag c (in Cent) in dieser Schreibweise in den Zahlenraum? form: "ct" (nur Cent) oder sonst Euro-Schreibweise
  G.passt = (c, form = "kz", zr = G.zr) => {
    if (!(c > 0)) return false;
    if (!zr) return true;
    if (form === "ct") return c <= zr;
    if (zr === 20) return c <= 20 || (c % 100 === 0 && c <= 2000);
    return Math.floor(c / 100) <= zr;
  };
  // Münzen und Scheine, deren Wert im Zahlenraum liegt
  G.stueckOk = (v, zr = G.zr) => !zr || (zr === 20 ? v <= 20 || (v >= 100 && v <= 2000) : v <= zr * 100);
  // Betrag zeigen: bis 20 ohne Komma (5 € · 15 ct), sonst als Kommazahl
  G.zeig = c => G.ganz() ? G.nett(c) : G.kz(c);
  G.zeigH = c => G.ganz() ? G.nettH(c) : G.kzH(c);
  // f() so lange aufrufen, bis ok(wert) stimmt; sonst ersatz()
  G.versuch = (f, ok, ersatz, n = 300) => { for (let i = 0; i < n; i++) { const v = f(); if (ok(v)) return v; } return ersatz(); };
  // Auswahl „Zahlenraum“ im Lehrkraftmenü (gilt für alle Geld-Tafelbilder gemeinsam). min: kleinster sinnvoller Zahlenraum
  G.zrWahl = (T, onChange, { min = 20 } = {}) => {
    const alt = T.laden("ct-max999", null);                       // früherer Schalter „nur bis 999 ct“
    const std = alt === false ? 0 : 1000;
    const opts = [[20, "bis 20 (SEP 2)"], [100, "bis 100 (SEP 3)"], [1000, "bis 1000 (Klasse 3)"], [0, "ohne Grenze (Klasse 4)"]]
      .filter(([w]) => !w || w >= min).map(([wert, text]) => ({ wert, text }));
    const g = T.gruppe("Zahlenraum", opts, std, v => { G.zr = v; onChange(v); }, "zahlenraum");
    G.zr = g.wert;
    return g;
  };

  // Speicher-Vorsatz für tafel.js (eigene Einstellungen für dieses Thema)
  window.TAFEL_PREFIX = window.TAFEL_PREFIX || "geld-";
  window.Geld = G;
})();

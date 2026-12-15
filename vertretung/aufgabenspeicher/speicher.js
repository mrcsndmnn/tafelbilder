/* =====================================================================
   Aufgabenspeicher – Bausteine für individuelle Arbeitsaufträge
   ---------------------------------------------------------------------
   Aus hochgeladenen Arbeitsblättern werden NUR die Aufgabenarten übernommen
   (z. B. „Kreise die Nomen ein“). Alle Inhalte – Wörter, Sätze, Zahlen,
   Bilder – sind eigene, neu erzeugte Inhalte. Die Originale liegen nicht
   im Repository.

   Aufbau:
     THEMEN     Fach → Thema (wählbar und gewichtbar im Generator)
     BAUSTEINE  eine Aufgabenart: Thema, Klassen, Niveaus, Minuten je Niveau
                und eine Funktion, die mit Zufall (Startwert) eine Aufgabe baut:
                baue(niveau, rnd, D, cfg) → { html, loesung }
     QUELLEN    Liste der ausgewerteten Vorlagen (nur Kurzangaben, keine Inhalte)

   Neue Vorlagen auswerten: Aufgabenart erkennen → Baustein hier ergänzen
   (Thema, Klassen, Minuten) → in QUELLEN eintragen.
   ===================================================================== */
(function () {
  "use strict";
  const T = {};
  const z = (a, b, rnd) => a + Math.floor(rnd() * (b - a + 1));
  const misch = (l, rnd) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ohne = t => String(t).replace(/(\S)-(?=\S)/g, "$1");

  // ---------------- Themen ----------------
  T.FAECHER = { deutsch: "Deutsch", mathe: "Mathematik" };
  T.THEMEN = {
    nomen: { fach: "deutsch", titel: "Nomen" },
    verben: { fach: "deutsch", titel: "Verben" },
    adjektive: { fach: "deutsch", titel: "Adjektive" },
    "zehner-einer": { fach: "mathe", titel: "Zahlen bis 100: Zehner und Einer" },
    hundertertafel: { fach: "mathe", titel: "Zahlen bis 100: Hundertertafel" },
    geld: { fach: "mathe", titel: "Rechnen mit Geld" },
  };

  // ---------------- Eigene Wortlisten (Grundwortschatz, Silben mit „-“) ----------------
  const NOMEN = [["der", "Hund"], ["die", "Kat-ze"], ["die", "Maus"], ["der", "Ball"], ["das", "Haus"], ["der", "Baum"], ["die", "Son-ne"], ["das", "Buch"],
    ["der", "Stift"], ["die", "Ta-sche"], ["das", "Au-to"], ["der", "Tisch"], ["die", "Blu-me"], ["das", "Brot"], ["der", "Ap-fel"], ["die", "Tür"], ["das", "Bett"],
    ["der", "Fisch"], ["die", "Uhr"], ["das", "Fens-ter"], ["der", "Hut"], ["die", "Ho-se"], ["das", "Rad"], ["der", "Schuh"], ["die", "Lam-pe"], ["das", "Ei"],
    ["der", "Vo-gel"], ["die", "Na-se"], ["das", "Schaf"], ["der", "Ha-se"], ["die", "Ta-fel"], ["das", "Heft"], ["der", "Bus"], ["die", "Kuh"], ["das", "Glas"]];
  const VERBEN = ["spie-len", "lau-fen", "ma-len", "sin-gen", "le-sen", "schrei-ben", "rech-nen", "es-sen", "trin-ken", "schla-fen", "sprin-gen", "schwim-men",
    "tan-zen", "la-chen", "wei-nen", "ru-fen", "hö-ren", "se-hen", "ko-chen", "ba-cken", "bau-en", "fah-ren", "flie-gen", "ge-hen", "kau-fen", "wa-schen",
    "tur-nen", "klet-tern", "ren-nen", "sa-gen", "fra-gen", "hel-fen", "su-chen", "fin-den", "wer-fen", "fan-gen", "zäh-len", "träu-men", "woh-nen", "war-ten"];
  const ADJEKTIVE = ["groß", "klein", "lang", "kurz", "dick", "dünn", "alt", "neu", "jung", "laut", "lei-se", "schnell", "lang-sam", "warm", "kalt", "heiß",
    "nass", "tro-cken", "hell", "dun-kel", "rot", "blau", "grün", "gelb", "lus-tig", "trau-rig", "mü-de", "nett", "süß", "sau-er", "weich", "hart", "schön",
    "voll", "leer", "rund", "spitz", "stark"];
  T.WOERTER = { nomen: NOMEN, verben: VERBEN, adjektive: ADJEKTIVE };
  const WORTART = { nomen: "Nomen", verben: "Verben", adjektive: "Adjektive" };

  // Lückensätze: [Satz mit ___, Beispiel-Lösungen]
  const LUECKE = {
    nomen: [["Mi-a spielt mit dem ___.", "Ball"], ["Der ___ bellt laut.", "Hund"], ["Ben trinkt aus der ___.", "Tas-se"], ["Im Gar-ten steht ein ___.", "Baum"],
      ["Die ___ scheint am Him-mel.", "Son-ne"], ["Ich le-se ein ___.", "Buch"], ["Die ___ frisst Kä-se.", "Maus"], ["Wir fah-ren mit dem ___ zur Schu-le.", "Bus"],
      ["Am Mor-gen es-se ich ein ___.", "Brot, Ei"], ["Der ___ hat lan-ge Oh-ren.", "Ha-se"], ["Ich schrei-be mit dem ___.", "Stift"], ["Am A-bend ge-he ich ins ___.", "Bett"]],
    verben: [["Der Vo-gel ___ am Him-mel.", "fliegt"], ["Ben ___ ein Bild.", "malt"], ["Mi-a ___ ein Lied.", "singt"], ["Der Fisch ___ im Was-ser.", "schwimmt"],
      ["Die Kin-der ___ Fuß-ball.", "spie-len"], ["Ich ___ ein Buch.", "le-se"], ["Der Hund ___ laut.", "bellt"], ["Wir ___ ei-nen Ku-chen.", "ba-cken"],
      ["Ma-ma ___ das Es-sen.", "kocht"], ["Das Ba-by ___ im Bett.", "schläft"], ["Die Kat-ze ___ Milch.", "trinkt"], ["Der Frosch ___ in den Teich.", "springt"]],
    adjektive: [["Der E-le-fant ist ___.", "groß"], ["Die Maus ist ___.", "klein"], ["Im Win-ter ist es ___.", "kalt"], ["Die Schne-cke ist ___.", "lang-sam"],
      ["Der Ball ist ___.", "rund"], ["Die Zi-tro-ne ist ___.", "sau-er"], ["Die Ba-na-ne ist ___.", "gelb"], ["Der Tee ist ___.", "heiß, warm"],
      ["Das Glas ist ___.", "voll, leer"], ["Die Ra-ke-te ist ___.", "schnell"], ["Das Kis-sen ist ___.", "weich"], ["Nach dem Spiel bin ich ___.", "mü-de"]],
  };
  // Sätze zum Unterstreichen: [Satz, gesuchtes Wort]
  const UNTER = {
    verben: [["Hun-de bel-len laut.", "bel-len"], ["Kü-he fres-sen Gras.", "fres-sen"], ["En-ten schwim-men im Teich.", "schwim-men"], ["Bie-nen sum-men lei-se.", "sum-men"],
      ["Frö-sche qua-ken am A-bend.", "qua-ken"], ["Ha-sen hop-peln ü-ber die Wie-se.", "hop-peln"], ["Pfer-de ga-lop-pie-ren schnell.", "ga-lop-pie-ren"],
      ["Kat-zen schnur-ren zu-frie-den.", "schnur-ren"], ["Ad-ler flie-gen hoch.", "flie-gen"], ["Schne-cken krie-chen lang-sam.", "krie-chen"]],
    adjektive: [["Der gro-ße Hund bellt.", "gro-ße"], ["Die klei-ne Maus piepst.", "klei-ne"], ["Mi-a hat ei-nen ro-ten Ball.", "ro-ten"], ["Das Was-ser ist kalt.", "kalt"],
      ["Ben trinkt hei-ßen Ka-ka-o.", "hei-ßen"], ["Der Ha-se ist schnell.", "schnell"], ["Die Ku-gel ist rund.", "rund"], ["Wir es-sen ei-nen sü-ßen Ku-chen.", "sü-ßen"],
      ["Die Nacht ist dun-kel.", "dun-kel"], ["Das Ba-by ist mü-de.", "mü-de"]],
    nomen: [["Der Hund spielt im Gar-ten.", "Hund, Gar-ten"], ["Mi-a liest ein Buch.", "Mi-a, Buch"], ["Die Kat-ze sitzt auf dem Tisch.", "Kat-ze, Tisch"],
      ["Ben isst ei-nen Ap-fel.", "Ben, Ap-fel"], ["Der Vo-gel singt im Baum.", "Vo-gel, Baum"], ["Die Son-ne scheint am Him-mel.", "Son-ne, Him-mel"],
      ["Ma-ma kauft Brot.", "Ma-ma, Brot"], ["Das Au-to fährt schnell.", "Au-to"]],
  };
  // Nomen mit passenden Verben (Wörterkasten)
  const NOMEN_VERBEN = [["hund", "der Hund", ["bel-len", "ren-nen", "fres-sen"]], ["vogel", "der Vo-gel", ["flie-gen", "sin-gen", "pi-cken"]],
    ["fisch", "der Fisch", ["schwim-men", "tau-chen", "schnap-pen"]], ["ball", "der Ball", ["rol-len", "flie-gen", "sprin-gen"]],
    ["sonne", "die Son-ne", ["schei-nen", "wär-men", "strah-len"]], ["auto", "das Au-to", ["fah-ren", "hu-pen", "brem-sen"]],
    ["buch", "das Buch", ["le-sen", "blät-tern", "auf-schla-gen"]], ["blume", "die Blu-me", ["wach-sen", "blü-hen", "duf-ten"]],
    ["kuh", "die Kuh", ["fres-sen", "mu-hen", "lie-gen"]]];
  // Szenen aus den Bildergeschichten: [Geschichte, Bild, Verb]
  const SZENEN = [["kakao", 0, "trin-ken"], ["ball", 0, "spie-len"], ["blume", 1, "gie-ßen"], ["schneemann", 1, "rol-len"], ["morgen", 0, "schla-fen"],
    ["morgen", 2, "es-sen"], ["morgen", 3, "put-zen"], ["ball", 2, "wei-nen"], ["kakao", 3, "wi-schen"], ["morgen", 5, "win-ken"], ["ball", 3, "klet-tern"], ["morgen", 1, "an-zie-hen"]];

  // ---------------- Hilfen zum Darstellen ----------------
  const kasten = w => `<span class="ab-luecke" style="min-width:${w || 32}mm"></span>`;
  const loes = t => `<span class="ab-loes">${t}</span>`;
  const wortkarten = (worte, D) => `<div class="ab-karten">${worte.map(w => `<span class="ab-wk">${D.w(w)}</span>`).join("")}</div>`;

  // ---------------- Bausteine ----------------
  T.BAUSTEINE = [];
  const ALLE_D = ["SEP 2", "SEP 3", "Klasse 3", "Klasse 4"];
  const ZAHLEN100 = ["SEP 2", "SEP 3", "Klasse 3"];

  // 1) Wörter fangen: Wortart unter gemischten Wörtern finden und aufschreiben (Nomen mit Artikel)
  ["nomen", "verben", "adjektive"].forEach(wa => T.BAUSTEINE.push({
    id: "fangen-" + wa, thema: wa, titel: WORTART[wa] + " fangen", klassen: ALLE_D, niveaus: [1, 2, 3], minuten: { 1: 5, 2: 4, 3: 4 }, symbole: ["stift"],
    auftrag: n => `Krei-se die ${WORTART[wa].replace("Adjektive", "Ad-jek-ti-ve").replace("Verben", "Ver-ben").replace("Nomen", "No-men")} ein. Schrei-be sie auf${wa === "nomen" ? " – mit Ar-ti-kel" : ""}.`,
    baue(n, rnd, D, cfg) {
      const anzahl = n === 1 ? 6 : 8, richtig = n === 1 ? 2 : 3;
      const anders = ["nomen", "verben", "adjektive"].filter(x => x !== wa);
      const gross = w => w.toUpperCase();
      const ziel = misch(T.WOERTER[wa], rnd).slice(0, richtig);
      const rest = misch(anders.flatMap(x => T.WOERTER[x].map(w => Array.isArray(w) ? w[1] : w)), rnd).slice(0, anzahl - richtig);
      const zielWort = w => Array.isArray(w) ? w[1] : w;
      const alle = misch(ziel.map(zielWort).concat(rest), rnd);
      return {
        html: `<div class="ab-zwei"><div class="ab-karten gross">${alle.map(w => `<span class="ab-wk">${D.w(gross(w))}</span>`).join("")}</div>
          <div class="ab-schreib">${ziel.map(() => D.linien(cfg.lineatur, 1, 74)).join("")}</div></div>`,
        loesung: ziel.map(w => Array.isArray(w) ? D.w(w[0] + " " + w[1]) : D.w(w)).join(" · "),
      };
    },
  }));

  // 2) Lückensätze: passendes Wort einsetzen
  ["nomen", "verben", "adjektive"].forEach(wa => T.BAUSTEINE.push({
    id: "luecke-" + wa, thema: wa, titel: "Lückensätze: " + WORTART[wa], klassen: ALLE_D, niveaus: [1, 2, 3], minuten: { 1: 5, 2: 4, 3: 4 }, symbole: ["stift"],
    auftrag: n => n === 1 ? "Set-ze ein pas-sen-des Wort ein. Die Wör-ter im Kas-ten hel-fen dir." : "Schrei-be ein pas-sen-des Wort in die Lü-cke.",
    baue(n, rnd, D) {
      const s = misch(LUECKE[wa], rnd).slice(0, n === 1 ? 3 : 4);
      const hilfe = n === 1 ? `<div class="ab-kasten">${misch(s.map(x => x[1].split(",")[0].trim()), rnd).map(w => `<span>${D.w(w)}</span>`).join("")}</div>` : "";
      return {
        html: hilfe + `<ol class="ab-saetze">${s.map(([satz]) => `<li>${satz.split("___").map(t => D.w(t.trim())).join(` ${kasten(34)} `)}</li>`).join("")}</ol>`,
        loesung: s.map(([satz, l], i) => `${i + 1}. ${D.w(satz.replace("___", l.split(",")[0].trim()))}${l.includes(",") ? " <span class='grau'>(auch: " + ohne(l.split(",").slice(1).join(",")) + ")</span>" : ""}`).join("<br>") +
          (n > 1 ? "<br><span class='grau'>Andere passende Wörter sind auch richtig.</span>" : ""),
      };
    },
  }));

  // 3) Wortart im Satz unterstreichen
  ["verben", "adjektive", "nomen"].forEach(wa => T.BAUSTEINE.push({
    id: "unterstreichen-" + wa, thema: wa, titel: WORTART[wa] + " im Satz finden", klassen: ALLE_D, niveaus: [2, 3], minuten: { 2: 4, 3: 3 }, symbole: ["stift"],
    auftrag: () => `Un-ter-strei-che in je-dem Satz ${wa === "nomen" ? "die No-men" : wa === "verben" ? "das Verb" : "das Ad-jek-tiv"}.`,
    baue(n, rnd, D) {
      const s = misch(UNTER[wa], rnd).slice(0, n === 2 ? 4 : 5);
      return {
        html: `<ol class="ab-saetze weit">${s.map(([satz]) => `<li>${D.w(satz)}</li>`).join("")}</ol>`,
        loesung: s.map(([satz, w], i) => `${i + 1}. ${D.w(ohne(w))}`).join(" · "),
      };
    },
  }));

  // 4) Was machen die Kinder? (Bild → Verb, mit Wörterkasten)
  T.BAUSTEINE.push({
    id: "was-machen", thema: "verben", titel: "Was machen die Kinder?", klassen: ALLE_D, niveaus: [1, 2, 3], minuten: { 1: 5, 2: 5, 3: 4 }, symbole: ["lupe", "stift"],
    auftrag: n => n === 1 ? "Was ma-chen die Kin-der? Schrei-be das Verb da-zu. Der Kas-ten hilft dir." : "Was ma-chen die Kin-der? Schrei-be das Verb da-zu.",
    baue(n, rnd, D, cfg) {
      const G = window.GESCHICHTEN, s = misch(SZENEN, rnd).slice(0, 4);
      const bild = ([g, i]) => { const gg = G.liste.find(x => x.id === g); return G.svg(gg, i); };
      return {
        html: (n < 3 ? `<div class="ab-kasten">${misch(s.map(x => x[2]), rnd).map(w => `<span>${D.w(w)}</span>`).join("")}</div>` : "") +
          `<div class="ab-bilder">${s.map(x => `<div class="ab-bz"><div class="ab-bild">${bild(x)}</div>${D.linien(cfg.lineatur, 1, 40)}</div>`).join("")}</div>`,
        loesung: s.map((x, i) => `${i + 1}. ${D.w(x[2])}`).join(" · "),
      };
    },
  });

  // 5) Buchstabensalat: Verben aus vertauschten Buchstaben
  T.BAUSTEINE.push({
    id: "salat-verben", thema: "verben", titel: "Buchstabensalat: Verben", klassen: ["SEP 3", "Klasse 3", "Klasse 4"], niveaus: [2, 3], minuten: { 2: 6, 3: 5 }, symbole: ["lupe", "stift"],
    auftrag: n => n === 2 ? "Hier ist al-les durch-ei-nan-der. Fin-de das Verb. Der ers-te Buch-sta-be stimmt schon." : "Hier ist al-les durch-ei-nan-der. Fin-de das Verb.",
    baue(n, rnd, D, cfg) {
      const w = misch(VERBEN.map(ohne).filter(x => x.length <= (n === 2 ? 6 : 8)), rnd).slice(0, 4);
      const salat = x => { let r; do { r = n === 2 ? x[0] + misch(x.slice(1).split(""), rnd).join("") : misch(x.split(""), rnd).join(""); } while (r === x && x.length > 2); return r; };
      return {
        html: `<div class="ab-salat">${w.map(x => `<div><span class="ab-buchst">${salat(x).split("").join(" ")}</span>${D.linien(cfg.lineatur, 1, 60)}</div>`).join("")}</div>`,
        loesung: w.join(" · "),
      };
    },
  });

  // 6) Zu jedem Nomen passen drei Verben
  T.BAUSTEINE.push({
    id: "nomen-verben", thema: "verben", titel: "Was passt zum Nomen?", klassen: ["SEP 3", "Klasse 3", "Klasse 4"], niveaus: [3], minuten: { 3: 7 }, symbole: ["lupe", "stift"],
    auftrag: () => "Zu je-dem No-men pas-sen drei Ver-ben. Schrei-be sie auf.",
    baue(n, rnd, D, cfg) {
      const s = misch(NOMEN_VERBEN, rnd).slice(0, 3);
      return {
        html: `<div class="ab-kasten">${misch(s.flatMap(x => x[2]), rnd).map(w => `<span>${D.w(w)}</span>`).join("")}</div>
          <div class="ab-nv">${s.map(([b, wort]) => `<div class="ab-nvz"><div class="ab-nvb">${D.bild(b)}<span>${D.w(wort)}</span></div><div>${D.linien(cfg.lineatur, 1, 120)}</div></div>`).join("")}</div>`,
        loesung: s.map(([, wort, v]) => `${D.w(wort)}: ${v.map(D.w).join(", ")}`).join("<br>"),
      };
    },
  });

  // 7) Wie heißt die Zahl? (Zehnerstangen und Einerwürfel)
  // Zehner = 10 Kästchen übereinander, Einer = 1 Kästchen (gleiche Kästchengröße)
  const stangen = (zz, ee) => {
    const k = 4; let s = "", x = 0;
    for (let i = 0; i < zz; i++) { s += `<rect x="${x}" y="0" width="${k}" height="${10 * k}" fill="#f3d3cf" stroke="#000" stroke-width=".5"/>` + Array.from({ length: 9 }, (_, j) => `<line x1="${x}" x2="${x + k}" y1="${k * (j + 1)}" y2="${k * (j + 1)}" stroke="#000" stroke-width=".3"/>`).join(""); x += k + 2 + (i % 5 === 4 ? 2 : 0); }
    x += zz ? 3 : 0;
    for (let i = 0; i < ee; i++) { s += `<rect x="${x + (i % 2) * (k + 1.5)}" y="${10 * k - k - Math.floor(i / 2) * (k + 1.5)}" width="${k}" height="${k}" fill="#cfe0f5" stroke="#000" stroke-width=".5"/>`; }
    x += ee ? 2 * k + 1.5 : 0;
    return `<svg viewBox="-1 -1 ${x + 2} 42" style="height:16mm;width:${(x + 2) * 16 / 42}mm" aria-hidden="true">${s}</svg>`;
  };
  T.BAUSTEINE.push({
    id: "dienes", thema: "zehner-einer", titel: "Wie heißt die Zahl?", klassen: ZAHLEN100, niveaus: [1, 2, 3], minuten: { 1: 5, 2: 4, 3: 4 }, symbole: ["lupe", "stift"],
    auftrag: () => "Zäh-le die Zeh-ner und die Ei-ner. Wie heißt die Zahl?",
    baue(n, rnd) {
      const zahlen = []; while (zahlen.length < 4) { const v = n === 1 ? z(11, 49, rnd) : z(11, 99, rnd); if (!zahlen.includes(v) && v % 10) zahlen.push(v); }
      return {
        html: `<table class="ab-tab"><tr><th></th><th>Z</th><th>E</th><th>Zahl</th></tr>${zahlen.map(v => `<tr><td class="ab-dienes">${stangen(Math.floor(v / 10), v % 10)}</td><td></td><td></td><td></td></tr>`).join("")}</table>`,
        loesung: zahlen.map(v => `${Math.floor(v / 10)} Z ${v % 10} E = ${v}`).join(" · "),
      };
    },
  });

  // 8) Zahl in Zehner und Einer zerlegen
  T.BAUSTEINE.push({
    id: "zerlegen", thema: "zehner-einer", titel: "Zehner und Einer", klassen: ZAHLEN100, niveaus: [1, 2, 3], minuten: { 1: 4, 2: 3, 3: 3 }, symbole: ["stift"],
    auftrag: n => n === 3 ? "Schrei-be die Zehner und Ei-ner auf. Wie heißt die Zahl?" : "Wie vie-le Zeh-ner und Ei-ner hat die Zahl? Schrei-be sie in die Ta-bel-le.",
    baue(n, rnd) {
      const reihe = []; while (reihe.length < 6) { const v = z(10, 99, rnd); if (!reihe.some(r => r.v === v)) reihe.push({ v, rueck: n === 3 && reihe.length % 2 === 1 }); }
      return {
        html: `<table class="ab-tab"><tr><th>Zahl</th><th>Z</th><th>E</th></tr>${reihe.map(({ v, rueck }) => rueck ? `<tr><td></td><td>${Math.floor(v / 10)}</td><td>${v % 10}</td></tr>` : `<tr><td>${v}</td><td></td><td></td></tr>`).join("")}</table>`,
        loesung: reihe.map(({ v }) => `${v} = ${Math.floor(v / 10)} Z ${v % 10} E`).join(" · "),
      };
    },
  });

  // 9) Rätsel an der Hundertertafel: Zeile und Spalte
  const tafel = () => `<table class="ab-100">${Array.from({ length: 10 }, (_, r) => `<tr>${Array.from({ length: 10 }, (_, c) => `<td>${r * 10 + c + 1}</td>`).join("")}</tr>`).join("")}</table>`;
  T.BAUSTEINE.push({
    id: "hunderter-raetsel", thema: "hundertertafel", titel: "Rätsel an der Hundertertafel", klassen: ZAHLEN100, niveaus: [1, 2, 3], minuten: { 1: 6, 2: 5, 3: 5 }, symbole: ["lupe", "stift"],
    auftrag: n => n === 3 ? "Wo wohnt die Zahl? Schrei-be Zei-le und Spal-te auf." : n === 1 ? "Su-che in der Hun-der-ter-ta-fel. Wel-che Zahl ist es?" : "Den-ke an die Hun-der-ter-ta-fel. Wel-che Zahl ist es?",
    baue(n, rnd, D) {
      const pos = []; while (pos.length < 4) { const r = z(1, 10, rnd), c = z(1, 10, rnd); if (!pos.some(p => p.r === r && p.c === c)) pos.push({ r, c }); }
      const v = p => (p.r - 1) * 10 + p.c;
      const zeilen = n === 3
        ? pos.map(p => `<li>${D.w("Die Zahl")} <b>${v(p)}</b> ${D.w("ist in der")} ${kasten(10)}. ${D.w("Zei-le und in der")} ${kasten(10)}. ${D.w("Spal-te.")}</li>`)
        : pos.map(p => `<li>${D.w(`Mei-ne Zahl ist in der ${p.r}. Zei-le und in der ${p.c}. Spal-te.`)} ${D.w("Es ist die")} ${kasten(16)}.</li>`);
      return {
        html: `<div class="${n === 1 ? "ab-mit-tafel" : ""}"><ol class="ab-saetze">${zeilen.join("")}</ol>${n === 1 ? tafel() : ""}</div>`,
        loesung: pos.map((p, i) => n === 3 ? `${i + 1}. ${v(p)}: ${p.r}. Zeile, ${p.c}. Spalte` : `${i + 1}. ${v(p)}`).join(" · "),
      };
    },
  });

  // =====================================================================
  //  Rechnen mit Geld (eigene Beträge, Waren und Zeichnungen; braucht mathe/geld/gemeinsam/geld.js)
  // =====================================================================
  const GELD = ["SEP 3", "Klasse 3", "Klasse 4"];
  const GG = () => window.Geld;
  const nett = c => GG().nett(c);
  const kzT = c => GG().kz(c);
  const sepT = c => c % 100 ? `${Math.floor(c / 100)} € ${c % 100} ct` : `${c / 100} €`;
  const ctT = c => `${c} ct`;
  const FORM = { kz: kzT, sep: sepT, ct: ctT };
  // Zahlenraum nach Klassenstufe: SEP 1/2 bis 20, SEP 3 bis 100, Klasse 3 bis 1000, Klasse 4 ohne Grenze (0).
  // Euro-Zahl und Cent-Zahl bleiben im Zahlenraum; bis 20 keine Kommazahlen (Regeln: Geld.passt in geld.js).
  const zrVon = cfg => { const z = { "SEP 1": 20, "SEP 2": 20, "SEP 3": 100, "Klasse 3": 1000, "Klasse 4": 0 }[cfg && cfg.klasse]; return z === undefined ? 1000 : z; };
  const ctMax = cfg => zrVon(cfg) || Infinity;
  const passtZ = (c, form, zr) => GG().passt(c, form, zr);
  // Betrag, der auch als „nur Cent“ in den Zahlenraum passt
  const betragCt = (n, rnd, zr) => {
    if (zr && zr <= 100) return n === 2 ? z(1, 10, rnd) * 10 : T_wahl([z(1, 9, rnd), z(11, 99, rnd), z(1, 9, rnd) * 10, 100], rnd);
    for (let i = 0; i < 300; i++) { const v = betragS(n, rnd); if (!zr || v <= zr) return v; }
    return z(1, 9, rnd) * 100 + z(1, 9, rnd) * 10;
  };
  // Münze oder Schein in Druckgröße (Münzen und Scheine im gleichen Maßstab zueinander verkleinert)
  const gstk = v => {
    const s = GG().stueck(v), w = +s.match(/width="(\d+)"/)[1], h = +s.match(/height="(\d+)"/)[1], f = v >= 500 ? .16 / 1.5 : .5 / 4.4;
    return s.replace(/width="\d+" height="\d+"/, `style="width:${(w * f).toFixed(1)}mm;height:${(h * f).toFixed(1)}mm"`);
  };
  const boerse = l => `<div class="ag-boerse">${l.map(gstk).join("")}</div>`;
  const zieh = (pal, nMin, nMax, ok, rnd) => { for (let k = 0; k < 500; k++) { const l = Array.from({ length: z(nMin, nMax, rnd) }, () => pal[Math.floor(rnd() * pal.length)]); if (ok(l.reduce((s, v) => s + v, 0))) return l.sort((a, b) => b - a); } return [100]; };
  const verschieden = (n, f) => { const out = []; for (let k = 0; out.length < n && k < 400; k++) { const v = f(); if (v > 0 && !out.includes(v)) out.push(v); } return out; };
  const wenigste = c => GG().wenigste(c);

  // G1) Wie viel Geld ist das?
  T.BAUSTEINE.push({
    id: "geld-zaehlen", thema: "geld", titel: "Wie viel Geld ist das?", klassen: ["SEP 2", ...GELD], niveaus: [1, 2, 3], minuten: { 1: 5, 2: 6, 3: 7 }, symbole: ["lupe", "stift"],
    auftrag: n => n === 3 ? "Wie viel Geld ist das? Schrei-be Eu-ro und Cent auf." : "Wie viel Geld ist das? Schrei-be den Be-trag auf.",
    baue(n, rnd, D, cfg) {
      const zr = zrVon(cfg);
      const art = { 1: [[100, 200, 500, 1000], 3, 5, s => s <= 2000], 2: [[100, 200, 500, 1000, 2000, 5000, 10000, 20000], 4, 6, s => s <= 100000],
        3: [[1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000], 4, 7, s => s <= 10000 && s % 100 > 0 && s >= 100] }[n];
      // bis 20: nur Euro oder nur Cent; sonst nur Münzen und Scheine im Zahlenraum
      const ganz = zr === 20, pal = () => ganz ? T_wahl([[1, 2, 5, 10, 20], [100, 200, 500, 1000, 2000]], rnd) : art[0].filter(v => GG().stueckOk(v, zr));
      const bed = s => (ganz ? s <= 2000 : art[3](s)) && passtZ(s, "kz", zr);
      const l = []; for (let i = 0; i < 4; i++) l.push(zieh(pal(), art[1], art[2], s => bed(s) && !l.some(x => x.reduce((a, b) => a + b, 0) === s), rnd).sort(() => rnd() - .5));
      const zeile = ganz ? `${kasten(22)}` : n === 3 ? `${kasten(14)} € ${kasten(14)} ct` : `${kasten(22)} €`;
      return {
        html: `<div class="ag-2spalten">${l.map(x => `<div class="ag-feld">${boerse(x)}<div class="ag-antwort">${zeile}</div></div>`).join("")}</div>`,
        loesung: l.map((x, i) => `${i + 1}. ${n === 3 && !ganz ? sepT(x.reduce((a, b) => a + b, 0)) : nett(x.reduce((a, b) => a + b, 0))}`).join(" · "),
      };
    },
  });

  // G2) Mit möglichst wenigen Scheinen und Münzen
  T.BAUSTEINE.push({
    id: "geld-wenigste", thema: "geld", titel: "Möglichst wenige Scheine und Münzen", klassen: GELD, niveaus: [2, 3], minuten: { 2: 6, 3: 7 }, symbole: ["lupe", "stift"],
    auftrag: () => "Le-ge mit mög-lichst we-ni-gen Schei-nen und Mün-zen. Schrei-be auf.",
    baue(n, rnd, D, cfg) {
      const zr = zrVon(cfg), eMax = Math.min(999, zr || 999);
      const c = verschieden(4, () => n === 2 ? z(12, eMax, rnd) * 100 : z(11, Math.min(99, eMax), rnd) * 100 + z(1, 99, rnd));
      return {
        html: `<div class="ag-zeilen">${c.map(x => `<div><b>${nett(x)}</b> = ${kasten(130)}</div>`).join("")}</div>`,
        loesung: c.map(x => `${nett(x)} = ${wenigste(x).map(v => GG().wert(v)).join(" + ")}`).join("<br>"),
      };
    },
  });

  // G3) Mit drei, vier und fünf Scheinen
  const SCH = [500, 1000, 2000, 5000, 10000, 20000];
  const zerlege = (c, k, ab = SCH.length - 1) => { if (k === 0) return c === 0 ? [] : null; for (let i = ab; i >= 0; i--) { if (SCH[i] > c) continue; const r = zerlege(c - SCH[i], k - 1, i); if (r) return [SCH[i], ...r]; } return null; };
  T.BAUSTEINE.push({
    id: "geld-scheine", thema: "geld", titel: "Mit 3, 4 und 5 Scheinen", klassen: GELD, niveaus: [2, 3], minuten: { 2: 6, 3: 6 }, symbole: ["lupe", "stift"],
    auftrag: () => "Le-ge den Be-trag mit drei, vier und fünf Schei-nen.",
    baue(n, rnd, D, cfg) {
      const zr = zrVon(cfg), max = Math.min(n === 2 ? 20000 : 100000, zr ? zr * 100 : Infinity);
      const c = verschieden(2, () => { const v = z(n === 2 ? 3 : 10, max / 500, rnd) * 500; return [3, 4, 5].every(k => zerlege(v, k)) ? v : 0; });
      return {
        html: `<div class="ag-2spalten">${c.map(x => `<div class="ag-zeilen">${[3, 4, 5].map(k => `<div><b>${nett(x)}</b> = ${Array(k).fill(kasten(12)).join(" + ")}</div>`).join("")}</div>`).join("")}</div>`,
        loesung: c.map(x => [3, 4, 5].map(k => `${nett(x)} = ${zerlege(x, k).map(v => v / 100 + " €").join(" + ")}`).join("; ")).join("<br>") + "<br><span class='grau'>Andere Lösungen sind auch richtig.</span>",
      };
    },
  });

  // G4) Drei Schreibweisen in der Tabelle
  const betragS = (n, rnd) => n === 2 ? z(1, 19, rnd) * 100 + T_wahl([z(1, 9, rnd) * 10, z(11, 99, rnd)], rnd)
    : T_wahl([z(1, 99, rnd) * 100 + z(1, 9, rnd), z(1, 99, rnd), z(10, 99, rnd) * 100 + z(1, 99, rnd), z(1, 20, rnd) * 100, z(1, 9, rnd) * 100 + z(1, 9, rnd) * 10], rnd);
  function T_wahl(l, rnd) { return l[Math.floor(rnd() * l.length)]; }
  T.BAUSTEINE.push({
    id: "geld-schreibweisen", thema: "geld", titel: "Drei Schreibweisen", klassen: GELD, niveaus: [2, 3], minuten: { 2: 6, 3: 6 }, symbole: ["stift"],
    auftrag: () => "Schrei-be je-den Be-trag auf drei Ar-ten.",
    baue(n, rnd, D, cfg) {
      const c = verschieden(5, () => betragCt(n, rnd, zrVon(cfg))), sp = ["sep", "kz", "ct"];
      return {
        html: `<table class="ab-tab ag-tab"><tr><th>Euro und Cent</th><th>Kommazahl</th><th>nur Cent</th></tr>${c.map((x, i) => `<tr>${sp.map((f, j) => `<td>${j === i % 3 ? FORM[f](x) : ""}</td>`).join("")}</tr>`).join("")}</table>`,
        loesung: c.map(x => `${sepT(x)} = ${kzT(x)} = ${ctT(x)}`).join("<br>"),
      };
    },
  });

  // G5) Stellenwerttafel: Cent in Euro und Euro in Cent
  T.BAUSTEINE.push({
    id: "geld-stellenwert", thema: "geld", titel: "Stellenwerttafel Euro und Cent", klassen: GELD, niveaus: [2, 3], minuten: { 2: 6, 3: 7 }, symbole: ["stift"],
    auftrag: n => n === 2 ? "Tra-ge in die Ta-fel ein. Schrei-be mit Kom-ma." : "Tra-ge in die Ta-fel ein. Schrei-be in Eu-ro o-der in Cent.",
    baue(n, rnd, D, cfg) {
      const c = verschieden(5, () => betragCt(3, rnd, zrVon(cfg))).map((x, i) => ({ x, zuCt: n === 3 && i % 2 === 1 }));
      return {
        html: `<table class="ab-tab ag-stw"><tr><th></th><th>100 €</th><th>10 €</th><th class="ag-komma">1 €</th><th>10 ct</th><th>1 ct</th><th></th></tr>${c.map(({ x, zuCt }) =>
          `<tr><td class="ag-l">${zuCt ? kzT(x) : ctT(x)} =</td><td></td><td></td><td class="ag-komma"></td><td></td><td></td><td class="ag-l">${kasten(24)} ${zuCt ? "ct" : "€"}</td></tr>`).join("")}</table>
          <div class="ag-tipp">${D.w("Hin-ter dem Kom-ma ste-hen im-mer zwei Zif-fern. Ein lee-res Feld da-zwi-schen be-kommt ei-ne 0.")}</div>`,
        loesung: c.map(({ x, zuCt }) => zuCt ? `${kzT(x)} = ${ctT(x)}` : `${ctT(x)} = ${kzT(x)}`).join(" · "),
      };
    },
  });

  // G6) Beträge vergleichen
  const paarV = (n, rnd) => {
    if (n === 2) { const x = z(1, 19, rnd) * 100 + z(0, 9, rnd) * 10, y = T_wahl([x, x + 10, x - 10, x + 100, x - 100, z(1, 19, rnd) * 100 + z(0, 9, rnd) * 10], rnd); return [x, Math.max(10, y), "kz", T_wahl(["kz", "sep"], rnd)]; }
    const e = z(1, 9, rnd), ct = z(1, 9, rnd) * 10 + z(0, 9, rnd), v = z(11, 99, rnd);
    const p = T_wahl([[e * 100 + Math.floor(ct / 10), e * 100 + ct - ct % 10, "kz", "ct"], [z(1, 9, rnd), z(1, 9, rnd) * 10, "ct", "kz"], [v, v * 100, "ct", "kz"],
      [e * 100, e * 100, "ct", "kz"], [v * 100 + e, v * 100 + e, "sep", "kz"], [v * 100 + ct, v * 100 + ct + T_wahl([-100, 100, -1, 1], rnd), "kz", "ct"]], rnd);
    return rnd() < .5 ? p : [p[1], p[0], p[3], p[2]];
  };
  T.BAUSTEINE.push({
    id: "geld-vergleichen", thema: "geld", titel: "Beträge vergleichen", klassen: GELD, niveaus: [2, 3], minuten: { 2: 4, 3: 5 }, symbole: ["lupe", "stift"],
    auftrag: () => "Set-ze ein: <, > o-der =",
    baue(n, rnd, D, cfg) {
      const zr = zrVon(cfg), passt = ([a, b, fa, fb]) => passtZ(a, fa, zr) && passtZ(b, fb, zr);
      const l = Array.from({ length: 8 }, () => { let p; do { p = paarV(n, rnd); } while (!passt(p)); return p; });
      const zei = ([a, b]) => a < b ? "<" : a > b ? ">" : "=";
      return {
        html: `<div class="ag-2spalten ag-vgl">${l.map(([a, b, fa, fb]) => `<div><span>${FORM[fa](a)}</span><span class="ag-kreis"></span><span>${FORM[fb](b)}</span></div>`).join("")}</div>`,
        loesung: l.map((p, i) => `${i + 1}. ${FORM[p[2]](p[0])} ${zei(p)} ${FORM[p[3]](p[1])}`).join(" · "),
      };
    },
  });

  // G7) Verdoppeln und halbieren
  T.BAUSTEINE.push({
    id: "geld-doppelt-halb", thema: "geld", titel: "Doppelt und halb", klassen: GELD, niveaus: [2, 3], minuten: { 2: 5, 3: 6 }, symbole: ["stift"],
    auftrag: () => "Ver-dopp-le und hal-bie-re die Be-trä-ge.",
    baue(n, rnd, D, cfg) {
      const zr = zrVon(cfg), im = (g, erg) => () => { const v = g(); return passtZ(v, "kz", zr) && passtZ(erg(v), "kz", zr) && (zr !== 20 || v % 200 === 0) ? v : 0; };
      const d = verschieden(4, im(() => n === 2 ? z(1, 9, rnd) * 500 + T_wahl([0, 100, 200], rnd) : T_wahl([z(11, 49, rnd) * 1000 + T_wahl([0, 500], rnd), z(1, 9, rnd) * 100 + z(1, 9, rnd) * 10 + T_wahl([0, 5], rnd)], rnd), x => 2 * x));
      const h = verschieden(4, im(() => n === 2 ? z(1, 10, rnd) * 1000 + T_wahl([0, 200, 400, 600], rnd) : T_wahl([z(10, 49, rnd) * 2000 + T_wahl([0, 1000], rnd), z(1, 9, rnd) * 200 + z(1, 9, rnd) * 20], rnd), x => x / 2));
      const tab = (kopf, l) => `<table class="ab-tab ag-tab"><tr><th>Betrag</th><th>${kopf}</th></tr>${l.map(x => `<tr><td>${nett(x)}</td><td></td></tr>`).join("")}</table>`;
      return {
        html: `<div class="ag-2spalten">${tab("das Doppelte", d)}${tab("die Hälfte", h)}</div>`,
        loesung: "Doppelt: " + d.map(x => `${nett(x)} → ${nett(2 * x)}`).join(" · ") + "<br>Halb: " + h.map(x => `${nett(x)} → ${nett(x / 2)}`).join(" · "),
      };
    },
  });

  // G8) Restgeld
  T.BAUSTEINE.push({
    id: "geld-restgeld", thema: "geld", titel: "Wie viel Restgeld?", klassen: GELD, niveaus: [2, 3], minuten: { 2: 6, 3: 7 }, symbole: ["lupe", "stift"],
    auftrag: () => "Du be-zahlst mit dem Geld. Wie viel Rest-geld be-kommst du?",
    baue(n, rnd) {
      const l = verschieden(4, () => n === 2 ? T_wahl([z(1, 9, rnd) * 100, z(5, 95, rnd) * 10], rnd) : z(105, 4990, rnd)).map(p => {
        const mit = [200, 500, 1000, 2000, 5000, 10000].find(v => v > p * (1 + rnd() * .6)) || 10000;
        return [p, Math.max(mit, [200, 500, 1000, 2000, 5000, 10000].find(v => v > p))];
      });
      return {
        html: `<table class="ab-tab ag-tab ag-rest"><tr><th>Preis</th><th>Du bezahlst mit</th><th>Restgeld</th></tr>${l.map(([p, m]) => `<tr><td>${kzT(p)}</td><td>${gstk(m)}</td><td>${kasten(26)}</td></tr>`).join("")}</table>`,
        loesung: l.map(([p, m], i) => `${i + 1}. ${kzT(m)} − ${kzT(p)} = ${kzT(m - p)}`).join(" · "),
      };
    },
  });

  // G9) Plus und Minus mit Kommazahlen
  T.BAUSTEINE.push({
    id: "geld-rechnen", thema: "geld", titel: "Plus und Minus mit Geld", klassen: GELD, niveaus: [2, 3], minuten: { 2: 5, 3: 6 }, symbole: ["stift"],
    auftrag: n => n === 2 ? "Rech-ne aus. Zäh-le erst die Eu-ro, dann die Cent." : "Rech-ne aus.",
    baue(n, rnd) {
      const b = () => n === 2 ? z(1, 9, rnd) * 100 + z(0, 9, rnd) * 10 : z(1, 15, rnd) * 100 + z(1, 99, rnd);
      const l = Array.from({ length: 8 }, (_, i) => { let a = b(), c = b(); if (i % 2 && a < c) [a, c] = [c, a]; if (i % 2 && a === c) a += 100; return [a, c, i % 2 ? "−" : "+"]; });
      return {
        html: `<div class="ag-2spalten ag-zeilen">${l.map(([a, c, op]) => `<div>${kzT(a)} ${op} ${kzT(c)} = ${kasten(26)}</div>`).join("")}</div>`,
        loesung: l.map(([a, c, op], i) => `${i + 1}. ${kzT(op === "+" ? a + c : a - c)}`).join(" · "),
      };
    },
  });

  // G10) Einkaufen am Kiosk: Preisliste, Gesamtpreis, Rückgeld
  const KIOSK = [["Bre-zel", "Bre-zeln"], ["Muf-fin", "Muf-fins"], ["Ba-na-ne", "Ba-na-nen"], ["Ka-ka-o", "Ka-ka-o"], ["Was-ser", "Was-ser"], ["Kä-se-brot", "Kä-se-bro-te"],
    ["Müs-li-rie-gel", "Müs-li-rie-gel"], ["Ap-fel-saft", "Ap-fel-saft"], ["Bröt-chen", "Bröt-chen"], ["Jo-ghurt", "Jo-ghurt"]];
  T.BAUSTEINE.push({
    id: "geld-kiosk", thema: "geld", titel: "Einkaufen am Kiosk", klassen: GELD, niveaus: [2, 3], minuten: { 2: 7, 3: 8 }, symbole: ["lupe", "stift"],
    auftrag: n => n === 2 ? "Wie viel kos-tet das? Schau in die Preis-lis-te." : "Wie viel kos-tet das? Wie viel Rest-geld gibt es?",
    baue(n, rnd, D) {
      const ware = misch(KIOSK, rnd).slice(0, 6).map(w => ({ w, p: n === 2 ? z(5, 25, rnd) * 10 : z(16, 120, rnd) * 5 }));
      const best = Array.from({ length: 3 }, () => misch(ware, rnd).slice(0, n === 2 ? 2 : 3).map(x => ({ ...x, k: z(1, 2, rnd) })));
      const text = b => b.map(x => `${x.k} ${D.w(x.k === 1 ? x.w[0] : x.w[1])}`).join(", ").replace(/, ([^,]*)$/, " und $1");
      const summe = b => b.reduce((s, x) => s + x.k * x.p, 0);
      const mit = b => [500, 1000, 2000, 5000, 10000].find(v => v > summe(b)) || 10000;
      return {
        html: `<div class="ag-preise">${ware.map(x => `<span>${D.w(x.w[0])} <b>${kzT(x.p)}</b></span>`).join("")}</div>
          <div class="ag-zeilen">${best.map(b => `<div>${text(b)}${n === 3 ? ` – ${D.w("be-zahlt mit")} ${nett(mit(b))}` : ""}<br>${D.w("Das kos-tet")} ${kasten(26)}${n === 3 ? ` &nbsp; ${D.w("Rest-geld")} ${kasten(26)}` : ""}</div>`).join("")}</div>`,
        loesung: best.map((b, i) => `${i + 1}. ${kzT(summe(b))}${n === 3 ? `, Restgeld ${kzT(mit(b) - summe(b))}` : ""}`).join(" · "),
      };
    },
  });

  // G11) Gleiche Beträge finden
  T.BAUSTEINE.push({
    id: "geld-gleiche", thema: "geld", titel: "Gleiche Beträge finden", klassen: GELD, niveaus: [2, 3], minuten: { 2: 5, 3: 6 }, symbole: ["lupe", "stift"],
    auftrag: () => "Im-mer drei Kar-ten zei-gen den glei-chen Be-trag. Ma-le sie in der glei-chen Far-be an.",
    baue(n, rnd, D, cfg) {
      let c; const zr = zrVon(cfg), max = ctMax(cfg);
      if (n === 2 || (zr && zr <= 100)) c = verschieden(n === 2 ? 3 : 4, () => betragCt(n, rnd, zr));
      else { const e = z(1, 9, rnd), a = z(1, 9, rnd), b = z(1, 9, rnd); c = [e * 100 + a * 10 + b, e * 100 + b * 10 + a, e * 100 + a].filter((v, i, l) => l.indexOf(v) === i); while (c.length < 4) { const v = betragS(3, rnd); if (!c.includes(v) && v <= max) c.push(v); } }
      const karten = misch(c.flatMap(x => ["sep", "kz", "ct"].map(f => FORM[f](x))), rnd);
      return {
        html: `<div class="ag-karten">${karten.map(k => `<span>${k}</span>`).join("")}</div>`,
        loesung: c.map(x => `${sepT(x)} = ${kzT(x)} = ${ctT(x)}`).join("<br>"),
      };
    },
  });

  // G12) Beträge ordnen
  T.BAUSTEINE.push({
    id: "geld-ordnen", thema: "geld", titel: "Beträge ordnen", klassen: GELD, niveaus: [2, 3], minuten: { 2: 5, 3: 6 }, symbole: ["stift"],
    auftrag: n => n === 2 ? "Ord-ne die Be-trä-ge. Be-gin-ne mit dem kleins-ten." : "Schrei-be als Kom-ma-zahl und ord-ne. Be-gin-ne mit dem kleins-ten.",
    baue(n, rnd, D, cfg) {
      const max = ctMax(cfg);
      const reihen = Array.from({ length: 2 }, () => verschieden(5, () => betragS(n === 2 ? 2 : 3, rnd)).map(x => [x, n === 2 ? "kz" : T_wahl(x <= max ? ["kz", "sep", "ct"] : ["kz", "sep"], rnd)]));
      return {
        html: reihen.map(r => `<div class="ag-karten">${r.map(([x, f]) => `<span>${FORM[f](x)}</span>`).join("")}</div><div class="ag-zeilen"><div>${Array(5).fill(kasten(24)).join(" &lt; ")}</div></div>`).join(""),
        loesung: reihen.map(r => [...r].sort((a, b) => a[0] - b[0]).map(([x]) => kzT(x)).join(" < ")).join("<br>"),
      };
    },
  });

  // G13) Kassenbon prüfen
  const LADEN = ["Brot", "Milch", "Äpfel", "Käse", "Nudeln", "Reis", "Butter", "Eier", "Tomaten", "Saft", "Müsli", "Gurke", "Honig", "Kekse"];
  T.BAUSTEINE.push({
    id: "geld-kassenbon", thema: "geld", titel: "Kassenbon prüfen", klassen: GELD, niveaus: [2, 3], minuten: { 2: 6, 3: 7 }, symbole: ["lupe", "stift"],
    auftrag: () => "Stimmt die Sum-me? Kreu-ze an. Wenn nicht: Schrei-be die rich-ti-ge Sum-me auf.",
    baue(n, rnd, D) {
      const bons = Array.from({ length: 2 }, (_, i) => {
        const p = misch(LADEN, rnd).slice(0, n === 2 ? 3 : 4).map(w => [w, n === 2 ? z(5, 40, rnd) * 10 : z(50, 650, rnd)]);
        const s = p.reduce((a, x) => a + x[1], 0), falsch = (i + (rnd() < .5 ? 1 : 0)) % 2 === 0;
        return { p, s, gezeigt: falsch ? s + T_wahl([-100, 100, -10, 10], rnd) : s };
      });
      return {
        html: `<div class="ag-2spalten">${bons.map(b => `<div class="ag-bon">${b.p.map(([w, x]) => `<div><span>${D.w(w)}</span><span>${kzT(x)}</span></div>`).join("")}<div class="ag-summe"><span>Summe</span><span>${kzT(b.gezeigt)}</span></div>
          <div class="ag-check">☐ ${D.w("stimmt")} &nbsp; ☐ ${D.w("stimmt nicht")}</div><div>${D.w("Rich-tig:")} ${kasten(26)}</div></div>`).join("")}</div>`,
        loesung: bons.map((b, i) => `${i + 1}. ${b.gezeigt === b.s ? "stimmt" : `stimmt nicht, richtig: ${kzT(b.s)}`}`).join(" · "),
      };
    },
  });

  // Sicherheitsnetz Zahlenraum: Jede Geld-Aufgabe wird geprüft und bei Bedarf neu gebaut
  const zrOk = (h, zr) => {
    if (!zr) return true;
    let t = String(h).replace(/<svg[\s\S]*?<\/svg>/g, " | ").replace(/<[^>]+>/g, " | ").replace(/&nbsp;/g, " ");
    let ok = true;
    t = t.replace(/(\d+),(\d\d) ?€/g, (m, e) => { if (zr === 20 || +e > zr) ok = false; return " | "; });
    t = t.replace(/(\d+) € (\d+) ct/g, (m, e) => { if (zr === 20 || +e > zr) ok = false; return " | "; });
    t.replace(/(\d+) ?(ct|€)/g, (m, v) => { if (+v > zr) ok = false; });
    return ok;
  };
  T.BAUSTEINE.filter(b => b.thema === "geld").forEach(b => {
    const bau = b.baue;
    b.baue = function (n, rnd, D, cfg) { let e; for (let i = 0; i < 30; i++) { e = bau.call(this, n, rnd, D, cfg); if (zrOk(e.html + " | " + e.loesung, zrVon(cfg))) break; } return e; };
  });

  // ---------------- Ausgewertete Vorlagen (nur Kurzangaben) ----------------
  T.QUELLEN = [
    { datum: "2026-11-23", fach: "Mathematik", klasse: "SEP 2", art: "Arbeitsblatt (eigenes)", inhalt: "Hundertertafel: Zahl über Zeile und Spalte finden", bausteine: ["hunderter-raetsel"] },
    { datum: "2026-11-23", fach: "Mathematik", klasse: "SEP 2", art: "Präsentation (eigene)", inhalt: "Zahlen bis 100 mit Zehnerstangen und Einerwürfeln: Zahl bestimmen, Zahl zerlegen", bausteine: ["dienes", "zerlegen"] },
    { datum: "2026-11-23", fach: "Deutsch", klasse: "SEP 2", art: "Kartei (gekauft) – nur Aufgabenarten übernommen", inhalt: "Nomen finden und mit Artikel aufschreiben, Nomen in Lückensatz", bausteine: ["fangen-nomen", "luecke-nomen"] },
    { datum: "2026-11-23", fach: "Deutsch", klasse: "SEP 2", art: "Kartei (gekauft) – nur Aufgabenarten übernommen", inhalt: "Adjektive finden und aufschreiben, Adjektiv in Lückensatz", bausteine: ["fangen-adjektive", "luecke-adjektive"] },
    { datum: "2026-12-15", fach: "Mathematik", klasse: "Klasse 3", art: "Arbeitsheft (gekauft) – nur Aufgabenarten übernommen", inhalt: "Geld bis 1000 €, Kommaschreibweise: Geld zählen, möglichst wenige Scheine und Münzen, Schreibweisen, Stellenwerttafel Euro/Cent, gleiche Beträge finden, ordnen", bausteine: ["geld-zaehlen", "geld-wenigste", "geld-schreibweisen", "geld-stellenwert", "geld-gleiche", "geld-ordnen"] },
    { datum: "2026-12-15", fach: "Mathematik", klasse: "Klasse 3/4", art: "Übungsheft (gekauft) – nur Aufgabenarten übernommen", inhalt: "Geld bis 1000 €: zählen, mit 3, 4 und 5 Scheinen legen, verdoppeln und halbieren, Restgeld, vergleichen, Plus und Minus, Preisliste und Sachaufgaben", bausteine: ["geld-scheine", "geld-doppelt-halb", "geld-restgeld", "geld-vergleichen", "geld-rechnen", "geld-kiosk"] },
    { datum: "2026-12-15", fach: "Mathematik", klasse: "Klasse 3/4", art: "Werkstatt (gekauft) – nur Aufgabenarten übernommen", inhalt: "Stellenwerttafel, Schreibweisen, Beträge ordnen, addieren und subtrahieren, Kassenzettel prüfen, Überschlag", bausteine: ["geld-stellenwert", "geld-rechnen", "geld-kassenbon"] },
    { datum: "2026-11-23", fach: "Deutsch", klasse: "SEP 2", art: "Selbstlernheft (fremd) – nur Aufgabenarten übernommen", inhalt: "Verben: Bilder benennen, Buchstabensalat, Verben einkreisen, im Satz unterstreichen, zu Nomen passende Verben", bausteine: ["was-machen", "salat-verben", "fangen-verben", "unterstreichen-verben", "nomen-verben", "luecke-verben"] },
  ];

  T.baustein = id => T.BAUSTEINE.find(b => b.id === id);
  window.AUFGABEN = T;
})();

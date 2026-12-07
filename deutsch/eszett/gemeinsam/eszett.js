/* =====================================================================
   Das ß – gemeinsamer Code der Tafelbilder
   Wortliste, Bühne (1600 × 900, eingepasst), Karten, Wortdarstellung,
   Lehrkraftmenü und Kinderknöpfe nach GESTALTUNG.md.
   ===================================================================== */
(function () {
  "use strict";
  const E = {};
  // Ordner der Bilder relativ zu dieser Skriptdatei (gilt für jedes Tafelbild im Themenblock)
  const BASIS = (document.currentScript && document.currentScript.src || "").replace(/eszett\.js.*$/, "") + "bilder/";
  E.pfad = name => BASIS + name + ".webp";

  // Wortliste: k = ß | ss | s. Stelle und Selbstlaut werden berechnet.
  const LISTE = [
    ["fuss", "der Fuß"], ["floss", "das Floß"], ["blumenstrauss", "der Blumenstrauß"], ["strauss", "der Strauß"],
    ["giesskanne", "die Gießkanne"], ["kloss", "der Kloß"], ["sosse", "die Soße"], ["strasse", "die Straße"],
    ["fussball", "der Fußball"], ["grillspiess", "der Grillspieß"], ["griessbrei", "der Grießbrei"], ["grossmutter", "die Großmutter"],
    ["nuss", "die Nuss"], ["schloss", "das Schloss"], ["fluss", "der Fluss"], ["tasse", "die Tasse"], ["schluessel", "der Schlüssel"], ["kuss", "der Kuss"],
    ["sonne", "die Sonne"], ["hase", "der Hase"], ["rose", "die Rose"], ["nase", "die Nase"], ["maus", "die Maus"], ["haus", "das Haus"]
  ];
  const VOKAL = "aeiouäöü";
  E.W = LISTE.map(([id, mitArtikel]) => {
    const [artikel, w] = mitArtikel.split(" ");
    let k = "s", i = -1, n = 1;
    if (w.includes("ß")) { k = "ß"; i = w.indexOf("ß"); }
    else if (w.includes("ss")) { k = "ss"; i = w.indexOf("ss"); n = 2; }
    else if (id !== "sonne") i = w.lastIndexOf("s");
    let vs = i; while (vs > 0 && VOKAL.includes(w[vs - 1].toLowerCase())) vs--;
    const vokal = i > 0 ? w.slice(vs, i) : "";
    return { id, w, artikel, k, i, n, vs, ve: i, lang: k === "ß" || (k === "s" && vokal.length > 1),
      zwielaut: ["au", "ei", "eu", "äu"].includes(vokal.toLowerCase()), bild: E.pfad("karte-" + id) };
  });
  E.by = id => E.W.find(x => x.id === id);
  E.esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  E.mischen = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  E.bewegt = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  E.el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  // Wort als HTML. opt.markiere: s-Laut unterstreichen · opt.vokal: "lang"/"kurz" unter dem Selbstlaut · opt.luecke: Lückenfeld
  E.wortHtml = (x, opt = {}) => {
    const w = x.w, e = E.esc;
    if (x.i < 0) return e(w);
    let vor = w.slice(0, x.i);
    if (opt.vokal && x.vs < x.i) vor = e(w.slice(0, x.vs)) + `<span class="v ${opt.vokal}">${e(w.slice(x.vs, x.i))}</span>`; else vor = e(vor);
    const s = w.substr(x.i, x.n), nach = e(w.slice(x.i + x.n));
    if (opt.luecke) return vor + `<span class="luecke${opt.luecke === "ok" ? " ok" : ""}">${opt.luecke === "ok" ? e(s) : "&nbsp;"}</span>` + nach;
    return vor + (opt.markiere ? `<span class="m">${e(s)}</span>` : e(s)) + nach;
  };

  // Bühne einpassen
  E.buehne = () => {
    const fit = document.getElementById("fit"), S = document.getElementById("stage"); E.S = S; E.skala = 1;
    const passe = () => { const r = fit.getBoundingClientRect(); E.skala = Math.min(r.width / 1600, r.height / 900);
      S.style.transform = `scale(${E.skala})`; S.style.left = (r.width - 1600 * E.skala) / 2 + "px"; S.style.top = (r.height - 900 * E.skala) / 2 + "px"; };
    addEventListener("resize", passe); passe();
    return S;
  };
  E.setze = (el, x, y, w, h) => { el.style.left = x + "px"; el.style.top = y + "px"; if (w != null) el.style.width = w + "px"; if (h != null) el.style.height = h + "px"; return el; };

  // Karte: Bild eines Wortes (oder verdeckt)
  E.karte = (x, y, groesse) => { const k = E.setze(E.el("div", "karte"), x, y, groesse, groesse); E.S.appendChild(k); return k; };
  E.zeige = (k, wort) => {
    k.classList.remove("ok", "noch", "verdeckt", "neu");
    k.innerHTML = wort ? `<img src="${wort.bild}" alt="${E.esc(wort.artikel + " " + wort.w)}" draggable="false">` : "";
    void k.offsetWidth; k.classList.add("neu");
  };
  E.verdecke = k => { k.classList.remove("ok", "noch", "neu"); k.classList.add("verdeckt"); k.innerHTML = "?"; };
  E.status = (el, st) => { el.classList.remove("ok", "noch"); if (st) el.classList.add(st); };

  // Rückmeldung: ermutigend statt bloß richtig/falsch
  const LOB = ["Richtig!", "Super!", "Genau!", "Gut gehört!"];
  E.rueck = (el, st, text) => { el.className = "rueck" + (st ? " " + st : ""); el.textContent = text != null ? text : st === "ok" ? LOB[Math.floor(Math.random() * LOB.length)] : ""; };

  // Knöpfe
  E.knopf = (text, fn, cls) => { const b = E.el("button", "knopf" + (cls ? " " + cls : ""), E.esc(text)); b.type = "button"; if (fn) b.addEventListener("click", fn); return b; };
  E.schalter = (text, fn, an = false) => { const b = E.knopf(text); b.setAttribute("aria-pressed", an);
    b.addEventListener("click", () => { const v = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", v); fn(v); });
    b.setze = v => b.setAttribute("aria-pressed", !!v); return b; };
  // Auswahlgruppe im Lehrkraftmenü: optionen = [[wert, text], …]
  E.gruppe = (titel, optionen, wert, fn) => {
    const g = E.el("div", "gruppe", `<p class="glabel">${E.esc(titel)}</p>`);
    optionen.forEach(([v, t]) => { const b = E.knopf(t, () => { g.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); fn(v); });
      b.setAttribute("aria-pressed", v === wert); g.appendChild(b); });
    return g;
  };

  // Lehrkraftmenü und Kinderknöpfe (GESTALTUNG.md R1, R7)
  E.menue = opt => {
    const m = Lehrkraftmenue.baue(Object.assign({ buehne: E.S, start: "../", startText: "Zur Startseite „Das ß“" }, opt));
    document.body.classList.add("lkm-an"); return m;
  };
  E.kinder = (...kn) => Lehrkraftmenue.kinder(E.S, ...kn);

  // Ziehen mit Pointer Events (Koordinaten in Bühnen-Pixeln)
  E.ziehbar = (el, { start, bewege, ende } = {}) => {
    let zug = null;
    el.style.touchAction = "none"; el.style.cursor = "grab";
    el.addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (start && start() === false) return;
      e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) {}
      const sr = E.S.getBoundingClientRect();
      zug = { id: e.pointerId, ox: (e.clientX - sr.left) / E.skala - parseFloat(el.style.left), oy: (e.clientY - sr.top) / E.skala - parseFloat(el.style.top), x0: e.clientX, y0: e.clientY, los: false };
    });
    el.addEventListener("pointermove", e => {
      if (!zug || e.pointerId !== zug.id) return;
      if (!zug.los && Math.hypot(e.clientX - zug.x0, e.clientY - zug.y0) < 6) return;
      zug.los = true; el.style.transition = "none"; el.style.zIndex = 10;
      const sr = E.S.getBoundingClientRect(), x = (e.clientX - sr.left) / E.skala - zug.ox, y = (e.clientY - sr.top) / E.skala - zug.oy;
      E.setze(el, x, y); if (bewege) bewege(x, y);
    });
    const fertig = e => { if (!zug || e.pointerId !== zug.id) return; const los = zug.los; zug = null; el.style.transition = ""; el.style.zIndex = "";
      if (ende) ende(parseFloat(el.style.left), parseFloat(el.style.top), los); };
    el.addEventListener("pointerup", fertig); el.addEventListener("pointercancel", fertig);
  };

  window.Eszett = E;
})();

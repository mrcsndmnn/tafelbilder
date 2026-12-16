/* =====================================================================
   Zahlenstrahl bis 1000 – Grundgerüst der Druckvorlagen
   Druck.start({ id, titel, auftrag, optionen, niveau, farben, mitLoesung, ohneKopf, klassensatz, extraSteuer, baue })
     baue(cfg, rnd, loesung, nummer) → Array von Seiten-Inhalten (HTML-Text oder Element)
     klassensatz (aus): Nummernfeld für mehrere verschiedene Blätter (je eigene Blatt-Nummer), Lösungen am Ende
   Die Zufallszahlen hängen nur an der Blatt-Nummer: gleiche Nummer = gleiches Blatt.
   ===================================================================== */
(function () {
  "use strict";
  const D = {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const laden = (k, std) => { try { const v = localStorage.getItem("zs-druck-" + k); return v === null ? std : JSON.parse(v); } catch (e) { return std; } };
  const merken = (k, v) => { try { localStorage.setItem("zs-druck-" + k, JSON.stringify(v)); } catch (e) {} };
  // Ordner mit jsPDF und html2canvas (liegen im Projekt, nichts wird aus dem Internet geladen)
  const LIB = (() => { try { return new URL("../../../gemeinsam/lib/", document.currentScript.src).href; } catch (e) { return "../../../gemeinsam/lib/"; } })();
  const ladeSkript = src => new Promise((ok, fehl) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => fehl(new Error("Datei nicht gefunden: " + src)); document.head.appendChild(s); });
  const neueNummer = () => 1000 + Math.floor(Math.random() * 9000);
  D.esc = esc;
  D.sterne = n => "★".repeat(n) + "☆".repeat(3 - n);

  D.start = def => {
    const cfg = laden(def.id, {});
    (def.optionen || []).forEach(o => { if (cfg[o.key] === undefined || (o.werte && !o.werte.some(w => w.wert === cfg[o.key]))) cfg[o.key] = o.std; });
    if (def.niveau !== false && ![1, 2, 3].includes(cfg.niveau)) cfg.niveau = 1;
    if (typeof cfg.farben !== "boolean") cfg.farben = false;
    if (typeof cfg.loesung !== "boolean") cfg.loesung = false;
    if (def.klassensatz && !(cfg.saetze >= 1 && cfg.saetze <= 30)) cfg.saetze = 1;
    let nr = neueNummer();

    // ---------- Steuerleiste ----------
    const st = document.createElement("div"); st.className = "steuer";
    st.innerHTML = `<h1>${esc(def.titel)} <span class="klein">– Druckvorlage</span></h1>
      <a class="zurueck" href="../"><span aria-hidden="true">←</span> Start</a>`;
    const gruppe = (label, optionen, aktiv, onWahl) => {
      const g = document.createElement("div"); g.className = "gruppe"; g.setAttribute("role", "group"); g.setAttribute("aria-label", label);
      g.innerHTML = `<span class="glabel">${esc(label)}</span>`;
      const kn = optionen.map(o => {
        const b = document.createElement("button"); b.type = "button"; b.innerHTML = o.text; if (o.aria) b.setAttribute("aria-label", o.aria);
        b.setAttribute("aria-pressed", o.wert === aktiv);
        b.addEventListener("click", () => { kn.forEach((x, i) => x.setAttribute("aria-pressed", optionen[i].wert === o.wert)); onWahl(o.wert); });
        g.appendChild(b); return b;
      });
      g.knoepfe = kn; return g;
    };
    const schalter = (text, an, onWechsel) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.setAttribute("aria-pressed", !!an);
      b.addEventListener("click", () => { const v = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", v); onWechsel(v); });
      return b;
    };
    const aendern = (k, v) => { cfg[k] = v; merken(def.id, cfg); zeichne(); };
    if (def.niveau !== false) st.appendChild(gruppe("Niveau", [1, 2, 3].map(i => ({ wert: i, text: "★".repeat(i), aria: "Niveau " + i })), cfg.niveau, v => aendern("niveau", v)));
    (def.optionen || []).forEach(o => {
      if (o.werte) { const g = gruppe(o.label, o.werte, cfg[o.key], v => aendern(o.key, v)); g.dataset.key = o.key; st.appendChild(g); }
      else st.appendChild(schalter(o.label, cfg[o.key], v => aendern(o.key, v)));
    });
    if (def.farben !== false) st.appendChild(schalter("Farben", cfg.farben, v => aendern("farben", v)));
    const nrBox = document.createElement("div"); nrBox.className = "gruppe";
    nrBox.innerHTML = `<label class="glabel" for="blattnr">Blatt</label><input id="blattnr" type="number" min="1" max="99999" inputmode="numeric">`;
    const inp = nrBox.querySelector("input"); inp.value = nr;
    // Zahlenfelder: kurz warten, damit die Pfeile im Feld (Safari) nicht bei jedem Schritt alles neu zeichnen
    let warteNr = null;
    inp.addEventListener("change", () => { clearTimeout(warteNr); warteNr = setTimeout(() => { const v = parseInt(inp.value, 10); if (v > 0) { if (v !== nr) { nr = v; zeichne(); } } else inp.value = nr; }, 350); });
    const misch = document.createElement("button"); misch.type = "button"; misch.textContent = "Neu mischen";
    misch.addEventListener("click", () => { nr = neueNummer(); inp.value = nr; zeichne(); });
    nrBox.appendChild(misch); st.appendChild(nrBox);
    if (def.klassensatz) {
      const ks = document.createElement("div"); ks.className = "gruppe";
      ks.innerHTML = `<label class="glabel" for="saetze">Klassensatz</label><input id="saetze" type="number" min="1" max="30" inputmode="numeric" value="${cfg.saetze}"><span class="klein">verschiedene Blätter (1–30)</span>`;
      const si = ks.querySelector("input");
      const setze = () => { const v = Math.max(1, Math.min(30, parseInt(si.value, 10) || 1)); si.value = v; aendern("saetze", v); };
      let warteKs = null;
      si.addEventListener("change", () => { clearTimeout(warteKs); warteKs = setTimeout(setze, 350); });
      const kb = document.createElement("button"); kb.type = "button"; kb.textContent = "Klassensatz erstellen"; kb.addEventListener("click", setze);
      ks.appendChild(kb); st.appendChild(ks);
    }
    if (def.mitLoesung !== false) st.appendChild(schalter("Lösungsblatt zeigen", cfg.loesung, v => aendern("loesung", v)));
    const db = document.createElement("div"); db.className = "druckbox";
    const dk = document.createElement("button"); dk.type = "button"; dk.className = "haupt"; dk.textContent = "Drucken"; dk.addEventListener("click", () => drucken());
    const pk = document.createElement("button"); pk.type = "button"; pk.textContent = "Als PDF speichern"; pk.addEventListener("click", () => alsPdf(pk));
    const knz = document.createElement("div"); knz.className = "druck-knoepfe"; knz.append(dk, pk);
    db.appendChild(knz); db.insertAdjacentHTML("beforeend", '<span class="klein">Drucken: oder Strg + P (Mac: ⌘ + P)</span>'); st.appendChild(db);
    if (def.extraSteuer) def.extraSteuer(st, cfg);
    document.body.appendChild(st);

    const vorschau = document.createElement("main"); vorschau.className = "vorschau"; vorschau.setAttribute("aria-label", "Vorschau der Blätter");
    document.body.appendChild(vorschau);

    let lauf = 0;   // Klassensatz: Blätter nach und nach aufbauen, damit der Browser bedienbar bleibt
    const fortschritt = document.createElement("p"); fortschritt.className = "klein nicht-drucken"; fortschritt.hidden = true;
    fortschritt.style.cssText = "flex-basis:100%;margin:0;font-weight:700"; st.appendChild(fortschritt);
    // Klassensatz: Die Vorschau zeigt nur das erste Blatt (spart Speicher, z. B. auf dem iPad).
    // Alle Blätter entstehen erst beim Drucken: erst alle Aufgabenblätter, dann alle Lösungen.
    let vollstaendig = false;
    function drucken() {
      const saetze = def.klassensatz ? cfg.saetze : 1;
      if (saetze <= 1 || vollstaendig) { window.print(); return; }
      zeichne(true, () => {
        fortschritt.hidden = false; fortschritt.textContent = `Alle ${saetze} Blätter sind fertig. `;
        const jetzt = document.createElement("button"); jetzt.type = "button"; jetzt.className = "haupt"; jetzt.textContent = "Jetzt drucken";
        jetzt.addEventListener("click", () => window.print()); fortschritt.appendChild(jetzt);
        try { window.print(); } catch (e) {}
      });
    }
    // PDF-Datei: jede Seite wird als Bild (ca. 190 dpi) auf eine A4-Seite gelegt – gleiches Aussehen wie in der Vorschau
    let pdfLaeuft = false;
    async function alsPdf(knopf) {
      if (pdfLaeuft) return; pdfLaeuft = true; knopf.disabled = true;
      const meldung = t => { fortschritt.hidden = false; fortschritt.textContent = t; };
      try {
        meldung("PDF wird vorbereitet …");
        if (!window.jspdf) await ladeSkript(LIB + "jspdf.umd.min.js?v=4.2.1");
        if (!window.html2canvas) await ladeSkript(LIB + "html2canvas.min.js?v=1.4.1");
        const saetze = def.klassensatz ? cfg.saetze : 1;
        if (saetze > 1 && !vollstaendig) await new Promise(fertig => zeichne(true, fertig));
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        document.body.classList.add("pdf-modus");
        const blaetter = [...vorschau.querySelectorAll(".blatt")];
        const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
        for (let i = 0; i < blaetter.length; i++) {
          meldung(`PDF wird erstellt … Seite ${i + 1} von ${blaetter.length}`);
          await new Promise(r => setTimeout(r, 0));          // Seite bleibt bedienbar, Anzeige wird aktualisiert
          const c = await window.html2canvas(blaetter[i], { scale: 2, backgroundColor: "#ffffff", logging: false, useCORS: true });
          if (i) doc.addPage("a4", "portrait");
          doc.addImage(c.toDataURL("image/jpeg", .92), "JPEG", 0, 0, 210, 297, undefined, "FAST");
          c.width = c.height = 0;                              // Speicher sofort freigeben (wichtig auf dem iPad)
        }
        const name = String(def.titel || "Arbeitsblatt").replace(/[^A-Za-z0-9ÄÖÜäöüß]+/g, "-").replace(/^-|-$/g, "");
        doc.save(`${name}-Blatt-${nr}${saetze > 1 ? "-bis-" + (nr + saetze - 1) : ""}.pdf`);
        meldung(`PDF ist fertig (${blaetter.length} ${blaetter.length === 1 ? "Seite" : "Seiten"}). Es liegt im Download-Ordner.`);
        setTimeout(() => { if (!pdfLaeuft) fortschritt.hidden = true; }, 6000);
      } catch (e) {
        meldung("Das PDF konnte nicht erstellt werden: " + (e && e.message ? e.message : e));
      } finally {
        document.body.classList.remove("pdf-modus"); pdfLaeuft = false; knopf.disabled = false;
        if (vollstaendig && def.klassensatz && cfg.saetze > 1) zeichne();   // zurück zur Vorschau mit dem ersten Blatt
      }
    }
    window.addEventListener("beforeprint", () => { if (def.klassensatz && cfg.saetze > 1 && !vollstaendig) zeichne(true, null, true); });
    window.addEventListener("afterprint", () => { if (vollstaendig) setTimeout(() => zeichne(), 300); });
    function zeichne(alle, wennFertig, sofort) {
      vorschau.innerHTML = ""; vollstaendig = false;
      const meinLauf = ++lauf, auftraege = [];
      const sorten = [false].concat(def.mitLoesung !== false && cfg.loesung ? [true] : []);
      const saetze = def.klassensatz ? cfg.saetze : 1, bis = alle ? saetze : 1;
      sorten.forEach(loes => { for (let k = 0; k < bis; k++) auftraege.push([loes, k]); });
      if (saetze > 1 && !alle) vorschau.insertAdjacentHTML("beforeend", `<p class="nicht-drucken ks-hinweis">Vorschau: Blatt Nr. ${nr} mit Lösung. Beim Drucken entstehen alle ${saetze} Blätter (Nr. ${nr} bis ${nr + saetze - 1}).</p>`);
      const eins = ([loes, k]) => {
        const bnr = nr + k;
        const rnd = Strahl.zufallMit(bnr * 7919 + 17);      // gleiche Nummer → gleiche Zahlen (Aufgabe und Lösung)
        const seiten = def.baue(cfg, rnd, loes, bnr);
        seiten.forEach((inhalt, si) => {
          const b = document.createElement("section"); b.className = "blatt" + (cfg.farben ? " farben" : "");
          b.setAttribute("aria-label", (loes ? "Lösung" : "Arbeitsblatt") + (seiten.length > 1 ? " Seite " + (si + 1) : ""));
          const innen = document.createElement("div"); innen.className = "innen"; b.appendChild(innen);
          if (!def.ohneKopf) {
            innen.insertAdjacentHTML("beforeend", `<div class="b-kopf"><span class="feld">Name:</span><span class="feld kurz">Datum:</span></div>
              <div class="b-titel"><h2>${esc(def.titel)}</h2>${loes ? '<span class="loesung">Lösung</span>' : ""}${def.niveau !== false ? `<span class="sterne" aria-label="Niveau ${cfg.niveau}">${D.sterne(cfg.niveau)}</span>` : ""}${saetze > 1 ? `<span class="blattnr">Nr. ${bnr}</span>` : ""}</div>`);
          }
          if (typeof inhalt === "string") innen.insertAdjacentHTML("beforeend", inhalt); else innen.appendChild(inhalt);
          const info = def.info ? def.info(cfg) : "";
          innen.insertAdjacentHTML("beforeend", `<div class="b-fuss">Blatt ${bnr}${def.niveau !== false ? " · Niveau " + cfg.niveau : ""}${info ? " · " + esc(info) : ""}${loes ? " · Lösung" : ""}</div>`);
          vorschau.appendChild(b);
          if (def.nachher) def.nachher(b, cfg, loes);
        });
      };
      const fertig = () => { fortschritt.hidden = true; vollstaendig = !!alle; if (def.nachZeichnen) def.nachZeichnen(cfg); if (wennFertig) wennFertig(); };
      if (auftraege.length <= 2 || sofort) { auftraege.forEach(eins); fertig(); return; }
      let i = 0;
      const schritt = () => {
        if (meinLauf !== lauf) return;                 // inzwischen neu gestartet
        const ende = Date.now() + 120;
        while (i < auftraege.length && Date.now() < ende) eins(auftraege[i++]);
        if (i < auftraege.length) { fortschritt.hidden = false; fortschritt.textContent = `Klassensatz wird zum Drucken erstellt … ${i} von ${auftraege.length} Blättern.`; setTimeout(schritt, 0); }
        else fertig();
      };
      schritt();
    }
    zeichne();
    return { zeichne, cfg };
  };

  // Strahl für den Druck (Maße in mm)
  D.strahl = (ziel, o) => Strahl.zeichneStrahl(ziel, Object.assign({ L: 6, schrift: 4.6, dicke: .4, links: 5, rechts: 7 }, o, {
    breiteCss: o.breite + "mm", hoeheCss: o.hoehe + "mm" }));

  window.Druck = D;
})();

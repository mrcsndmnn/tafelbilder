/* =====================================================================
   Übungsrunde – Hilfsmodul für Tafelbilder (Rundenmodus)
   Einbinden:  <script src="…/gemeinsam/uebungsrunde/runde-client.js"></script>
   Aufruf im iframe mit ?modus=runde&niveau=2. Ohne diesen Zusatz tut das Modul nichts.
   Das Tafelbild meldet sich mit
     Runde.verbinde({ id, neueAufgabe(niveau, ausschliessen), hilfe(an), zuruecksetzen() })
   und meldet Aufgaben mit Runde.gestartet(aufgabeId) und Runde.fertig({ ohneFehler }).
   Elemente mit data-runde="aus" sind im Rundenmodus ausgeblendet, ebenso Kopf- und Fußleisten.
   ===================================================================== */
(function () {
  "use strict";
  const p = new URLSearchParams(location.search);
  const aktiv = p.get("modus") === "runde" && window.parent !== window;
  const R = { aktiv, niveau: [1, 2, 3].includes(+p.get("niveau")) ? +p.get("niveau") : null, hilfeAn: false };
  let def = null, aufgabeId = null;

  if (aktiv) {
    document.documentElement.classList.add("runde-modus");
    const st = document.createElement("style");
    st.textContent = ".runde-modus .kopf,.runde-modus .leiste,.runde-modus .fuss:not(g),.runde-modus [data-runde=\"aus\"]{display:none!important}" +
      ".runde-modus body{background:transparent}";
    document.head.appendChild(st);
  }
  const sende = (typ, daten) => { if (aktiv) parent.postMessage(Object.assign({ quelle: "uebungsrunde", typ }, daten || {}), location.origin); };

  // Ausgeblendete Kopfleiste oben abschneiden (oben = Höhe in Bühnen-Pixeln), damit das Tafelbild größer wird
  let oben = 0;
  const passe = () => {
    const fit = document.getElementById("fit"); if (!fit || !oben) return;
    const W = innerWidth, H = innerHeight, f = Math.min(W / 1600, H / (900 - oben));
    fit.style.cssText = `position:fixed;left:0;width:${W}px;top:${-oben * f}px;height:${H + oben * f}px`;
  };
  if (aktiv) addEventListener("resize", passe);
  R.verbinde = d => {
    def = d;
    if (aktiv && d.oben) { oben = d.oben; passe(); dispatchEvent(new Event("resize")); }
    sende("bereit", { id: d.id, version: 1 });
  };
  R.gestartet = id => { aufgabeId = String(id); sende("aufgabe-gestartet", { aufgabeId }); };
  // ohneFehler: beim ersten Versuch gelöst? Mit Hilfe oder nach Fehlversuch zählt „mit Hilfe“ (nie „falsch“)
  R.fertig = ({ ohneFehler = true } = {}) => {
    if (!aktiv || aufgabeId === null) return;
    sende("aufgabe-fertig", { aufgabeId, ergebnis: ohneFehler && !R.hilfeAn ? "richtig" : "mit-hilfe" });
    aufgabeId = null;
  };
  R.offen = () => aufgabeId !== null;

  addEventListener("message", e => {
    if (!aktiv || e.origin !== location.origin || e.source !== parent) return;
    const d = e.data || {}; if (d.quelle !== "uebungsrunde" || !def) return;
    if (d.typ === "neue-aufgabe") { aufgabeId = null; def.neueAufgabe(R.niveau = d.niveau || R.niveau || 1, d.ausschliessen || []); }
    else if (d.typ === "hilfe") { R.hilfeAn = !!d.an; if (def.hilfe) def.hilfe(R.hilfeAn); }
    else if (d.typ === "zuruecksetzen") { aufgabeId = null; if (def.zuruecksetzen) def.zuruecksetzen(); else def.neueAufgabe(R.niveau || 1, []); }
  });
  // ---------------- Einstellungen aus einem Aufgaben-Paket ----------------
  // ?einst=<base64url-JSON {Speicherschlüssel: Wert}> (im Paket, auch leer) oder ?modus=einstellen (Paket-Bauer):
  // Das Tafelbild liest und schreibt seine Einstellungen dann in einem eigenen Speicher im Arbeitsspeicher.
  // So gelten genau die Einstellungen aus dem Paket, und die Einstellungen des Geräts bleiben unberührt.
  // Im Modus „einstellen“ liefert Runde.einstellungen() die Einstellungen, die die Lehrkraft geändert hat.
  const einstRoh = p.get("einst"), einstellen = p.get("modus") === "einstellen";
  R.einstellen = einstellen;
  if (einstRoh !== null || einstellen) {
    let start = {};
    try {
      const b = atob(String(einstRoh || "").replace(/-/g, "+").replace(/_/g, "/")), u = new Uint8Array(b.length);
      for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      start = einstRoh ? JSON.parse(new TextDecoder().decode(u)) : {};
    } catch (e) { start = {}; }
    if (!start || typeof start !== "object" || Array.isArray(start)) start = {};
    const mem = new Map(Object.entries(start).filter(([, v]) => typeof v === "string"));
    let lokal = null; try { lokal = window.localStorage; } catch (e) {}
    if (lokal) {
      const SP = Storage.prototype, get = SP.getItem, set = SP.setItem, rem = SP.removeItem;
      // Nur Änderungen nach einer Eingabe der Lehrkraft zählen (nicht das, was die Seite beim Laden selbst speichert)
      let beruehrt = false; const geaendert = new Set();
      if (einstellen) ["pointerdown", "keydown", "change", "input"].forEach(t => addEventListener(t, () => { beruehrt = true; }, true));
      SP.getItem = function (k) { if (this !== lokal) return get.call(this, k); k = String(k); return mem.has(k) ? mem.get(k) : null; };
      SP.setItem = function (k, v) {
        if (this !== lokal) return set.call(this, k, v);
        k = String(k); v = String(v);
        if (mem.get(k) !== v) { mem.set(k, v); if (beruehrt) geaendert.add(k); }
      };
      SP.removeItem = function (k) { if (this !== lokal) return rem.call(this, k); mem.delete(String(k)); };
      R.einstellungen = () => {
        const o = {};
        new Set([...Object.keys(start), ...geaendert]).forEach(k => { if (mem.has(k)) o[k] = mem.get(k); });
        return o;
      };
    }
  }

  window.Runde = R;
})();

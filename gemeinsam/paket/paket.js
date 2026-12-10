/* =====================================================================
   Aufgaben-Pakete – gemeinsamer Kern (siehe auftraege/aufgaben-pakete.md)
   Paket kodieren/dekodieren und prüfen, Ergebnis-Zeile bauen/lesen,
   Prüfsumme (CRC-16), Speicher-Helfer mit try/catch, QR-Code als SVG.

   Datenschutz: Das Kürzel eines Kindes wird von diesem Modul nie in einen
   Link geschrieben und nie an fetch übergeben. fetch lädt nur die öffentlichen
   thema.json-Dateien der Tafelbilder aus diesem Repository.
   ===================================================================== */
(function () {
  "use strict";
  const P = {};
  // Wurzel der Seite = Ordner über „gemeinsam/“ (Links stimmen aus jeder Ordnertiefe und auf jeder Domain)
  P.WURZEL = (document.currentScript && document.currentScript.src || "").replace(/gemeinsam\/paket\/paket\.js.*$/, "");
  P.GRENZE = { tafeln: 8, aufgaben: 40, anzahl: 20, titel: 40, einst: 12, einstWert: 120 };
  P.PFAD_MUSTER = /^[a-z0-9-]+(\/[a-z0-9-]+)*$/;
  P.KUERZEL_MUSTER = /^[A-Z0-9]{1,4}$/;
  P.MAX_ALTER = 24 * 60 * 60 * 1000;   // Stände auf dem iPad: höchstens 24 Stunden

  // ---------------- base64url (UTF-8) ----------------
  P.b64 = text => {
    const b = new TextEncoder().encode(text); let s = "";
    b.forEach(x => { s += String.fromCharCode(x); });
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  P.unb64 = s => {
    if (!/^[A-Za-z0-9_-]+$/.test(s)) throw new Error("kein base64url");
    s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "=";
    const bin = atob(s), b = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8", { fatal: true }).decode(b);
  };

  // ---------------- Paket ----------------
  P.neueId = () => {
    const z = "abcdefghijklmnopqrstuvwxyz0123456789", r = new Uint8Array(4);
    (window.crypto || window.msCrypto).getRandomValues(r);
    return [...r].map(x => z[x % 36]).join("");
  };
  P.kodiere = p => P.b64(JSON.stringify({ v: 1, id: p.id, t: p.t, a: p.a, o: { hilfe: p.o.hilfe ? 1 : 0, ueberspringen: p.o.ueberspringen ? 1 : 0 } }));
  P.link = (p, basis) => (basis || P.WURZEL) + "p/#" + P.kodiere(p);
  // Aufbau und Grenzen prüfen (ohne thema.json). Liefert das bereinigte Paket oder null.
  P.dekodiere = frag => {
    try {
      const p = JSON.parse(P.unb64(String(frag || "").replace(/^#/, "")));
      if (!p || p.v !== 1 || typeof p.id !== "string" || !/^[a-z0-9]{4}$/.test(p.id)) return null;
      if (typeof p.t !== "string" || !p.t.trim() || p.t.length > P.GRENZE.titel) return null;
      if (!Array.isArray(p.a) || !p.a.length || p.a.length > P.GRENZE.tafeln) return null;
      let summe = 0;
      for (const x of p.a) {
        if (!Array.isArray(x) || (x.length !== 4 && x.length !== 5)) return null;
        const [pfad, id, stufe, anzahl, einst] = x;
        if (x.length === 5 && !P.einstOk(einst)) return null;
        if (typeof pfad !== "string" || !P.PFAD_MUSTER.test(pfad) || typeof id !== "string" || !/^[a-z0-9-]+$/.test(id)) return null;
        if (![1, 2, 3].includes(stufe) || !Number.isInteger(anzahl) || anzahl < 1 || anzahl > P.GRENZE.anzahl) return null;
        summe += anzahl;
      }
      if (summe > P.GRENZE.aufgaben) return null;
      const o = p.o && typeof p.o === "object" ? p.o : {};
      return { v: 1, id: p.id, t: p.t.trim(), a: p.a.map(x => x.slice()), o: { hilfe: o.hilfe ? 1 : 0, ueberspringen: o.ueberspringen ? 1 : 0 } };
    } catch (e) { return null; }
  };
  // thema.json laden (nur öffentliche Dateien des Repos, ohne Kinderdaten)
  const themen = {};
  P.thema = pfad => themen[pfad] || (themen[pfad] = fetch(P.WURZEL + pfad + "/thema.json", { cache: "no-cache" })
    .then(r => { if (!r.ok) throw new Error("thema.json fehlt"); return r.json(); }));
  // Einstellungen einer Aufgabe: { Speicherschlüssel: Wert als Text }, klein gehalten (passt in den QR-Code)
  P.einstOk = e => !!e && typeof e === "object" && !Array.isArray(e) && Object.keys(e).length <= P.GRENZE.einst &&
    Object.entries(e).every(([k, v]) => /^[A-Za-z0-9._:-]{1,40}$/.test(k) && typeof v === "string" && v.length <= P.GRENZE.einstWert);
  // Teil eines Pakets als Liste; Einstellungen nur, wenn es welche gibt
  P.teil = (pfad, id, stufe, anzahl, einst) => einst && Object.keys(einst).length ? [pfad, id, stufe, anzahl, einst] : [pfad, id, stufe, anzahl];
  // Nur Tafelbilder, die selbst prüfen: Ohne Lehrkraft kommt das Kind sonst nie zu „Weiter“.
  P.paketfaehig = t => !!t && t.runde === true && t.paket !== false && t.pruefung !== "lehrkraft";
  // Vollständige Prüfung: Tafelbild steht in thema.json, ist paketfähig und kennt die Stufe.
  // Liefert { paket, teile: [{ pfad, id, stufe, anzahl, tafel, thema }] } oder null.
  P.pruefe = async frag => {
    const p = typeof frag === "string" ? P.dekodiere(frag) : frag;
    if (!p) return null;
    try {
      const teile = [];
      for (const [pfad, id, stufe, anzahl, einst] of p.a) {
        const th = await P.thema(pfad);
        const t = (th.tafelbilder || []).find(x => x.id === id);
        if (!P.paketfaehig(t)) return null;
        if (Array.isArray(t.niveaus) && t.niveaus.length && !t.niveaus.includes(stufe)) return null;
        teile.push({ pfad, id, stufe, anzahl, einst: einst || {}, tafel: t, thema: th });
      }
      return { paket: p, teile };
    } catch (e) { return null; }
  };
  P.anzahlGesamt = p => p.a.reduce((s, x) => s + x[3], 0);

  // ---------------- Prüfsumme CRC-16/CCITT-FALSE ----------------
  P.crc16 = text => {
    const b = new TextEncoder().encode(text); let c = 0xffff;
    for (const x of b) { c ^= x << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; }
    return c.toString(16).padStart(4, "0");
  };

  // ---------------- Ergebnis-Zeile ----------------
  // TB1|<paketId>|<Kürzel>|<Minuten>|id:anzahl:richtig:mitHilfe:offen,…|<crc>
  P.ergebnisZeile = ({ paketId, kuerzel, minuten, teile }) => {
    const kern = ["TB1", paketId, kuerzel, Math.max(0, Math.round(minuten || 0)),
      teile.map(t => [t.id, t.anzahl, t.richtig, t.hilfe, t.offen].join(":")).join(",")].join("|");
    return kern + "|" + P.crc16(kern);
  };
  // Liefert { paketId, kuerzel, minuten, teile } oder { fehler: "kennung" | "pruefsumme" | "aufbau" }
  P.leseErgebnis = text => {
    const s = String(text || "").trim();
    if (!s.startsWith("TB1|")) return { fehler: "kennung" };
    const i = s.lastIndexOf("|"), kern = s.slice(0, i), crc = s.slice(i + 1);
    if (P.crc16(kern) !== crc.toLowerCase()) return { fehler: "pruefsumme" };
    const t = kern.split("|");
    if (t.length !== 5 || !/^[a-z0-9]{4}$/.test(t[1]) || !P.KUERZEL_MUSTER.test(t[2]) || !/^\d{1,3}$/.test(t[3])) return { fehler: "aufbau" };
    const teile = t[4].split(",").map(x => x.split(":")).map(([id, ...z]) => {
      const [anzahl, richtig, hilfe, offen] = z.map(Number);
      return { id, anzahl, richtig, hilfe, offen };
    });
    if (!teile.length || teile.some(x => !x.id || [x.anzahl, x.richtig, x.hilfe, x.offen].some(n => !Number.isInteger(n) || n < 0) || x.richtig + x.hilfe + x.offen !== x.anzahl)) return { fehler: "aufbau" };
    return { paketId: t[1], kuerzel: t[2], minuten: +t[3], teile };
  };

  // ---------------- Speicher (immer mit try/catch: privates Surfen auf dem iPad) ----------------
  const sp = art => { try { return art === "session" ? window.sessionStorage : window.localStorage; } catch (e) { return null; } };
  P.lies = (art, k) => { try { const s = sp(art); const v = s && s.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
  P.schreib = (art, k, v) => { try { const s = sp(art); if (!s) return false; s.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  P.weg = (art, k) => { try { const s = sp(art); if (s) s.removeItem(k); } catch (e) {} };
  P.schluessel = art => { try { const s = sp(art); return s ? Object.keys(s) : []; } catch (e) { return []; } };
  // Stände auf dem iPad, die älter als 24 Stunden sind, löschen (gemeinsam genutzte Geräte)
  P.aufraeumen = () => {
    const jetzt = Date.now();
    P.schluessel("local").filter(k => k.startsWith("paket:")).forEach(k => {
      const v = P.lies("local", k); if (!v || !v.zeit || jetzt - v.zeit > P.MAX_ALTER) P.weg("local", k);
    });
  };

  // ---------------- QR-Code (qrcode-generator, lokal im Repo) ----------------
  // Liefert ein SVG-Element: schwarz auf weiß, Ruhezone 4 Module, Fehlerkorrektur M
  P.qr = (text, px, stufe = "M") => {
    const q = window.qrcode(0, stufe); q.addData(text, "Byte"); q.make();
    const n = q.getModuleCount(), r = n + 8;
    let d = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${r} ${r}`); svg.setAttribute("width", px); svg.setAttribute("height", px);
    svg.setAttribute("shape-rendering", "crispEdges"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "QR-Code");
    svg.innerHTML = `<rect width="${r}" height="${r}" fill="#fff"/><path d="${d}" fill="#000"/>`;
    return svg;
  };

  // Symbol eines Tafelbilds aus thema.json (nur Pfade, wie in der Übungsrunde)
  P.symbol = (t, px = 44) => {
    const d = String(t && t.svg || "").replace(/<(?!\/?(path|circle|rect|line|polyline|polygon|ellipse|g)\b)[^>]*>/gi, "");
    return `<svg viewBox="0 0 44 44" width="${px}" height="${px}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  };
  P.esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  window.Paket = P;
})();

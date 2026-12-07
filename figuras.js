// Prototype: Andi checks the rhythm figures read from his Sunday notes (Monday flow), fixes the rhythm and where it
// goes in the song, then releases them to the band. Three ways to edit the rhythm, to find out which one suits him:
// Grade (tap sixteenth cells), Notas (pick a note, set its length) and Tocar (tap it in after a count-in).
// Rhythm format = the app's (studio/web/ensaio_ritmo.js): {bpm, batidas, compassos, passos[0|1|2]} on a sixteenth grid.
// Prototype only: state and feedback stay in this browser (localStorage); the real app keeps them on the server.
"use strict";

const D = window.DADOS;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const CHAVE = "figurasAndi.v1";

// ---------- texts ----------
const TX = {
  pt: {
    titulo: "Figuras do ensaio", sub: n => `domingo · ${n} para conferir`,
    aviso: n => `Segunda, 08:00 · ${n} figuras rítmicas das suas notas de domingo estão prontas para conferir.`,
    aviso2: "Lidas das cifras em Setlists › Notes Andi. Confira o ritmo e onde entra; depois libere para a banda.",
    conferidas: (a, b) => `${a} de ${b} conferidas`, pendente: "para conferir", ok: "ok", corrigida: "corrigida", ignorada: "não é ritmo",
    original: "Seu original", vercifra: "ver na cifra", esconder: "esconder cifra",
    ritmo: "Ritmo lido", ouvir: "▶ Ouvir", parar: "■ Parar", metro: "metrônomo", lento: "lento",
    duvida: "Dúvida da leitura", confianca: "confiança",
    modo: ["Grade", "Notas", "Tocar"],
    gradeAjuda: "Toque numa casa: toque → acento → nada.",
    notasAjuda: "Toque numa nota e escolha a duração. As seguintes andam junto.",
    pausa: "pausa", acento: "acento", inserir: "+ nota", apagar: "apagar",
    tocarAjuda: "Toque em Começar: 4 cliques de contagem, depois toque o ritmo nos pads.",
    comecar: "● Começar", tocarUsar: "Usar este", tocarDescartar: "Tentar de novo", conta: "contando…", toque: "toque!",
    toqueNormal: "toque", toqueAcento: "acento", nadaOuvido: "Não ouvi nenhum toque. Tente de novo.",
    compasso: "Compasso", compassos: "compassos", desfazer: "↺ Desfazer", proposta: "Voltar à leitura",
    onde: "Onde entra na música", ondeAjuda: "Toque na palavra onde a figura começa.",
    tipo: "O que é", tipos: { convencao: "convenção", break: "break", chamada: "chamada", virada: "virada", final: "final", entrada: "entrada", outro: "outro" },
    vezes: "Vezes", texto: "Nota curta (aparece na folha)", fim: "No fim",
    fins: { "": "nada", "~": "deixar soar", "x": "abafar" },
    naoRitmo: "Não é ritmo", confirmar: "✓ Confirmar", seguinte: "Confirmada · próxima",
    liberar: "Liberar para a banda", liberarFalta: n => `Faltam ${n} para conferir`,
    liberado: "Pronto para a banda", liberadoTxt: "Na versão real: a banda recebe um aviso e as figuras aparecem na cifra, no lugar marcado (📍). Aqui é só um teste: nada foi enviado.",
    exportar: "O que seria salvo", copiar: "Copiar", copiado: "Copiado",
    fbTitulo: "Como está esta tela?", fbAjuda: "Escreva o que é bom, ruim ou estranho. Vai junto para o Júlio.",
    fbModo: m => `Nota para o modo “${m}”`, fbEnviar: "Mandar feedback ao Júlio", fbSalvo: "Guardado",
    fbGeral: "Comentário geral", fecharSheet: "Fechar", recomecar: "Recomeçar teste (apaga tudo)",
    na: "na", linha: "linha",
  },
  de: {
    titulo: "Figuren aus der Probe", sub: n => `Sonntag · ${n} zu prüfen`,
    aviso: n => `Montag, 08:00 · ${n} Rhythmusfiguren aus deinen Notizen vom Sonntag sind bereit zum Prüfen.`,
    aviso2: "Gelesen aus den Cifras in Setlists › Notes Andi. Prüfe Rhythmus und Stelle im Lied, dann gib sie für die Band frei.",
    conferidas: (a, b) => `${a} von ${b} geprüft`, pendente: "zu prüfen", ok: "ok", corrigida: "korrigiert", ignorada: "kein Rhythmus",
    original: "Dein Original", vercifra: "in der Cifra zeigen", esconder: "Cifra ausblenden",
    ritmo: "Gelesener Rhythmus", ouvir: "▶ Anhören", parar: "■ Stopp", metro: "Metronom", lento: "langsam",
    duvida: "Unsicher beim Lesen", confianca: "Sicherheit",
    modo: ["Raster", "Noten", "Klopfen"],
    gradeAjuda: "Tippe auf ein Feld: Schlag → Akzent → leer.",
    notasAjuda: "Tippe auf eine Note und wähle die Dauer. Die folgenden rücken mit.",
    pausa: "Pause", acento: "Akzent", inserir: "+ Note", apagar: "löschen",
    tocarAjuda: "Tippe auf Start: 4 Klicks vorzählen, dann den Rhythmus auf den Pads spielen.",
    comecar: "● Start", tocarUsar: "Übernehmen", tocarDescartar: "Nochmal", conta: "zählt ein…", toque: "spielen!",
    toqueNormal: "Schlag", toqueAcento: "Akzent", nadaOuvido: "Kein Schlag erkannt. Nochmal versuchen.",
    compasso: "Takt", compassos: "Takte", desfazer: "↺ Rückgängig", proposta: "Zurück zur Lesung",
    onde: "Wo im Lied", ondeAjuda: "Tippe auf das Wort, wo die Figur beginnt.",
    tipo: "Was ist es", tipos: { convencao: "Convenção", break: "Break", chamada: "Chamada", virada: "Virada", final: "Ende", entrada: "Einstieg", outro: "anderes" },
    vezes: "Mal", texto: "Kurze Notiz (steht auf dem Blatt)", fim: "Am Ende",
    fins: { "": "nichts", "~": "ausklingen", "x": "abstoppen" },
    naoRitmo: "Kein Rhythmus", confirmar: "✓ Bestätigen", seguinte: "Bestätigt · nächste",
    liberar: "Für die Band freigeben", liberarFalta: n => `Noch ${n} zu prüfen`,
    liberado: "Bereit für die Band", liberadoTxt: "In der echten App: die Band bekommt eine Nachricht und die Figuren erscheinen in der Cifra an der markierten Stelle (📍). Hier nur ein Test: nichts wurde verschickt.",
    exportar: "Was gespeichert würde", copiar: "Kopieren", copiado: "Kopiert",
    fbTitulo: "Wie ist dieser Bildschirm?", fbAjuda: "Schreib, was gut, schlecht oder komisch ist. Geht an Júlio.",
    fbModo: m => `Note für den Modus „${m}“`, fbEnviar: "Feedback an Júlio schicken", fbSalvo: "Gespeichert",
    fbGeral: "Allgemeiner Kommentar", fecharSheet: "Schliessen", recomecar: "Test neu starten (löscht alles)",
    na: "bei", linha: "Zeile",
  },
};
let L = "pt";
const T = (k, ...a) => { const v = TX[L][k] ?? TX.pt[k]; return typeof v === "function" ? v(...a) : v; };

// ---------- state ----------
const LS = {
  get() { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; } },
  set(v) { try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch {} },
};
let S = LS.get();
S.fig = S.fig || {}; S.fb = S.fb || {}; S.nota = S.nota || {};
L = S.lang || ((navigator.language || "").startsWith("de") ? "de" : "pt");
const salvar = () => LS.set(S);

const VAL = { "16": 1, "8": 2, "8.": 3, "4": 4, "4.": 6, "2": 8, "2.": 12 };
function lerLeitura(txt, batidas) {          // "r8. 8. [8 8] 4" → notes [{len, rest, acc}]
  const ns = []; let g = null, k = 0;
  for (const t of txt.replace(/\[/g, " [ ").replace(/\]/g, " ] ").replace(/~/g, " ").split(/\s+/).filter(Boolean)) {
    if (t === "[") { g = "b" + k++; continue; }
    if (t === "]") { g = null; continue; }
    const rest = t.startsWith("r"), v = VAL[t.replace(/^r/, "")];
    if (v) ns.push({ len: v, rest, acc: false, g: g ?? "s" + k++ });
  }
  return ns;
}
function notasDePassos(passos, N) {          // attack grid → notes (a hit lasts to the next one, at most a beat at the end)
  const ns = [], hits = passos.map((v, i) => v ? i : -1).filter(i => i >= 0);
  if (!hits.length) return [{ len: N, rest: true, acc: false }];
  if (hits[0] > 0) ns.push({ len: hits[0], rest: true, acc: false });
  hits.forEach((h, j) => {
    const prox = j + 1 < hits.length ? hits[j + 1] : N;
    let len = prox - h;
    if (j + 1 === hits.length && len > 4) { ns.push({ len: 4, rest: false, acc: passos[h] === 2 }); ns.push({ len: len - 4, rest: true, acc: false }); return; }
    ns.push({ len, rest: false, acc: passos[h] === 2 });
  });
  return ns;
}
function passosDeNotas(ns, N) {
  const p = new Array(N).fill(0); let pos = 0;
  for (const n of ns) { if (!n.rest && pos < N) p[pos] = n.acc ? 2 : 1; pos += n.len; }
  return p;
}
const soma = ns => ns.reduce((s, n) => s + n.len, 0);

function inicial(f) {
  return { passos: [...f.passos], batidas: f.batidas, compassos: f.compassos, bpm: f.bpm, linha: f.linha, palavra: f.palavra,
           tipo: f.tipo, vezes: f.vezes, texto: f.texto || "", fim: f.fim || "", status: "pendente", mudou: false,
           notas: f.leitura ? ajustaNotas(lerLeitura(f.leitura), f.batidas * 4 * f.compassos) : null,
           passosLidos: true };
}
function ajustaNotas(ns, N) {                // fill / trim the end so the notes cover exactly N sixteenths
  let t = soma(ns);
  while (t > N && ns.length) { const u = ns[ns.length - 1]; const corta = Math.min(u.len, t - N); u.len -= corta; t -= corta; if (!u.len) ns.pop(); }
  if (t < N) { const u = ns[ns.length - 1]; if (u && u.rest) u.len += N - t; else ns.push({ len: N - t, rest: true, acc: false }); }
  return ns;
}
const fig = id => D.figuras.find(f => f.id === id);
function est(id) { if (!S.fig[id]) { S.fig[id] = inicial(fig(id)); salvar(); } return S.fig[id]; }
const N = e => e.batidas * 4 * e.compassos;
function notas(e) { if (!e.notas || soma(e.notas) !== N(e)) e.notas = notasDePassos(e.passos, N(e)); return e.notas; }

// history for undo (per figure, this session)
const HIST = {};
function mexe(id, fn) {
  const e = est(id);
  (HIST[id] = HIST[id] || []).push(JSON.stringify(e));
  fn(e); e.mudou = true; salvar();
}

// ---------- engraving (same drawing as the app's figuraSVG, plus the end mark) ----------
function figuraSVG(r, fim) {
  const BW = 92, X0 = 52, Y = 72, topo = 38, NB = r.batidas * 4;
  const W = X0 + r.compassos * r.batidas * BW + 14 + (fim ? 34 : 0);
  let g = `<line x1="8" y1="${Y}" x2="${W - 6 - (fim ? 34 : 0)}" y2="${Y}" stroke="currentColor" stroke-width="1.2"/>
    <text x="24" y="${Y - 3}" font-size="20" font-weight="800" text-anchor="middle" font-family="Georgia,serif" fill="currentColor">${r.batidas}</text>
    <text x="24" y="${Y + 17}" font-size="20" font-weight="800" text-anchor="middle" font-family="Georgia,serif" fill="currentColor">4</text>
    <text x="6" y="13" font-size="12" font-family="system-ui" fill="currentColor">♩ = ${r.bpm}</text>`;
  const cab = (x, acc) => `<ellipse cx="${x}" cy="${Y}" rx="6.3" ry="4.5" transform="rotate(-22 ${x} ${Y})" fill="currentColor"/>
    <line x1="${x + 5.6}" y1="${Y - 2}" x2="${x + 5.6}" y2="${topo}" stroke="currentColor" stroke-width="1.4"/>` + (acc ? `<path d="M${x - 3} ${topo - 14} l10 4 -10 4" fill="none" stroke="currentColor" stroke-width="1.6"/>` : "");
  const pausa = (x, d) => d === 4 ? `<path d="M${x - 3} ${Y - 16} l6 7 -5 6 6 7 c-6 -3 -9 1 -4 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>`
    : `<circle cx="${x - 2}" cy="${Y - 7}" r="2.6" fill="currentColor"/>${d === 1 ? `<circle cx="${x - 4}" cy="${Y}" r="2.6" fill="currentColor"/>` : ""}<line x1="${x + 3}" y1="${Y - 8}" x2="${x - (d === 1 ? 3 : 1)}" y2="${Y + (d === 1 ? 12 : 8)}" stroke="currentColor" stroke-width="1.6"/>`;
  for (let c = 0; c < r.compassos; c++) {
    for (let b = 0; b < r.batidas; b++) {
      const bx = X0 + (c * r.batidas + b) * BW, base = c * NB + b * 4, sl = r.passos.slice(base, base + 4);
      const xs = i => bx + 14 + i * 19;
      const ns = []; sl.forEach((v, i) => { if (v) ns.push(i); });
      if (!ns.length) { g += pausa(bx + BW / 2 - 6, 4); continue; }
      const dur = ns.map((i, j) => (j + 1 < ns.length ? ns[j + 1] : 4) - i);
      if (ns[0] > 0) { if (ns[0] === 3) g += pausa(xs(0), 2) + pausa(xs(2), 1); else g += pausa(xs(0), ns[0]); }
      ns.forEach((i, j) => { g += cab(xs(i), sl[i] === 2); if (dur[j] === 3) g += `<circle cx="${xs(i) + 11}" cy="${Y - 3}" r="1.8" fill="currentColor"/>`; });
      if (ns.length === 1 && dur[0] < 4) {
        const x = xs(ns[0]) + 5.6;
        for (let f = 0; f < (dur[0] === 1 ? 2 : 1); f++) g += `<path d="M${x} ${topo + f * 7} c 6 4 10 8 6 16" fill="none" stroke="currentColor" stroke-width="2"/>`;
      } else if (ns.length > 1) {
        const sx = i => xs(i) + 5.6;
        g += `<rect x="${sx(ns[0])}" y="${topo}" width="${sx(ns[ns.length - 1]) - sx(ns[0]) + 1.4}" height="4.5" fill="currentColor"/>`;
        ns.forEach((i, j) => {
          if (dur[j] !== 1) return;
          const prox = j + 1 < ns.length && dur[j + 1] === 1, ant = j > 0 && dur[j - 1] === 1;
          if (prox) g += `<rect x="${sx(i)}" y="${topo + 7}" width="${sx(ns[j + 1]) - sx(i) + 1.4}" height="4.5" fill="currentColor"/>`;
          else if (!ant) { const para = j + 1 < ns.length ? 9 : -9; g += `<rect x="${Math.min(sx(i), sx(i) + para)}" y="${topo + 7}" width="${Math.abs(para) + 1.4}" height="4.5" fill="currentColor"/>`; }
        });
      }
    }
    const xb = X0 + (c + 1) * r.batidas * BW - 4;
    g += c === r.compassos - 1 ? `<line x1="${xb - 4}" y1="${Y - 16}" x2="${xb - 4}" y2="${Y + 16}" stroke="currentColor" stroke-width="1.2"/><line x1="${xb}" y1="${Y - 16}" x2="${xb}" y2="${Y + 16}" stroke="currentColor" stroke-width="3"/>`
      : `<line x1="${xb}" y1="${Y - 16}" x2="${xb}" y2="${Y + 16}" stroke="currentColor" stroke-width="1.2"/>`;
  }
  if (fim === "~") { const x = W - 40; g += `<path d="M${x} ${Y - 30} q 12 12 24 0" fill="none" stroke="currentColor" stroke-width="2"/><text x="${x + 2}" y="${Y + 30}" font-size="11" fill="currentColor">l.v.</text>`; }
  if (fim === "x") { const x = W - 34; g += `<text x="${x}" y="${Y + 6}" font-size="22" font-weight="800" fill="currentColor">✕</text>`; }
  return `<svg viewBox="0 0 ${W} 102" role="img" aria-label="figura">${g}</svg>`;
}

// engraving from the notes as read (keeps the reader's beaming; after an edit, beams follow the beat)
function notasSVG(ns, r, fim) {
  const ST = 23, X0 = 52, Y = 72, topo = 38, NB = r.batidas * 4, tot = soma(ns);
  const W = X0 + Math.max(tot, NB * r.compassos) * ST + 14 + (fim ? 34 : 0);
  let g = `<line x1="8" y1="${Y}" x2="${W - 6 - (fim ? 34 : 0)}" y2="${Y}" stroke="currentColor" stroke-width="1.2"/>
    <text x="24" y="${Y - 3}" font-size="20" font-weight="800" text-anchor="middle" font-family="Georgia,serif" fill="currentColor">${r.batidas}</text>
    <text x="24" y="${Y + 17}" font-size="20" font-weight="800" text-anchor="middle" font-family="Georgia,serif" fill="currentColor">4</text>
    <text x="6" y="13" font-size="12" font-family="system-ui" fill="currentColor">♩ = ${r.bpm}</text>`;
  const xp = p => X0 + 10 + p * ST;
  const ponto = (x, y) => `<circle cx="${x}" cy="${y}" r="2" fill="currentColor"/>`;
  const pausa = (x, len) => {
    const b = { 1: 1, 2: 2, 3: 2, 4: 4, 6: 4, 8: 8, 12: 8 }[len] || 4;
    let s = b >= 8 ? `<rect x="${x - 6}" y="${Y - 6}" width="13" height="6" fill="currentColor"/>`
      : b === 4 ? `<path d="M${x - 3} ${Y - 16} l6 7 -5 6 6 7 c-6 -3 -9 1 -4 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>`
      : `<circle cx="${x - 2}" cy="${Y - 7}" r="2.6" fill="currentColor"/>${b === 1 ? `<circle cx="${x - 4}" cy="${Y}" r="2.6" fill="currentColor"/>` : ""}<line x1="${x + 3}" y1="${Y - 8}" x2="${x - (b === 1 ? 3 : 1)}" y2="${Y + (b === 1 ? 12 : 8)}" stroke="currentColor" stroke-width="1.6"/>`;
    return s + (b !== len ? ponto(x + 9, Y - 4) : "");
  };
  let pos = 0;
  const ev = ns.map(n => { const o = { ...n, p: pos }; pos += n.len; return o; });
  // barlines
  for (let c = 1; c <= r.compassos; c++) {
    const xb = xp(c * NB) - 8;
    g += c === r.compassos ? `<line x1="${xb - 4}" y1="${Y - 16}" x2="${xb - 4}" y2="${Y + 16}" stroke="currentColor" stroke-width="1.2"/><line x1="${xb}" y1="${Y - 16}" x2="${xb}" y2="${Y + 16}" stroke="currentColor" stroke-width="3"/>`
      : `<line x1="${xb}" y1="${Y - 16}" x2="${xb}" y2="${Y + 16}" stroke="currentColor" stroke-width="1.2"/>`;
  }
  // beam groups: consecutive short notes with the same group id
  const grupos = []; let cur = null;
  ev.forEach((n, i) => {
    const curta = !n.rest && n.len < 4;
    const gid = n.g ?? Math.floor(n.p / 4);
    if (curta && cur && cur.gid === gid && ev[i - 1] && !ev[i - 1].rest) cur.idx.push(i);
    else { cur = curta ? { gid, idx: [i] } : null; if (cur) grupos.push(cur); }
  });
  const emGrupo = new Map(); grupos.forEach(gr => gr.idx.forEach(i => emGrupo.set(i, gr)));
  ev.forEach((n, i) => {
    const x = xp(n.p);
    if (n.rest) { g += pausa(x, n.len); return; }
    const b = { 1: 1, 2: 2, 3: 2, 4: 4, 6: 4, 8: 8, 12: 8 }[n.len] || 4;
    g += `<ellipse cx="${x}" cy="${Y}" rx="6.3" ry="4.5" transform="rotate(-22 ${x} ${Y})" fill="${b >= 8 ? "none" : "currentColor"}" stroke="currentColor" stroke-width="1.5"/>
      <line x1="${x + 5.6}" y1="${Y - 2}" x2="${x + 5.6}" y2="${topo}" stroke="currentColor" stroke-width="1.4"/>`;
    if (b !== n.len) g += ponto(x + 11, Y - 3);
    if (n.acc) g += `<path d="M${x - 3} ${topo - 14} l10 4 -10 4" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    const gr = emGrupo.get(i);
    if ((!gr || gr.idx.length === 1) && b < 4)
      for (let f = 0; f < (b === 1 ? 2 : 1); f++) g += `<path d="M${x + 5.6} ${topo + f * 7} c 6 4 10 8 6 16" fill="none" stroke="currentColor" stroke-width="2"/>`;
  });
  for (const gr of grupos) {
    if (gr.idx.length < 2) continue;
    const sx = i => xp(ev[i].p) + 5.6, a = gr.idx[0], z = gr.idx[gr.idx.length - 1];
    g += `<rect x="${sx(a)}" y="${topo}" width="${sx(z) - sx(a) + 1.4}" height="4.5" fill="currentColor"/>`;
    gr.idx.forEach((i, j) => {
      if (ev[i].len !== 1) return;
      const prox = j + 1 < gr.idx.length && ev[gr.idx[j + 1]].len === 1, ant = j > 0 && ev[gr.idx[j - 1]].len === 1;
      if (prox) g += `<rect x="${sx(i)}" y="${topo + 7}" width="${sx(gr.idx[j + 1]) - sx(i) + 1.4}" height="4.5" fill="currentColor"/>`;
      else if (!ant) { const para = j + 1 < gr.idx.length ? 9 : -9; g += `<rect x="${Math.min(sx(i), sx(i) + para)}" y="${topo + 7}" width="${Math.abs(para) + 1.4}" height="4.5" fill="currentColor"/>`; }
    });
  }
  if (fim === "~") { const x = W - 40; g += `<path d="M${x} ${Y - 30} q 12 12 24 0" fill="none" stroke="currentColor" stroke-width="2"/><text x="${x + 2}" y="${Y + 30}" font-size="11" fill="currentColor">l.v.</text>`; }
  if (fim === "x") { const x = W - 34; g += `<text x="${x}" y="${Y + 6}" font-size="22" font-weight="800" fill="currentColor">✕</text>`; }
  return `<svg viewBox="0 0 ${W} 102" role="img" aria-label="figura">${g}</svg>`;
}
const desenho = e => notasSVG(notas(e), e, e.fim);

// small icon for one note value (Notas mode)
function iconeNota(n) {
  const w = 30, h = 34, x = 11, y = 26;
  if (n.rest) {
    const r = n.len >= 8 ? `<rect x="${x - 5}" y="14" width="12" height="6" fill="currentColor"/>` : n.len >= 4 ? `<path d="M${x} 6 l6 7 -5 6 6 7 c-6 -3 -9 1 -4 6" fill="none" stroke="currentColor" stroke-width="2.2"/>`
      : `<circle cx="${x + 2}" cy="13" r="2.6" fill="currentColor"/>${n.len === 1 ? `<circle cx="${x}" cy="20" r="2.6" fill="currentColor"/>` : ""}<line x1="${x + 7}" y1="12" x2="${x + 1}" y2="30" stroke="currentColor" stroke-width="1.6"/>`;
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${r}${[3, 6, 12].includes(n.len) ? `<circle cx="${x + 13}" cy="20" r="2" fill="currentColor"/>` : ""}</svg>`;
  }
  const base = { 1: 1, 2: 2, 3: 2, 4: 4, 6: 4, 8: 8, 12: 8 }[n.len] || 4;
  const oca = base >= 8;
  let s = `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="4" transform="rotate(-22 ${x} ${y})" fill="${oca ? "none" : "currentColor"}" stroke="currentColor" stroke-width="1.6"/>
    <line x1="${x + 5}" y1="${y - 1}" x2="${x + 5}" y2="4" stroke="currentColor" stroke-width="1.5"/>`;
  for (let f = 0; f < (base === 1 ? 2 : base === 2 ? 1 : 0); f++) s += `<path d="M${x + 5} ${4 + f * 6} c5 3 8 6 5 13" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
  if (base !== n.len) s += `<circle cx="${x + 12}" cy="${y - 1}" r="2" fill="currentColor"/>`;
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
}
const NOME_VAL = { 1: "1/16", 2: "1/8", 3: "1/8.", 4: "1/4", 6: "1/4.", 8: "1/2", 12: "1/2." };

// ---------- sound ----------
let AC = null, tocando = null;
const ctxAudio = () => (AC = AC || new (window.AudioContext || window.webkitAudioContext)());
function clique(t, f, v, dur = 0.07, dest) {
  const ac = ctxAudio(), o = ac.createOscillator(), g = ac.createGain();
  o.type = "triangle"; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest || ac.destination); o.start(t); o.stop(t + dur + 0.01);
}
function caixa(t, v, dest) {                          // a short noise hit, closer to a drum than a beep
  const ac = ctxAudio(), n = ac.sampleRate * 0.08, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 0.8; g.gain.value = v;
  s.connect(f).connect(g).connect(dest || ac.destination); s.start(t);
}
function tocar(e, aoFim) {
  if (tocando) { tocando(); return false; }
  const ac = ctxAudio(); ac.resume();
  const bus = ac.createGain(); bus.connect(ac.destination);       // stop = disconnect this, even for scheduled notes
  const vel = S.lento ? 0.75 : 1, T0 = 60 / (e.bpm * vel), s = T0 / 4, t0 = ac.currentTime + 0.1, ini = t0 + 4 * T0;
  for (let i = 0; i < 4; i++) clique(t0 + i * T0, 660, 0.22, 0.07, bus);
  const n = N(e);
  if (S.metro !== false) for (let b = 0; b < n / 4; b++) clique(ini + b * 4 * s, b % e.batidas === 0 ? 520 : 440, 0.12, 0.07, bus);
  e.passos.forEach((v, i) => { if (v) caixa(ini + i * s, v === 2 ? 1.0 : 0.45, bus); });
  const fim = setTimeout(() => { tocando = null; aoFim && aoFim(); }, (ini - t0 + n * s + 0.3) * 1000);
  tocando = () => { clearTimeout(fim); tocando = null; try { bus.disconnect(); } catch {} aoFim && aoFim(); };
  return true;
}

// ---------- screens ----------
let atual = null, modo = +(new URLSearchParams(location.search).get("modo") ?? S.modo ?? 0), verCtx = false;
const tela = $("#tela");

function cabecalho() {
  const pend = D.figuras.filter(f => est(f.id).status === "pendente").length;
  $("#h-titulo").textContent = atual ? `${atual} · ${fig(atual).nome}` : T("titulo");
  $("#h-sub").textContent = atual ? `${D.figuras.findIndex(f => f.id === atual) + 1} / ${D.figuras.length}` : T("sub", pend);
  $("#voltar").hidden = !atual;
  $$("#lang button").forEach(b => b.classList.toggle("on", b.dataset.l === L));
  document.documentElement.lang = L;
}

function render() { cabecalho(); atual ? telaFigura() : telaLista(); }

function telaLista() {
  const fs = D.figuras, feitas = fs.filter(f => est(f.id).status !== "pendente").length;
  tela.innerHTML = `<div class="aviso"><span style="font-size:22px">🔔</span><div><b>${esc(T("aviso", fs.length))}</b><span class="tiny" style="color:#dfe5ff">${esc(T("aviso2"))}</span></div></div>
    <div class="lbl" style="margin-top:14px">${esc(T("conferidas", feitas, fs.length))}</div>
    ${fs.map(f => {
      const e = est(f.id), m = D.musicas[f.musica];
      return `<a class="card item" href="#${f.id}"><h3>${f.id} · ${esc(f.nome)}</h3><span class="chip ${{ ok: "ok", corrigida: "mod", ignorada: "x" }[e.status] || ""}">${esc(T(e.status))}</span>
        <div class="mini"><img src="${f.tinta}" alt=""><div class="fig">${desenho(e)}</div></div>
        <span class="tiny">${esc(T("tipos")[e.tipo] || "")}${e.texto ? " · " + esc(e.texto) : ""}${e.vezes > 1 ? " · " + e.vezes + "×" : ""}</span></a>`;
    }).join("")}
    <div class="barra"><div class="in"><button class="btn ${feitas === fs.length ? "red" : ""}" id="liberar" ${feitas === fs.length ? "" : "disabled"}>${esc(feitas === fs.length ? T("liberar") : T("liberarFalta", fs.length - feitas))}</button></div></div>
    <p style="margin-top:30px"><button class="btn sm" id="reset">${esc(T("recomecar"))}</button></p>`;
  $("#liberar").onclick = liberar;
  $("#reset").onclick = () => { if (confirm(T("recomecar") + "?")) { const keep = { lang: S.lang }; S = { fig: {}, fb: {}, nota: {}, ...keep }; salvar(); render(); } };
}

function telaFigura() {
  const f = fig(atual), e = est(atual), m = D.musicas[f.musica];
  tela.innerHTML = `
  <section class="card"><div class="lbl">${esc(T("original"))}<span class="sp"></span><button class="btn sm" id="ctx">${esc(verCtx ? T("esconder") : T("vercifra"))}</button></div>
    <div class="tinta"><img src="${f.tinta}" alt="original"></div>
    ${verCtx ? `<div class="ctx"><img src="${f.contexto}" alt="cifra"></div>` : ""}</section>
  <section class="card"><div class="lbl">${esc(T("ritmo"))}<span class="sp"></span><span class="chip">${esc(T("confianca"))}: ${esc(f.confianca)}</span></div>
    <div class="fig" id="fig">${desenho(e)}</div>
    <div class="row" style="margin-top:6px"><button class="btn navy" id="ouvir">${esc(T("ouvir"))}</button>
      <div class="chips"><button id="metro" class="${S.metro !== false ? "on" : ""}">${esc(T("metro"))}</button><button id="lento" class="${S.lento ? "on" : ""}">${esc(T("lento"))}</button></div>
      <span class="sp"></span><span class="tiny">♩</span><input type="number" id="bpm" value="${e.bpm}" min="50" max="160" style="width:72px;padding:6px"></div>
    ${f.duvida && e.status === "pendente" ? `<div class="duvida"><b>${esc(T("duvida"))}:</b> ${esc((L === "de" && f.duvida_de) || f.duvida)}</div>` : ""}
    <div class="seg modo" id="modo">${T("modo").map((x, i) => `<button data-m="${i}" class="${i === modo ? "on" : ""}">${esc(x)}</button>`).join("")}</div>
    <div id="editor"></div>
    <div class="row" style="margin-top:10px"><span class="tiny">${esc(T("compasso"))}</span>
      <div class="seg" id="bat">${[2, 4].map(b => `<button data-b="${b}" class="${e.batidas === b ? "on" : ""}">${b}/4</button>`).join("")}</div>
      <span class="tiny">${esc(T("compassos"))}</span><div class="seg" id="ncomp">${[1, 2, 3, 4].map(c => `<button data-c="${c}" class="${e.compassos === c ? "on" : ""}">${c}</button>`).join("")}</div></div>
    <div class="row" style="margin-top:10px"><button class="btn sm" id="desf" ${(HIST[atual] || []).length ? "" : "disabled"}>${esc(T("desfazer"))}</button>
      <button class="btn sm" id="prop" ${e.mudou ? "" : "disabled"}>${esc(T("proposta"))}</button></div>
  </section>
  <section class="card"><div class="lbl">${esc(T("onde"))}</div><div class="tiny" style="margin-bottom:6px">${esc(T("ondeAjuda"))}</div>
    <div class="cifra" id="cifra">${m.linhas.map((l, i) => `<div class="ln ${i === e.linha ? "alvo" : ""}" data-l="${i}">${l.palavras.map((p, j) =>
      `<button class="w ${i === e.linha && j === e.palavra ? "pin" : ""}" data-l="${i}" data-p="${j}">${p.acorde ? `<i>${esc(p.acorde)}</i>` : ""}${esc(p.w)}</button>`).join("")}</div>`).join("")}</div>
    <div class="lbl" style="margin-top:14px">${esc(T("tipo"))}</div>
    <div class="chips" id="tipo">${Object.entries(T("tipos")).map(([k, v]) => `<button data-t="${k}" class="${e.tipo === k ? "on" : ""}">${esc(v)}</button>`).join("")}</div>
    <div class="row" style="margin-top:12px"><span class="lbl" style="margin:0">${esc(T("vezes"))}</span>
      <div class="seg" id="vezes">${[1, 2, 3, 4].map(v => `<button data-v="${v}" class="${e.vezes === v ? "on" : ""}">${v}×</button>`).join("")}</div></div>
    <div class="lbl" style="margin-top:12px">${esc(T("fim"))}</div>
    <div class="chips" id="fim">${Object.entries(T("fins")).map(([k, v]) => `<button data-f="${k}" class="${e.fim === k ? "on" : ""}">${esc(v)}</button>`).join("")}</div>
    <div class="lbl" style="margin-top:12px">${esc(T("texto"))}</div>
    <input type="text" id="texto" value="${esc(e.texto)}" maxlength="80">
  </section>
  <div class="barra"><div class="in"><button class="btn" id="nao">${esc(T("naoRitmo"))}</button><button class="btn red" id="ok">${esc(T("confirmar"))}</button></div></div>`;

  $("#ctx").onclick = () => { verCtx = !verCtx; telaFigura(); };
  const ouvir = $("#ouvir");
  ouvir.onclick = () => { ouvir.textContent = tocar(est(atual), () => { ouvir.textContent = T("ouvir"); }) ? T("parar") : T("ouvir"); };
  $("#metro").onclick = () => { S.metro = S.metro === false; salvar(); telaFigura(); };
  $("#lento").onclick = () => { S.lento = !S.lento; salvar(); telaFigura(); };
  $("#bpm").onchange = ev => { const v = Math.max(50, Math.min(160, +ev.target.value || 96)); mexe(atual, e => { e.bpm = v; }); redesenha(); };
  $$("#modo button").forEach(b => b.onclick = () => { modo = +b.dataset.m; S.modo = modo; salvar(); $$("#modo button").forEach(x => x.classList.toggle("on", x === b)); editor(); });
  $$("#bat button").forEach(b => b.onclick = () => mexe(atual, e => {
    const nb = +b.dataset.b; if (nb === e.batidas) return;
    const total = N(e); e.batidas = nb; e.compassos = Math.max(1, Math.round(total / (nb * 4)));
    e.passos = ajustaPassos(e.passos, N(e)); e.notas = null; telaFigura();
  }));
  $$("#ncomp button").forEach(b => b.onclick = () => mexe(atual, e => { e.compassos = +b.dataset.c; e.passos = ajustaPassos(e.passos, N(e)); if (e.notas) e.notas = ajustaNotas(e.notas, N(e)); telaFigura(); }));
  $("#desf").onclick = () => { const h = HIST[atual]; if (!h?.length) return; S.fig[atual] = JSON.parse(h.pop()); salvar(); telaFigura(); };
  $("#prop").onclick = () => { mexe(atual, () => {}); S.fig[atual] = inicial(f); salvar(); telaFigura(); };
  $$("#cifra .w").forEach(b => b.onclick = () => { mexe(atual, e => { e.linha = +b.dataset.l; e.palavra = +b.dataset.p; }); marcaCifra(); });
  $$("#tipo button").forEach(b => b.onclick = () => { mexe(atual, e => { e.tipo = b.dataset.t; }); $$("#tipo button").forEach(x => x.classList.toggle("on", x === b)); });
  $$("#vezes button").forEach(b => b.onclick = () => { mexe(atual, e => { e.vezes = +b.dataset.v; }); $$("#vezes button").forEach(x => x.classList.toggle("on", x === b)); });
  $$("#fim button").forEach(b => b.onclick = () => { mexe(atual, e => { e.fim = b.dataset.f; }); $$("#fim button").forEach(x => x.classList.toggle("on", x === b)); redesenha(); });
  $("#texto").onchange = ev => mexe(atual, e => { e.texto = ev.target.value.trim(); });
  $("#nao").onclick = () => fecha("ignorada");
  $("#ok").onclick = () => fecha(est(atual).mudou ? "corrigida" : "ok");
  editor();
  const rolar = () => { const c = $("#cifra"), a = $("#cifra .ln.alvo"); if (c && a) c.scrollTop = a.offsetTop - 50; };
  requestAnimationFrame(rolar); setTimeout(rolar, 120); $$("#tela img").forEach(i => i.complete || i.addEventListener("load", rolar, { once: true }));
}

function ajustaPassos(p, n) { const q = p.slice(0, n); while (q.length < n) q.push(0); return q; }
function redesenha() { const e = est(atual); $("#fig").innerHTML = desenho(e); $("#desf").disabled = !(HIST[atual] || []).length; $("#prop").disabled = !e.mudou; }
function marcaCifra() {
  const e = est(atual);
  $$("#cifra .ln").forEach(l => l.classList.toggle("alvo", +l.dataset.l === e.linha));
  $$("#cifra .w").forEach(w => w.classList.toggle("pin", +w.dataset.l === e.linha && +w.dataset.p === e.palavra));
  redesenha();
}
function fecha(status) {
  const e = est(atual); e.status = status; salvar();
  const prox = D.figuras.find(f => est(f.id).status === "pendente");
  location.hash = prox ? "#" + prox.id : "";
}

// ----- the three editors -----
function editor() {
  const box = $("#editor");
  [edGrade, edNotas, edTocar][modo](box);
}

function edGrade(box) {
  const e = est(atual), n = N(e), cols = Math.min(n, 8), cont = ["1", "e", "&", "a"];
  box.innerHTML = `<div class="tiny" style="margin-top:8px">${esc(T("gradeAjuda"))}</div>
    <div class="grade" style="grid-template-columns:repeat(${cols},1fr)">${e.passos.map((v, i) => `${i % cols === 0 ? [...Array(cols)].map((_, k) => `<span class="cont">${(i + k) % 4 === 0 ? Math.floor((i + k) % (e.batidas * 4) / 4) + 1 : cont[(i + k) % 4]}</span>`).join("") : ""}<button data-i="${i}" class="${v === 1 ? "on" : v === 2 ? "ac" : ""}${i % 4 === 0 ? " tempo" : ""}">${v === 2 ? ">" : v ? "●" : ""}</button>`).join("")}</div>`;
  $$(".grade button", box).forEach(b => b.onclick = () => {
    mexe(atual, e => { const i = +b.dataset.i; e.passos[i] = (e.passos[i] + 1) % 3; e.notas = null; });
    edGrade(box); redesenha();
  });
}

let selNota = 0;
function edNotas(box) {
  const e = est(atual), ns = notas(e); if (selNota >= ns.length) selNota = ns.length - 1;
  const sel = ns[selNota];
  box.innerHTML = `<div class="tiny" style="margin-top:8px">${esc(T("notasAjuda"))}</div>
    <div class="notas">${ns.map((x, i) => `<button data-i="${i}" class="${i === selNota ? "sel" : ""}${x.acc ? " acc" : ""}">${iconeNota(x)}<small>${x.rest ? T("pausa") : NOME_VAL[x.len] || x.len + "/16"}</small></button>`).join("")}</div>
    <div class="paleta">${[1, 2, 3, 4, 6, 8].map(v => `<button data-v="${v}" class="${sel && sel.len === v ? "on" : ""}">${iconeNota({ len: v, rest: !!sel?.rest })}<small>${NOME_VAL[v]}</small></button>`).join("")}</div>
    <div class="chips" style="margin-top:8px"><button id="n-pausa" class="${sel?.rest ? "on" : ""}">${esc(T("pausa"))}</button><button id="n-acc" class="${sel?.acc ? "on" : ""}">&gt; ${esc(T("acento"))}</button>
      <button id="n-ins">${esc(T("inserir"))}</button><button id="n-del">${esc(T("apagar"))}</button></div>`;
  const muda = fn => { mexe(atual, e => { const ns = notas(e); fn(ns, e); ns.forEach(n => delete n.g); e.notas = ajustaNotas(ns, N(e)); e.passos = passosDeNotas(e.notas, N(e)); }); edNotas(box); redesenha(); };
  $$(".notas button", box).forEach(b => b.onclick = () => { selNota = +b.dataset.i; edNotas(box); });
  $$(".paleta button", box).forEach(b => b.onclick = () => muda((ns, e) => {
    const v = +b.dataset.v, x = ns[selNota];
    const sobra = soma(ns) - x.len + v - N(e);
    if (sobra > 0 && e.compassos < 4 && soma(ns.slice(selNota + 1).filter(n => !n.rest)) > 0) e.compassos += Math.ceil(sobra / (e.batidas * 4));
    x.len = v;
  }));
  $("#n-pausa", box).onclick = () => muda(ns => { ns[selNota].rest = !ns[selNota].rest; ns[selNota].acc = false; });
  $("#n-acc", box).onclick = () => muda(ns => { if (!ns[selNota].rest) ns[selNota].acc = !ns[selNota].acc; });
  $("#n-ins", box).onclick = () => muda((ns, e) => {
    ns.splice(selNota + 1, 0, { len: 2, rest: false, acc: false }); selNota++;
    if (soma(ns) > N(e) && !ns.slice(selNota + 1).some(n => n.rest) && e.compassos < 4) e.compassos++;
  });
  $("#n-del", box).onclick = () => muda(ns => { if (ns.length > 1) { ns.splice(selNota, 1); selNota = Math.max(0, selNota - 1); } });
}

function edTocar(box) {
  box.innerHTML = `<div class="tiny" style="margin-top:8px">${esc(T("tocarAjuda"))}</div>
    <div class="pontos" id="tp-p">${[1, 2, 3, 4].map(() => "<span></span>").join("")}</div>
    <div class="tiny" id="tp-msg" style="text-align:center;min-height:20px"></div>
    <div class="pads"><button class="pad" id="pad1">${esc(T("toqueNormal"))}</button><button class="pad ac" id="pad2">&gt; ${esc(T("toqueAcento"))}</button></div>
    <div class="row" style="margin-top:10px"><button class="btn navy" id="tp-go">${esc(T("comecar"))}</button></div>
    <div id="tp-res"></div>`;
  let rec = null;
  const msg = $("#tp-msg", box), pts = $$("#tp-p span", box);
  const bater = v => ev => {
    ev.preventDefault();
    const pad = ev.currentTarget; pad.classList.add("hit"); setTimeout(() => pad.classList.remove("hit"), 90);
    const ac = ctxAudio(); caixa(ac.currentTime, v === 2 ? 1 : 0.45);
    if (rec) rec.toques.push({ t: ac.currentTime - (ac.outputLatency || ac.baseLatency || 0), v });   // you tap to what you hear
  };
  $("#pad1", box).addEventListener("pointerdown", bater(1));
  $("#pad2", box).addEventListener("pointerdown", bater(2));
  $("#tp-go", box).onclick = () => {
    const e = est(atual), ac = ctxAudio(); ac.resume();
    const vel = S.lento ? 0.75 : 1, Tb = 60 / (e.bpm * vel), t0 = ac.currentTime + 0.15, ini = t0 + 4 * Tb, n = N(e), fim = ini + n * Tb / 4;
    for (let i = 0; i < 4; i++) clique(t0 + i * Tb, 660, 0.25);
    for (let b = 0; b < n / 4; b++) clique(ini + b * Tb, b % e.batidas === 0 ? 520 : 440, 0.12);
    rec = { toques: [] }; $("#tp-res", box).innerHTML = "";
    const tick = setInterval(() => {
      const t = ac.currentTime;
      pts.forEach((p, i) => p.classList.toggle("on", t >= t0 + i * Tb - 0.02));
      msg.textContent = t < ini - 0.05 ? T("conta") : T("toque");
      if (t > fim + Tb * 0.3) {
        clearInterval(tick);
        const toques = rec.toques; rec = null; msg.textContent = "";
        const p = new Array(n).fill(0);
        for (const q of toques) { const k = Math.round((q.t - ini) / (Tb / 4)); if (k >= 0 && k < n) p[k] = Math.max(p[k], q.v); }
        if (!p.some(Boolean)) { msg.textContent = T("nadaOuvido"); return; }
        const prev = { ...e, passos: p };
        $("#tp-res", box).innerHTML = `<div class="fig" style="margin-top:10px">${notasSVG(notasDePassos(p, n), prev, e.fim)}</div>
          <div class="row"><button class="btn sm" id="tp-x">${esc(T("tocarDescartar"))}</button><button class="btn sm red" id="tp-ok">${esc(T("tocarUsar"))}</button></div>`;
        $("#tp-x", box).onclick = () => { $("#tp-res", box).innerHTML = ""; };
        $("#tp-ok", box).onclick = () => { mexe(atual, e => { e.passos = p; e.notas = null; }); edTocar(box); redesenha(); };
      }
    }, 40);
  };
}

// ---------- release + export ----------
function exporta() {
  return D.figuras.map(f => {
    const e = est(f.id), m = D.musicas[f.musica], l = m.linhas[e.linha], p = l?.palavras[e.palavra];
    return { id: f.id, musica: f.musica.replace(/\.pdf$/i, ""), status: e.status,
      ritmo: { bpm: e.bpm, batidas: e.batidas, sub: 4, compassos: e.compassos, passos: e.passos },
      onde: { linha: l ? l.palavras.map(x => x.w).join(" ") : "", palavra: p?.w || "", acorde: p?.acorde || "" },
      tipo: e.tipo, vezes: e.vezes, fim: e.fim, texto: e.texto };
  });
}
function sheet(html) { $("#sheet").innerHTML = html; $("#sheet-bg").hidden = false; }
function fechaSheet() { $("#sheet-bg").hidden = true; }
$("#sheet-bg").onclick = ev => { if (ev.target.id === "sheet-bg") fechaSheet(); };

function liberar() {
  const txt = JSON.stringify(exporta(), null, 1);
  sheet(`<h3>✓ ${esc(T("liberado"))}</h3><p>${esc(T("liberadoTxt"))}</p>
    <div class="lbl">${esc(T("exportar"))}<span class="sp"></span><button class="btn sm" id="cp">${esc(T("copiar"))}</button></div><pre class="exp">${esc(txt)}</pre>
    <button class="btn block" id="fx" style="width:100%;margin-top:10px">${esc(T("fecharSheet"))}</button>`);
  $("#cp").onclick = async () => { try { await navigator.clipboard.writeText(txt); $("#cp").textContent = T("copiado"); } catch {} };
  $("#fx").onclick = fechaSheet;
}

// ---------- feedback ----------
function chaveFb() { return atual ? `${atual} · ${T("modo")[modo]}` : "lista"; }
$("#fb-btn").onclick = () => {
  const k = chaveFb(), nomeModo = TX.pt.modo[modo];
  sheet(`<h3>${esc(T("fbTitulo"))}</h3><div class="tiny" style="margin-bottom:8px">${esc(T("fbAjuda"))} <b>(${esc(k)})</b></div>
    <textarea id="fb-t" rows="4">${esc(S.fb[k] || "")}</textarea>
    ${atual ? `<div class="lbl" style="margin-top:10px">${esc(T("fbModo", T("modo")[modo]))}</div>
      <div class="estrelas" id="fb-e">${[1, 2, 3, 4, 5].map(i => `<button data-s="${i}">${i <= (S.nota[nomeModo] || 0) ? "★" : "☆"}</button>`).join("")}</div>` : ""}
    <div class="lbl" style="margin-top:10px">${esc(T("fbGeral"))}</div><textarea id="fb-g" rows="2">${esc(S.fb.geral || "")}</textarea>
    <div class="row" style="margin-top:12px"><button class="btn" id="fb-f">${esc(T("fecharSheet"))}</button><span class="sp"></span><button class="btn red" id="fb-s">${esc(T("fbEnviar"))}</button></div>`);
  const guarda = () => { S.fb[k] = $("#fb-t").value.trim(); S.fb.geral = $("#fb-g").value.trim(); if (!S.fb[k]) delete S.fb[k]; salvar(); };
  $$("#fb-e button").forEach(b => b.onclick = () => { S.nota[nomeModo] = +b.dataset.s; salvar(); $$("#fb-e button").forEach(x => x.textContent = +x.dataset.s <= S.nota[nomeModo] ? "★" : "☆"); });
  $("#fb-f").onclick = () => { guarda(); fechaSheet(); };
  $("#fb-s").onclick = async () => {
    guarda();
    const linhas = ["Feedback · figuras do ensaio (protótipo)", "",
      "Modos: " + Object.entries(S.nota).map(([m, n]) => `${m} ${"★".repeat(n)}`).join(" · "), "",
      ...Object.entries(S.fb).map(([kk, v]) => `[${kk}] ${v}`), "",
      "Figuras:", ...exporta().map(x => `${x.id} ${x.musica}: ${x.status} · ${x.passos ?? x.ritmo.passos.join("")} · ${x.onde.palavra} (${x.onde.linha.slice(0, 40)}…) · ${x.tipo} ${x.vezes}× ${x.texto}`)];
    const txt = linhas.join("\n");
    try { if (navigator.share) await navigator.share({ text: txt }); else { await navigator.clipboard.writeText(txt); $("#fb-s").textContent = T("copiado"); } } catch {}
  };
};

// ---------- routing ----------
$("#voltar").onclick = () => { location.hash = ""; };
$$("#lang button").forEach(b => b.onclick = () => { L = b.dataset.l; S.lang = L; salvar(); render(); });
window.addEventListener("hashchange", () => { const h = location.hash.slice(1); atual = fig(h) ? h : null; verCtx = false; selNota = 0; if (tocando) tocando(); render(); scrollTo(0, 0); });
atual = fig(location.hash.slice(1)) ? location.hash.slice(1) : null;
render();

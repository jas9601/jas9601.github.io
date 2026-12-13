// Krachkladde – Export: Text, PDF-Akkordblatt, MP3-Demo, Sicherung
'use strict';
const EXP = (() => {
  const order = s => (s.arr && s.arr.length ? s.arr : s.parts.map(p => p.id)).map(id => s.parts.find(p => p.id === id)).filter(Boolean);
  const meta = s => [s.key ? keyName(s.key) : '', s.bpm ? s.bpm + ' BPM' : '', s.tuning && s.tuning !== 'Standard (E)' ? s.tuning : '', s.genre ? GENRES[s.genre] : ''].filter(Boolean).join(' · ');
  function grid(p) { const out = []; for (let b = 0; b < p.bars; b++) out.push(' ' + ((p.chords[b] || '').trim() || '%') + ' '); const rows = []; for (let i = 0; i < out.length; i += 4) rows.push('|' + out.slice(i, i + 4).join('|') + '|'); return rows; }
  function text(s) {
    let t = s.title.toUpperCase() + '\n' + meta(s) + '\n';
    const seen = new Set();
    t += 'Aufbau: ' + order(s).map(p => p.name).join(' → ') + '\n\n';
    order(s).forEach(p => {
      if (seen.has(p.id)) { t += `[${p.name}] (siehe oben)\n\n`; return; } seen.add(p.id);
      t += `[${p.name}]${p.bars ? ' – ' + p.bars + ' Takte' : ''}\n` + grid(p).join('\n') + '\n';
      if (p.lyrics && p.lyrics.trim()) t += p.lyrics.trim() + '\n';
      if (p.riff) t += p.riff + '\n';
      t += '\n';
    });
    return t.trim() + '\n';
  }
  // ---------- Mini-PDF (Helvetica/Courier, WinAnsi) ----------
  const WA = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '–': 150, '—': 151, '→': 187 };
  function enc(str) { let o = ''; for (const ch of String(str)) { const c = ch.charCodeAt(0); if (WA[ch]) o += String.fromCharCode(ch === '→' ? 187 : WA[ch]); else if (c < 256) o += ch; else o += '?'; } return o.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)'); }
  function pdf(s) {
    const pages = []; let cur = []; let y = 800; const L = 50, Wd = 495;
    const np = () => { pages.push(cur); cur = []; y = 800; };
    const need = h => { if (y - h < 50) np(); };
    const line = (txt, font = 'F1', size = 11, x = L, color = '0 0 0') => { need(size * 1.4); cur.push(`BT ${color} rg /${font} ${size} Tf ${x} ${y.toFixed(1)} Td (${enc(txt)}) Tj ET`); y -= size * 1.4; };
    const wrap = (txt, size, font) => { const maxC = Math.floor(Wd / (size * (font === 'F3' ? 0.6 : 0.5))); const words = String(txt).split(' '); const out = []; let l = ''; for (const w of words) { if ((l + ' ' + w).trim().length > maxC) { out.push(l); l = w; } else l = (l + ' ' + w).trim(); } out.push(l); return out; };
    line(s.title, 'F2', 24); line(meta(s), 'F1', 11, L, '.4 .4 .4'); y -= 4;
    wrap('Aufbau: ' + order(s).map(p => p.name).join(' → '), 10, 'F1').forEach(l => line(l, 'F1', 10, L, '.3 .3 .3')); y -= 8;
    const seen = new Set();
    order(s).forEach(p => {
      if (seen.has(p.id)) return; seen.add(p.id);
      need(60); cur.push(`.85 .2 .17 rg ${L - 6} ${y - 4} 4 18 re f`); line(p.name + (p.bars ? '  ·  ' + p.bars + ' Takte' : ''), 'F2', 14); y -= 2;
      grid(p).forEach(r => line(r, 'F4', 11, L, '.55 .38 0'));
      y -= 2;
      (p.lyrics || '').split('\n').forEach(l => wrap(l, 11, 'F1').forEach(w => line(w, 'F1', 11)));
      if (p.riff) { y -= 4; p.riff.split('\n').filter(Boolean).forEach(l => line(l, 'F3', 8)); }
      y -= 10;
    });
    line('Krachkladde · ' + new Date().toLocaleDateString('de-DE'), 'F1', 8, L, '.5 .5 .5');
    pages.push(cur);
    // Objekte zusammenbauen
    const objs = []; const add = o => { objs.push(o); return objs.length; };
    const cat = add(''), pgs = add('');
    const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const f3 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>');
    const f4 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>');
    const kids = [];
    pages.forEach(c => { const st = c.join('\n'); const cs = add(`<< /Length ${st.length} >>\nstream\n${st}\nendstream`); kids.push(add(`<< /Type /Page /Parent ${pgs} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R /F4 ${f4} 0 R >> >> /Contents ${cs} 0 R >>`)); });
    objs[cat - 1] = `<< /Type /Catalog /Pages ${pgs} 0 R >>`; objs[pgs - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
    let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'; const off = [];
    objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xr = out.length; out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R >>\nstartxref\n${xr}\n%%EOF`;
    const u = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255;
    return new Blob([u], { type: 'application/pdf' });
  }
  const fname = (s, ext) => (s.title || 'Song').replace(/[^A-Za-zÄÖÜäöüß0-9 _.-]/g, '').trim().replace(/\s+/g, ' ') + '.' + ext;
  async function demo(s, prog) { const buf = await AU.render(s, prog); return await AU.mp3(buf, prog); }
  // ---------- Sicherung ----------
  async function backup() {
    const data = { app: 'krachkladde', v: 1, ts: Date.now(), songs: LS.get('songs', []), ideas: LS.get('ideas', []), beats: LS.get('beats', []), memos: LS.get('memos', []), set: LS.get('set', {}), learn: LS.get('learn', {}), blobs: {} };
    for (const m of data.memos) { const b = await IDB.get('memo:' + m.id); if (b) data.blobs[m.id] = { t: b.type, d: await b2s(b) }; }
    return new Blob([JSON.stringify(data)], { type: 'application/json' });
  }
  const b2s = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1]); f.readAsDataURL(b); });
  async function restore(file) {
    const d = JSON.parse(await file.text()); if (d.app !== 'krachkladde') throw new Error('Das ist keine Krachkladde-Sicherung.');
    const merge = (k, arr) => { const cur = LS.get(k, []); const ids = new Set(cur.map(x => x.id)); LS.set(k, [...(arr || []).filter(x => !ids.has(x.id)), ...cur]); };
    merge('songs', d.songs); merge('ideas', d.ideas); merge('beats', d.beats); merge('memos', d.memos);
    for (const [id, b] of Object.entries(d.blobs || {})) { const bin = atob(b.d); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); await IDB.put('memo:' + id, new Blob([u], { type: b.t })); }
    return (d.songs || []).length;
  }
  return { text, pdf, demo, backup, restore, fname, grid };
})();

// Kleiner PDF-Baukasten (A4, Helvetica) – ohne fremde Bibliotheken, läuft offline.
const PDF_MAP = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '−': 45, ' ': 32, ' ': 32 };
function pdfCode(ch) {
  if (PDF_MAP[ch] !== undefined) return PDF_MAP[ch];
  const c = ch.charCodeAt(0);
  if (c >= 32 && c < 127) return c;
  if (c >= 160 && c <= 255) return c;
  return 63; // ?
}
class PdfDoc {
  constructor() { this.pages = []; this.W = 595.28; this.H = 841.89; this.addPage(); }
  addPage() { this.cur = []; this.pages.push(this.cur); return this; }
  width(str, size, bold) {
    const w = HELV_W[bold ? 'Helvetica-Bold' : 'Helvetica']; let s = 0;
    for (const ch of String(str)) { const c = pdfCode(ch); s += (w[c - 32] || 556); }
    return s * size / 1000;
  }
  enc(str) {
    let o = '';
    for (const ch of String(str)) {
      const c = pdfCode(ch);
      if (c === 40 || c === 41 || c === 92) o += '\\' + String.fromCharCode(c);
      else if (c > 126) o += '\\' + c.toString(8).padStart(3, '0');
      else o += String.fromCharCode(c);
    }
    return o;
  }
  // y wird von oben gemessen
  text(x, y, str, { size = 10, bold = false, align = 'left', color } = {}) {
    let tx = x; const w = this.width(str, size, bold);
    if (align === 'right') tx = x - w; else if (align === 'center') tx = x - w / 2;
    const col = color ? color.join(' ') + ' rg ' : '0 0 0 rg ';
    this.cur.push(`BT ${col}/${bold ? 'F2' : 'F1'} ${size} Tf ${tx.toFixed(2)} ${(this.H - y).toFixed(2)} Td (${this.enc(str)}) Tj ET`);
    return w;
  }
  fit(str, maxW, size, bold) { // kürzt zu lange Texte mit …
    str = String(str); if (this.width(str, size, bold) <= maxW) return str;
    while (str.length > 1 && this.width(str + '…', size, bold) > maxW) str = str.slice(0, -1);
    return str + '…';
  }
  line(x1, y1, x2, y2, w = 0.6, gray = 0) { this.cur.push(`${gray} G ${w} w ${x1.toFixed(2)} ${(this.H - y1).toFixed(2)} m ${x2.toFixed(2)} ${(this.H - y2).toFixed(2)} l S`); }
  rect(x, y, w, h, lw = 0.6) { this.cur.push(`0 G ${lw} w ${x.toFixed(2)} ${(this.H - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`); }
  fill(x, y, w, h, gray = 0.93) { this.cur.push(`${gray} g ${x.toFixed(2)} ${(this.H - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f 0 g`); }
  bytes() {
    const objs = [];
    const add = s => { objs.push(s); return objs.length; };
    const catalog = add(''); const pagesId = add('');
    const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const kids = [];
    for (const p of this.pages) {
      const stream = p.join('\n');
      const cs = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
      kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${this.W} ${this.H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${cs} 0 R >>`));
    }
    objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
    let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const offs = [];
    objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const x = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
    out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${x}\n%%EOF`;
    const b = new Uint8Array(out.length);
    for (let i = 0; i < out.length; i++) b[i] = out.charCodeAt(i) & 255;
    return b;
  }
}

/* ---------- Tabellen-Helfer: Spalten mit Rahmen, Seitenumbruch mit wiederholtem Kopf ---------- */
class PdfTable {
  constructor(doc, { x = 50, y, cols, head, title, size = 10 }) {
    Object.assign(this, { doc, x, y, cols, head, title, size });
    this.width = cols.reduce((s, c) => s + c.w, 0);
    this.bottom = doc.H - 60;
    this.drawHead();
  }
  drawHead() {
    const d = this.doc; const h = 26;
    d.fill(this.x, this.y, this.width, h, 0.92);
    let cx = this.x;
    for (const c of this.cols) {
      d.text(c.align === 'right' ? cx + c.w - 6 : cx + 6, this.y + 16.5, c.head, { size: 9, bold: true, align: c.align === 'right' ? 'right' : 'left' });
      cx += c.w;
    }
    this.vlines(this.y, this.y + h); d.line(this.x, this.y, this.x + this.width, this.y, 0.8); d.line(this.x, this.y + h, this.x + this.width, this.y + h, 0.8);
    this.y += h; this.groupTop = this.y;
  }
  vlines(y1, y2) { let cx = this.x; this.doc.line(cx, y1, cx, y2, 0.8); for (const c of this.cols) { cx += c.w; this.doc.line(cx, y1, cx, y2, 0.8); } }
  ensure(h) {
    if (this.y + h <= this.bottom) return false;
    this.vlines(this.groupTop, this.y); this.doc.line(this.x, this.y, this.x + this.width, this.y, 0.8);
    this.doc.addPage(); this.y = 50;
    if (this.title) { this.doc.text(this.x, this.y, this.title + ' (Fortsetzung)', { size: 10, bold: true }); this.y += 14; }
    this.drawHead(); return true;
  }
  // cells: Array von Strings (oder {t, bold})
  row(cells, { bold = false, h = 18, shade = false } = {}) {
    this.ensure(h);
    if (shade) this.doc.fill(this.x, this.y, this.width, h, 0.95);
    let cx = this.x;
    this.cols.forEach((c, i) => {
      let v = cells[i]; if (v === undefined || v === null || v === '') { cx += c.w; return; }
      const b = typeof v === 'object' ? !!v.bold : bold; const t = typeof v === 'object' ? v.t : v;
      const txt = this.doc.fit(t, c.w - 12, this.size, b);
      this.doc.text(c.align === 'right' ? cx + c.w - 6 : cx + 6, this.y + h - 5.5, txt, { size: this.size, bold: b, align: c.align === 'right' ? 'right' : 'left' });
      cx += c.w;
    });
    this.y += h;
  }
  rule(w = 0.8) { this.doc.line(this.x, this.y, this.x + this.width, this.y, w); this.vlines(this.groupTop, this.y); this.groupTop = this.y; }
  end() { this.rule(0.8); }
}

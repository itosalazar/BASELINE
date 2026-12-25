import { pageParts } from '../content/journal';

/** The blank journal page as a one-page A5 PDF, written by hand so nothing extra has to be downloaded. */
export function journalPdf(): File {
  const W = 420, H = 595, M = 40;
  const code: Record<string, string> = { '’': '\\222', '“': '\\223', '”': '\\224', '…': '\\205' };
  const esc = (s: string) => s.replace(/[\\()]/g, '\\$&').replace(/[’“”…]/g, (c) => code[c]!);
  let c = '';
  const text = (x: number, y: number, size: number, s: string, font = 'F1', rgb = '0.04 0.07 0.15') => { c += `BT ${rgb} rg /${font} ${size} Tf ${x} ${y} Td (${esc(s)}) Tj ET\n`; };
  const line = (x1: number, y: number, x2: number, w: number, rgb: string) => { c += `${rgb} RG ${w} w ${x1} ${y} m ${x2} ${y} l S\n`; };
  const lines = [2, 4, 4, 4, 3], step = 18.5;
  let y = H - 48;
  pageParts.forEach((p, i) => {
    text(M, y, 13, String(i + 1), 'F2', '0.85 0.2 0.1'); text(M + 20, y, 13, p.title, 'F2');
    text(M + 20, y - 13, 8.5, p.instruction, 'F1', '0.4 0.42 0.5');
    y -= 15;
    for (let l = 0; l < lines[i]!; l++) { y -= step; line(M + 20, y, W - M, 0.5, '0.7 0.72 0.8'); }
    y -= 27;
  });
  line(M, 30, W - M, 0.8, '0.85 0.2 0.1');
  text(M, 18, 8, 'Baseline. Part 4 doesn’t have to win against part 3. It only has to be on the page.', 'F1', '0.4 0.42 0.5');
  const font = (n: string) => `<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`;
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>`,
    `<< /Length ${c.length} >>\nstream\n${c}endstream`, font('Helvetica'), font('Helvetica-Bold')];
  let out = '%PDF-1.4\n'; const at: number[] = [];
  objects.forEach((o, i) => { at.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${at.map((a) => String(a).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new File([out], 'baseline-journal-page.pdf', { type: 'application/pdf' });
}

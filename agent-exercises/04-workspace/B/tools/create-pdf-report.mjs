import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../workspace');
const outputDirectory = path.join(workspaceRoot, 'outputs');

function pdfFromText(content) {
  const normalized = content.normalize('NFKD').replace(/[^\x20-\x7E\n\r\t]/g, '?');
  const lines = normalized.split(/\r?\n/).flatMap((line) => {
    const words = line.split(/\s+/);
    const wrapped = [];
    let current = '';
    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (next.length > 88 && current) { wrapped.push(current); current = word.slice(0, 88); }
      else current = next;
    }
    if (current) wrapped.push(current);
    return wrapped.length ? wrapped : [''];
  }).slice(0, 48);
  const escape = (line) => line.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const commands = lines.map((line) => `(${escape(line)}) Tj T*`).join('\n');
  const stream = `BT\n/F1 10 Tf\n50 748 Td\n14 TL\n${commands}\nET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(stream, 'ascii')} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, 'ascii'));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf, 'ascii');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'ascii');
}

const [filename, title, ...contentParts] = process.argv.slice(2);
const content = contentParts.join(' ').trim();
if (!filename || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,100}\.pdf$/i.test(filename) || !title?.trim() || !content) {
  console.error('Usage: node tools/create-pdf-report.mjs <filename.pdf> <title> <report text>');
  process.exit(2);
}
if (content.length > 18000) {
  console.error('Report text exceeds the 18,000-character exercise limit.');
  process.exit(2);
}

const destination = path.join(outputDirectory, filename);
const bytes = pdfFromText(`${title.trim()}\n\n${content}`);
try {
  await writeFile(destination, bytes, { flag: 'wx' });
  console.log(JSON.stringify({ tool: 'create_pdf_report', status: 'succeeded', filename, path: path.relative(process.cwd(), destination), mimeType: 'application/pdf', bytes: bytes.length }));
} catch (error) {
  console.error(JSON.stringify({ tool: 'create_pdf_report', status: 'failed', filename, error: error.code === 'EEXIST' ? 'File already exists; choose another filename.' : 'Could not create PDF in the configured output folder.' }));
  process.exit(1);
}

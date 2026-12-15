// Nested JSON records -> dotted-column CSV.
// Reads the single file in MAKEFUN_INPUT_DIR (default /input) and writes the
// same file name with a .out extension into MAKEFUN_OUTPUT_DIR (default /output).
import fs from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const fileName = fs.readdirSync(inDir)[0];
const rows = JSON.parse(fs.readFileSync(inDir + '/' + fileName));

const names = [];
const colMap = Object.create(null);
const root = { kids: Object.create(null), name: null, idx: -1 };
const sparseRows = new Array(rows.length);
let totalStored = 0;

function quoteCell(s) {
  if (!s.includes(',') && !s.includes('"') && !s.includes('\n') && !s.includes('\r')) return s;
  if (s.includes('"')) s = s.replace(/"/g, '""');
  return '"' + s + '"';
}

function walk(obj, node, cells) {
  for (const k in obj) {
    let child = node.kids[k];
    if (child === undefined) {
      child = {
        kids: Object.create(null),
        name: node.name === null ? k : node.name + '.' + k,
        idx: -1,
      };
      node.kids[k] = child;
    }
    const v = obj[k];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, child, cells);
      continue;
    }
    if (child.idx < 0) {
      let idx = colMap[child.name];
      if (idx === undefined) {
        idx = names.length;
        colMap[child.name] = idx;
        names.push(child.name);
      }
      child.idx = idx;
    }
    if (v === null) continue;
    const t = typeof v;
    let cell;
    if (t === 'string') {
      if (v === '') continue;
      cell = quoteCell(v);
    } else if (t === 'number') {
      cell = '' + v;
    } else if (t === 'boolean') {
      cell = v ? 'true' : 'false';
    } else {
      const s = JSON.stringify(v);
      if (v.length >= 2) {
        cell = s.includes('"') ? '"' + s.replace(/"/g, '""') + '"' : '"' + s + '"';
      } else if (!s.includes(',') && !s.includes('"')) {
        cell = s;
      } else {
        cell = s.includes('"') ? '"' + s.replace(/"/g, '""') + '"' : '"' + s + '"';
      }
    }
    cells.push(child.idx, cell);
  }
}

for (let r = 0; r < rows.length; r++) {
  const cells = [];
  const row = rows[r];
  if (row !== null && typeof row === 'object' && !Array.isArray(row)) walk(row, root, cells);
  sparseRows[r] = cells;
  totalStored += cells.length >> 1;
}

const ncols = names.length;
let out;
if (ncols === 0) {
  out = '\n'.repeat(rows.length + 1);
} else {
  const sorted = names.slice().sort();
  const remap = new Int32Array(ncols);
  for (let p = 0; p < ncols; p++) remap[colMap[sorted[p]]] = p;
  out = '';
  for (let i = 0; i < ncols; i++) out += (i === 0 ? '' : ',') + quoteCell(sorted[i]);
  out += '\n';
  if (totalStored >= 0.12 * ncols * rows.length) {
    const dense = new Array(ncols);
    for (let r = 0; r < rows.length; r++) {
      dense.fill('');
      const cells = sparseRows[r];
      for (let i = 0; i < cells.length; i += 2) dense[remap[cells[i]]] = cells[i + 1];
      out += dense.join(',') + '\n';
    }
  } else {
    const commas = ','.repeat(ncols);
    for (let r = 0; r < rows.length; r++) {
      const cells = sparseRows[r];
      for (let i = 0; i < cells.length; i += 2) cells[i] = remap[cells[i]];
      for (let i = 2; i < cells.length; i += 2) {
        const p = cells[i];
        const c = cells[i + 1];
        let j = i - 2;
        while (j >= 0 && cells[j] > p) {
          cells[j + 2] = cells[j];
          cells[j + 3] = cells[j + 1];
          j -= 2;
        }
        cells[j + 2] = p;
        cells[j + 3] = c;
      }
      let prev = -1;
      for (let i = 0; i < cells.length; i += 2) {
        const pos = cells[i];
        const gap = pos - prev - 1;
        out += commas.slice(0, prev < 0 ? gap : gap + 1) + cells[i + 1];
        prev = pos;
      }
      out += commas.slice(0, prev < 0 ? ncols - 1 : ncols - 1 - prev) + '\n';
    }
  }
}

const dot = fileName.lastIndexOf('.');
const outName = (dot > 0 ? fileName.slice(0, dot) : fileName) + '.out';
fs.writeFileSync(outDir + '/' + outName, out);

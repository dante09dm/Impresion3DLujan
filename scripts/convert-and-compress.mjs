import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const SEED_DIR = process.env.SEED_DIR;
const ONLY     = process.env.ONLY || null;
const RAW_EXT  = ['.obj', '.stl'];

function fmt(b) {
  return b < 1024*1024 ? (b/1024).toFixed(1)+' KB' : (b/1048576).toFixed(2)+' MB';
}

function safeUnlink(p) {
  try { fs.unlinkSync(p); return true; }
  catch (e) { if (['EPERM','EACCES','ENOENT'].includes(e.code)) return false; throw e; }
}

function convertRawToGlb(inputPath) {
  const out = inputPath.replace(/\.(obj|stl)$/i, '.glb');
  // CRÍTICO: computar y exportar vertex normals — sin esto los modelos se ven planos
  const py = [
    'import trimesh',
    `m = trimesh.load(r"""${inputPath}""", force="mesh")`,
    '_ = m.vertex_normals  # trigger smooth normal computation',
    `m.export(r"""${out}""", file_type="glb", include_normals=True)`
  ].join('\n');
  execSync(`python3 -c '${py.replace(/'/g, "'\\''")}'`, { stdio: 'inherit' });
  return out;
}

function optimizeGlb(glbPath) {
  const tmp = `/tmp/opt_${Date.now()}_${path.basename(glbPath)}`;
  execSync(`gltf-transform optimize "${glbPath}" "${tmp}" --texture-compress webp --compress meshopt`, { stdio: 'inherit' });
  const buf = fs.readFileSync(tmp);
  fs.writeFileSync(glbPath, buf);
  safeUnlink(tmp);
}

function processFolder(folder) {
  console.log(`\n=== ${path.basename(folder)} ===`);
  const files = fs.readdirSync(folder).filter(f => !f.startsWith('.'));

  const raws = files.filter(f => RAW_EXT.includes(path.extname(f).toLowerCase()));
  for (const f of raws) {
    const input = path.join(folder, f);
    const before = fs.statSync(input).size;
    process.stdout.write(`  [conv] ${f} (${fmt(before)}) -> `);
    const glb = convertRawToGlb(input);
    if (!safeUnlink(input)) console.log(`     aviso: no pude borrar ${f}`);
    console.log(`  ${path.basename(glb)} (${fmt(fs.statSync(glb).size)})`);
  }

  const glbs = fs.readdirSync(folder).filter(f => f.toLowerCase().endsWith('.glb'));
  for (const f of glbs) {
    const glb = path.join(folder, f);
    const before = fs.statSync(glb).size;
    process.stdout.write(`  [opt]  ${f} (${fmt(before)}) -> `);
    optimizeGlb(glb);
    const after = fs.statSync(glb).size;
    const pct = (100 - (after/before)*100).toFixed(1);
    console.log(`  (${fmt(after)}) -${pct}%`);
  }
}

const targets = fs.readdirSync(SEED_DIR, { withFileTypes: true })
  .filter(d => d.isDirectory())
  .filter(d => ONLY ? d.name === ONLY : true)
  .map(d => path.join(SEED_DIR, d.name));

console.log(`Procesando ${targets.length} producto(s)...`);
targets.forEach(processFolder);
console.log('\nListo.');

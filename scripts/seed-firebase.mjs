#!/usr/bin/env node
/**
 * Seed de productos a Firebase desde _seed_source/<slug>/
 *
 * Cada carpeta debe tener:
 *   - info.txt        (nombre, precio, categoria, destacado, recomendado, modelos, descripcion)
 *   - preview.png     (portada)
 *   - N archivos .glb (modelos; orden alfabético/numérico → mismo orden del pack)
 *
 * Uso:
 *   SEED_DIR=_seed_source node scripts/seed-firebase.mjs            # todos
 *   SEED_DIR=_seed_source ONLY=pack-pokemon node scripts/seed-firebase.mjs
 *   SEED_DIR=_seed_source DRY_RUN=1 node scripts/seed-firebase.mjs  # sin subir
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import admin from 'firebase-admin';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const SEED_DIR = process.env.SEED_DIR
  ? path.resolve(ROOT, process.env.SEED_DIR)
  : path.resolve(ROOT, '_seed_source');
const ONLY       = process.env.ONLY || null;
const DRY_RUN    = process.env.DRY_RUN === '1';
const UPDATE_KEY = process.env.UPDATE_KEY || null; // si está seteado, re-usa esa key (sobreescribe)

const SERVICE_ACCOUNT_PATH = path.resolve(ROOT, 'serviceAccount.json');

// ── helpers ────────────────────────────────────────────────

function fmt(b) {
  return b < 1024 * 1024 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(2) + ' MB';
}

function parseInfoTxt(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  const out = {
    nombre: null, precio: null, categoria: null,
    destacado: false, recomendado: false,
    modelos: [], descripcion: ''
  };
  const lines = raw.split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const m = line.match(/^\s*([a-záéíóúñ]+)\s*:\s*(.*)$/i);
    if (m) {
      const key = m[1].toLowerCase();
      const val = m[2].trim();
      if (key === 'descripcion' || key === 'descripción') {
        // Everything from next line until EOF or blank-then-new-key
        const descLines = [];
        i++;
        while (i < lines.length) descLines.push(lines[i++]);
        out.descripcion = descLines.join('\n').trim();
        break;
      }
      if (key === 'nombre')       out.nombre = val;
      else if (key === 'precio')  out.precio = Number(val.replace(/[^\d.]/g, ''));
      else if (key === 'categoria' || key === 'categoría') out.categoria = val;
      else if (key === 'destacado')   out.destacado   = /^(si|sí|yes|true|1)$/i.test(val);
      else if (key === 'recomendado') out.recomendado = /^(si|sí|yes|true|1)$/i.test(val);
      else if (key === 'modelos') out.modelos = val.split(',').map(s => s.trim()).filter(Boolean);
    }
    i++;
  }
  return out;
}

// Genera un download URL de Firebase Storage idéntico al que produce el client SDK
async function uploadToStorage(bucket, localPath, remotePath) {
  const token = crypto.randomUUID();
  await bucket.upload(localPath, {
    destination: remotePath,
    metadata: {
      cacheControl: 'public, max-age=31536000',
      metadata: { firebaseStorageDownloadTokens: token }
    }
  });
  const encoded = encodeURIComponent(remotePath);
  return `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encoded}?alt=media&token=${token}`;
}

function sortedGlbs(folder) {
  return fs.readdirSync(folder)
    .filter(f => f.toLowerCase().endsWith('.glb'))
    .sort((a, b) => {
      const na = parseInt(a.match(/^(\d+)/)?.[1] ?? '999', 10);
      const nb = parseInt(b.match(/^(\d+)/)?.[1] ?? '999', 10);
      return na - nb || a.localeCompare(b);
    });
}

// ── main ───────────────────────────────────────────────────

async function seedProduct(db, bucket, folder) {
  const slug = path.basename(folder);
  console.log(`\n━━━ ${slug} ━━━`);

  const infoPath = path.join(folder, 'info.txt');
  if (!fs.existsSync(infoPath)) {
    console.log(`  ⏭  sin info.txt, salteando`);
    return;
  }
  const info = parseInfoTxt(infoPath);
  console.log(`  📝 ${info.nombre} · $${info.precio} · ${info.categoria} · ${info.modelos.length} modelos`);

  const previewPath = path.join(folder, 'preview.png');
  if (!fs.existsSync(previewPath)) throw new Error(`falta preview.png en ${slug}`);

  const glbs = sortedGlbs(folder);
  if (glbs.length === 0) throw new Error(`no hay GLBs en ${slug}`);
  console.log(`  📦 GLBs: ${glbs.join(', ')}`);

  if (DRY_RUN) { console.log(`  🟡 DRY_RUN — no subo nada`); return; }

  // Generate or reuse Firestore key
  const key = UPDATE_KEY || db.collection('products').doc().id;
  console.log(`  🔑 key: ${key}${UPDATE_KEY ? ' (UPDATE existing)' : ''}`);

  // Upload preview (se guarda como preview.jpg por compat con productSaga)
  const previewRemote = `products/${key}/preview.jpg`;
  process.stdout.write(`  ⬆  ${path.basename(previewPath)} (${fmt(fs.statSync(previewPath).size)})... `);
  const previewImageURL = await uploadToStorage(bucket, previewPath, previewRemote);
  console.log('ok');

  // Upload each GLB
  const models = [];
  for (let i = 0; i < glbs.length; i++) {
    const glbPath = path.join(folder, glbs[i]);
    const remote = `products/${key}/models/${i}/preview.glb`;
    process.stdout.write(`  ⬆  ${glbs[i]} (${fmt(fs.statSync(glbPath).size)})... `);
    const glbURL = await uploadToStorage(bucket, glbPath, remote);
    const modelName = info.modelos[i] || `Modelo ${i + 1}`;
    models.push({ name: modelName, glbURL, stlURLs: [] });
    console.log('ok');
  }

  // Build Firestore doc
  const product = {
    name: info.nombre,
    category: info.categoria,
    price: info.precio,
    description: info.descripcion,
    previewImageURL,
    models,
    availableColors: null,
    isFeatured: info.destacado,
    isRecommended: info.recomendado,
    dateAdded: Date.now()
  };

  await db.collection('products').doc(key).set(product);
  console.log(`  ✅ Firestore products/${key} creado`);
}

async function main() {
  if (!fs.existsSync(SERVICE_ACCOUNT_PATH)) {
    console.error(`❌ Falta ${SERVICE_ACCOUNT_PATH}`);
    console.error(`   Firebase Console → Project Settings → Service Accounts → Generate new private key`);
    process.exit(1);
  }
  const serviceAccount = JSON.parse(fs.readFileSync(SERVICE_ACCOUNT_PATH, 'utf8'));

  // Read storage bucket from .env
  const envPath = path.resolve(ROOT, '.env');
  const envText = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
  const bucketMatch = envText.match(/VITE_FIREBASE_STORAGE_BUCKET=(\S+)/);
  const storageBucket = bucketMatch ? bucketMatch[1] : `${serviceAccount.project_id}.appspot.com`;

  console.log(`🔥 Firebase project: ${serviceAccount.project_id}`);
  console.log(`🪣 Storage bucket:   ${storageBucket}`);
  console.log(`📂 Seed dir:         ${SEED_DIR}`);
  if (ONLY)    console.log(`🎯 Only:             ${ONLY}`);
  if (DRY_RUN) console.log(`🟡 DRY RUN`);

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket
  });

  const db = admin.firestore();
  const bucket = admin.storage().bucket();

  const targets = fs.readdirSync(SEED_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .filter(d => ONLY ? d.name === ONLY : true)
    .map(d => path.join(SEED_DIR, d.name));

  console.log(`\nProductos a procesar: ${targets.length}`);
  for (const folder of targets) {
    try {
      await seedProduct(db, bucket, folder);
    } catch (e) {
      console.error(`  ❌ Error en ${path.basename(folder)}: ${e.message}`);
    }
  }

  console.log('\n✨ Listo');
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });

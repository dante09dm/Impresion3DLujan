#!/usr/bin/env node
/**
 * Aplica la configuración de cors.json al bucket de Firebase Storage.
 * Usa firebase-admin (ya instalado) — no requiere gsutil.
 *
 * Uso: node scripts/apply-cors.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import admin from 'firebase-admin';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.PROJECT_ROOT || path.resolve(__dirname, '..');

const serviceAccount = JSON.parse(
  fs.readFileSync(path.resolve(ROOT, 'serviceAccount.json'), 'utf8')
);
const corsRules = JSON.parse(
  fs.readFileSync(path.resolve(ROOT, 'cors.json'), 'utf8')
);

// Leer bucket desde .env
const envText = fs.readFileSync(path.resolve(ROOT, '.env'), 'utf8');
const bucketName = envText.match(/VITE_FIREBASE_STORAGE_BUCKET=(\S+)/)?.[1]
  || `${serviceAccount.project_id}.appspot.com`;

console.log(`🔥 Proyecto:  ${serviceAccount.project_id}`);
console.log(`🪣 Bucket:    ${bucketName}`);
console.log(`📄 Reglas:\n${JSON.stringify(corsRules, null, 2)}\n`);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: bucketName
});

const bucket = admin.storage().bucket();

// GCS espera el shape: [{ origin, method, responseHeader, maxAgeSeconds }]
const gcsRules = corsRules.map(r => ({
  origin: r.origin,
  method: r.method,
  responseHeader: r.responseHeader,
  maxAgeSeconds: r.maxAgeSeconds
}));

try {
  await bucket.setCorsConfiguration(gcsRules);
  console.log('✅ CORS aplicado al bucket.\n');

  // Verificar
  const [metadata] = await bucket.getMetadata();
  console.log('📋 CORS actual en el bucket:');
  console.log(JSON.stringify(metadata.cors, null, 2));
} catch (e) {
  console.error('❌ Error:', e.message);
  process.exit(1);
}

process.exit(0);

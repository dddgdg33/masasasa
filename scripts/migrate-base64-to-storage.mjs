// Fase 4b — migrasikan nilai `data:` (base64) yang tersisa di baris database
// ke Supabase Storage, lalu ganti dengan public URL.
//
// Jalankan: node scripts/migrate-base64-to-storage.mjs
// Butuh di .env: VITE_SUPABASE_URL + VITE_SERVICE_ROLE_KEY
// Idempotent: baris yang sudah berisi URL tidak disentuh. Aman dijalankan ulang.

import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import sharp from 'sharp';

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const serviceRoleKey = process.env.VITE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('Set VITE_SUPABASE_URL dan VITE_SERVICE_ROLE_KEY di .env');
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const VENDOR_BUCKET = 'vendor-assets';
const GALLERY_BUCKET = 'gallery-images';

// Tabel yang discan. Gallery tetap ke gallery-images; sisanya ke vendor-assets.
const TABLES = [
  'profiles',
  'projects',
  'transactions',
  'packages',
  'clients',
  'bookings',
  'vendor_profiles',
  'vendor_portfolios',
  'galleries',
];

const DRY_RUN = process.argv.includes('--dry-run');
const DATA_URL_RE = /^data:([a-zA-Z0-9.+-]+\/[a-zA-Z0-9.+-]+)(;[^,]*)?;base64,([\s\S]+)$/;

function decodeDataUrl(value) {
  const match = typeof value === 'string' ? value.match(DATA_URL_RE) : null;
  if (!match) return null;
  return {
    mimeType: match[1].toLowerCase(),
    buffer: Buffer.from(match[3], 'base64'),
  };
}

async function convertImage(buffer, mimeType) {
  if (mimeType === 'image/gif' || mimeType === 'image/svg+xml') {
    return { buffer, mimeType, extension: mimeType === 'image/gif' ? 'gif' : 'svg' };
  }
  const optimized = await sharp(buffer)
    .rotate()
    .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer();
  return { buffer: optimized, mimeType: 'image/webp', extension: 'webp' };
}

async function uploadDataUrl(value, bucket, table, rowId, fieldPath) {
  const decoded = decodeDataUrl(value);
  if (!decoded) return null;
  if (DRY_RUN) return 'dry-run://placeholder';

  let payload = decoded.buffer;
  let mimeType = decoded.mimeType;
  let extension;

  if (mimeType.startsWith('image/')) {
    const converted = await convertImage(payload, mimeType);
    payload = converted.buffer;
    mimeType = converted.mimeType;
    extension = converted.extension;
  } else {
    extension = mimeType.split('/')[1]?.replace(/[^a-z0-9]/g, '') || 'bin';
  }

  const safeId = encodeURIComponent(String(rowId)).replaceAll('%', '_');
  const safeField = fieldPath.replace(/[^a-zA-Z0-9/_-]/g, '_');
  const path = `migrated-base64/${table}/${safeId}/${safeField}.${extension}`;

  const { error } = await supabase.storage.from(bucket).upload(path, payload, {
    contentType: mimeType,
    cacheControl: '31536000',
    upsert: true,
  });
  if (error) throw new Error(`upload ${table}.${fieldPath} row ${rowId}: ${error.message}`);

  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

// Telusuri rekursif; kembalikan { changed, value } dengan data URL diganti URL.
async function rewriteValue(value, ctx, fieldPath) {
  if (typeof value === 'string') {
    if (!value.startsWith('data:')) return { changed: false, value };
    const url = await uploadDataUrl(value, ctx.bucket, ctx.table, ctx.rowId, fieldPath);
    return url ? { changed: true, value: url } : { changed: false, value };
  }
  if (Array.isArray(value)) {
    let changed = false;
    const next = [];
    for (let i = 0; i < value.length; i++) {
      const res = await rewriteValue(value[i], ctx, `${fieldPath}/${i}`);
      changed = changed || res.changed;
      next.push(res.value);
    }
    return { changed, value: changed ? next : value };
  }
  if (value && typeof value === 'object') {
    let changed = false;
    const next = {};
    for (const [key, item] of Object.entries(value)) {
      const res = await rewriteValue(item, ctx, `${fieldPath}/${key}`);
      changed = changed || res.changed;
      next[key] = res.value;
    }
    return { changed, value: changed ? next : value };
  }
  return { changed: false, value };
}

async function migrateTable(table) {
  const bucket = table === 'galleries' ? GALLERY_BUCKET : VENDOR_BUCKET;
  const { data: rows, error } = await supabase.from(table).select('*');
  if (error) {
    console.log(`${table}: skip (${error.message})`);
    return;
  }
  if (!rows?.length) {
    console.log(`${table}: 0 rows`);
    return;
  }

  let migratedRows = 0;
  let migratedFields = 0;
  for (const row of rows) {
    const patch = {};
    for (const [column, value] of Object.entries(row)) {
      if (column === 'id' || value == null) continue;
      const ctx = { bucket, table, rowId: row.id, tableName: table };
      const res = await rewriteValue(value, ctx, column);
      if (res.changed) {
        patch[column] = res.value;
        migratedFields += 1;
      }
    }
    if (Object.keys(patch).length === 0) continue;
    if (DRY_RUN) {
      migratedRows += 1;
      console.log(`  [dry-run] ${table} ${rowId}: ${Object.keys(patch).join(', ')}`);
      continue;
    }

    const { error: updateError } = await supabase.from(table).update(patch).eq('id', row.id);
    if (updateError) throw new Error(`${table} row ${row.id} update failed: ${updateError.message}`);
    migratedRows += 1;
    console.log(`  ${table} ${row.id}: ${Object.keys(patch).join(', ')}`);
  }
  console.log(`${table}: ${migratedRows}/${rows.length} rows updated, ${migratedFields} fields`);
}

for (const table of TABLES) {
  await migrateTable(table);
}

console.log('Base64 migration complete. Jalankan ulang untuk verifikasi (harus 0 perubahan).');

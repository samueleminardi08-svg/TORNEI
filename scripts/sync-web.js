const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');

// Keep local vendor/supabase.js synced from pinned @supabase/supabase-js UMD bundle
const supabaseUmdSrc = path.join(root, 'node_modules', '@supabase', 'supabase-js', 'dist', 'umd', 'supabase.js');
const vendorDir = path.join(root, 'vendor');
if (fs.existsSync(supabaseUmdSrc)) {
  fs.mkdirSync(vendorDir, { recursive: true });
  fs.copyFileSync(supabaseUmdSrc, path.join(vendorDir, 'supabase.js'));
}

const files = [
  'index.html',
  'privacy.html',
  'terms.html',
  'delete-account.html',
  'sw.js',
  'manifest.json',
  'icon.png',
  'icon-192.png',
  'vendor/supabase.js',
  'js/i18n.js',
  'js/sports-catalog.js',
  'js/sport-advanced.js',
  'js/sport-rules.js',
  'js/bracket-engine.js',
  'js/supabase-config.js',
  'js/cloud-sync.js'
];

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

for (const f of files) {
  const src = path.join(root, f);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing web asset: ${f}`);
  }
  const dest = path.join(distDir, f);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

console.log(`Synced ${files.length} web assets to dist/`);

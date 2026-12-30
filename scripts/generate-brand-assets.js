const fs = require('fs');
const path = require('path');

let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  // Resolve from @capacitor/assets nested or hoisted node_modules
  const candidates = [
    path.join(__dirname, '..', 'node_modules', 'sharp'),
    path.join(__dirname, '..', 'node_modules', '@capacitor', 'assets', 'node_modules', 'sharp')
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) {
      sharp = require(c);
      break;
    }
  }
}

if (!sharp) {
  throw new Error('sharp module not found');
}

const root = path.resolve(__dirname, '..');
const assetsDir = path.join(root, 'assets');
fs.mkdirSync(assetsDir, { recursive: true });

// Sport-Adaptive Pro Brand Icon SVG (1024x1024)
// Tri-sport diagonal energy arcs (Mini Tennis Lime, Ping Pong Cyan, Beach Tennis Coral)
// + Crisp geometric racket-T monogram & glowing sport orb
function buildIconSvg({ includeBg = true, scale = 1.0 } = {}) {
  const offset = (1024 * (1 - scale)) / 2;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1024" y2="1024" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#11151C"/>
      <stop offset="55%" stop-color="#0A0C10"/>
      <stop offset="100%" stop-color="#06080B"/>
    </linearGradient>
    <radialGradient id="glowLime" cx="72%" cy="28%" r="58%">
      <stop offset="0%" stop-color="#C8FF00" stop-opacity="0.28"/>
      <stop offset="65%" stop-color="#C8FF00" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#C8FF00" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowCyan" cx="20%" cy="82%" r="55%">
      <stop offset="0%" stop-color="#00D4FF" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#00D4FF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowCoral" cx="85%" cy="85%" r="48%">
      <stop offset="0%" stop-color="#FF6B35" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#FF6B35" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="frameGrad" x1="250" y1="220" x2="740" y2="800" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#CBD5E1"/>
    </linearGradient>
    <linearGradient id="orbGrad" x1="590" y1="190" x2="820" y2="430" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#DCFF4D"/>
      <stop offset="60%" stop-color="#C8FF00"/>
      <stop offset="100%" stop-color="#8CE000"/>
    </linearGradient>
    <linearGradient id="triArc" x1="180" y1="780" x2="860" y2="260" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#00D4FF"/>
      <stop offset="50%" stop-color="#C8FF00"/>
      <stop offset="100%" stop-color="#FF6B35"/>
    </linearGradient>
  </defs>

  ${includeBg ? `
  <rect width="1024" height="1024" fill="url(#bgGrad)"/>
  <rect width="1024" height="1024" fill="url(#glowLime)"/>
  <rect width="1024" height="1024" fill="url(#glowCyan)"/>
  <rect width="1024" height="1024" fill="url(#glowCoral)"/>
  <!-- Subtle court geometry lines -->
  <path d="M 110 860 L 914 164" stroke="url(#triArc)" stroke-width="6" stroke-opacity="0.22" stroke-linecap="round"/>
  <circle cx="512" cy="512" r="390" stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="4"/>
  ` : ''}

  <g transform="translate(${offset}, ${offset}) scale(${scale})">
    <!-- Dynamic sport speed arc behind emblem -->
    <path d="M 215 735 A 365 365 0 0 1 730 220" stroke="url(#triArc)" stroke-width="26" stroke-linecap="round" opacity="0.92"/>

    <!-- Stylized Pro Racket angled 42 deg -->
    <g transform="rotate(42 500 512)">
      <!-- Subtle string grid inside head -->
      <ellipse cx="500" cy="365" rx="168" ry="205" fill="#141923" fill-opacity="0.72"/>
      <g stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="8" clip-path="none">
        <line x1="420" y1="195" x2="420" y2="535"/>
        <line x1="500" y1="168" x2="500" y2="562"/>
        <line x1="580" y1="195" x2="580" y2="535"/>
        <line x1="355" y1="285" x2="645" y2="285"/>
        <line x1="340" y1="365" x2="660" y2="365"/>
        <line x1="355" y1="445" x2="645" y2="445"/>
      </g>
      <!-- Outer racket hoop -->
      <ellipse cx="500" cy="365" rx="172" ry="210" stroke="url(#frameGrad)" stroke-width="42"/>
      <!-- Throat V-bridge -->
      <path d="M 432 558 L 480 658 L 520 658 L 568 558" stroke="url(#frameGrad)" stroke-width="34" stroke-linejoin="round" stroke-linecap="round"/>
      <!-- Pro grip handle -->
      <rect x="466" y="650" width="68" height="205" rx="34" fill="#1F2937" stroke="url(#frameGrad)" stroke-width="14"/>
      <!-- Accent grip band -->
      <rect x="466" y="790" width="68" height="36" rx="10" fill="#C8FF00"/>
    </g>

    <!-- Electric Sport Ball Orb (top right focal point) -->
    <circle cx="712" cy="312" r="126" fill="url(#orbGrad)" stroke="#0A0C10" stroke-width="26"/>
    <!-- Tennis / Sport seam curves -->
    <path d="M 642 226 C 686 276 686 348 642 398" stroke="#0A0C10" stroke-width="18" stroke-linecap="round" fill="none"/>
    <path d="M 782 226 C 738 276 738 348 782 398" stroke="#0A0C10" stroke-width="18" stroke-linecap="round" fill="none"/>
  </g>
</svg>`;
}

function buildBgSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1024" y2="1024" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#11151C"/>
      <stop offset="55%" stop-color="#0A0C10"/>
      <stop offset="100%" stop-color="#06080B"/>
    </linearGradient>
    <radialGradient id="glowLime" cx="72%" cy="28%" r="58%">
      <stop offset="0%" stop-color="#C8FF00" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#C8FF00" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowCyan" cx="20%" cy="82%" r="55%">
      <stop offset="0%" stop-color="#00D4FF" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="#00D4FF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowCoral" cx="85%" cy="85%" r="48%">
      <stop offset="0%" stop-color="#FF6B35" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="#FF6B35" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bgGrad)"/>
  <rect width="1024" height="1024" fill="url(#glowLime)"/>
  <rect width="1024" height="1024" fill="url(#glowCyan)"/>
  <rect width="1024" height="1024" fill="url(#glowCoral)"/>
</svg>`;
}

function buildSplashSvg(dark = true) {
  const bg1 = dark ? '#0D1117' : '#F4F6F9';
  const bg2 = dark ? '#06080B' : '#E7ECF2';
  const textCol = dark ? '#FFFFFF' : '#0B0E14';
  const subCol = dark ? '#94A3B8' : '#475569';
  const accent = dark ? '#C8FF00' : '#0B0E14';
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="2732" height="2732" viewBox="0 0 2732 2732" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="spBg" x1="0" y1="0" x2="2732" y2="2732" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="spGlow1" cx="50%" cy="42%" r="36%">
      <stop offset="0%" stop-color="#C8FF00" stop-opacity="${dark ? '0.20' : '0.18'}"/>
      <stop offset="100%" stop-color="#C8FF00" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="spGlow2" cx="25%" cy="62%" r="30%">
      <stop offset="0%" stop-color="#00D4FF" stop-opacity="${dark ? '0.12' : '0.10'}"/>
      <stop offset="100%" stop-color="#00D4FF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="spGlow3" cx="76%" cy="62%" r="30%">
      <stop offset="0%" stop-color="#FF6B35" stop-opacity="${dark ? '0.12' : '0.10'}"/>
      <stop offset="100%" stop-color="#FF6B35" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="triBar" x1="1160" y1="0" x2="1572" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#C8FF00"/>
      <stop offset="50%" stop-color="#00D4FF"/>
      <stop offset="100%" stop-color="#FF6B35"/>
    </linearGradient>
  </defs>
  <rect width="2732" height="2732" fill="url(#spBg)"/>
  <rect width="2732" height="2732" fill="url(#spGlow1)"/>
  <rect width="2732" height="2732" fill="url(#spGlow2)"/>
  <rect width="2732" height="2732" fill="url(#spGlow3)"/>

  <!-- Centered Emblem Badge -->
  <g transform="translate(1066, 980)">
    <rect width="600" height="600" rx="142" fill="#0B0E14" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="6"/>
    <g transform="scale(0.5859375)">
      <path d="M 215 735 A 365 365 0 0 1 730 220" stroke="url(#triBar)" stroke-width="26" stroke-linecap="round"/>
      <g transform="rotate(42 500 512)">
        <ellipse cx="500" cy="365" rx="172" ry="210" stroke="#FFFFFF" stroke-width="42" fill="#141923"/>
        <path d="M 432 558 L 480 658 L 520 658 L 568 558" stroke="#FFFFFF" stroke-width="34" stroke-linejoin="round" stroke-linecap="round"/>
        <rect x="466" y="650" width="68" height="205" rx="34" fill="#1F2937" stroke="#FFFFFF" stroke-width="14"/>
        <rect x="466" y="790" width="68" height="36" rx="10" fill="#C8FF00"/>
      </g>
      <circle cx="712" cy="312" r="126" fill="#C8FF00" stroke="#0B0E14" stroke-width="26"/>
      <path d="M 642 226 C 686 276 686 348 642 398" stroke="#0B0E14" stroke-width="18" stroke-linecap="round" fill="none"/>
      <path d="M 782 226 C 738 276 738 348 782 398" stroke="#0B0E14" stroke-width="18" stroke-linecap="round" fill="none"/>
    </g>
  </g>

  <!-- Wordmark -->
  <text x="1366" y="1715" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="112" font-weight="900" letter-spacing="18" fill="${textCol}">TORNEI</text>
  <rect x="1196" y="1756" width="340" height="10" rx="5" fill="url(#triBar)"/>
  <text x="1366" y="1828" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="38" font-weight="700" letter-spacing="8" fill="${subCol}">MULTI-SPORT ARENA</text>
</svg>`;
}

async function run() {
  const fullIconBuf = Buffer.from(buildIconSvg({ includeBg: true, scale: 0.90 }));
  const fgIconBuf = Buffer.from(buildIconSvg({ includeBg: false, scale: 0.66 }));
  const bgIconBuf = Buffer.from(buildBgSvg());
  const splashLightBuf = Buffer.from(buildSplashSvg(false));
  const splashDarkBuf = Buffer.from(buildSplashSvg(true));

  await sharp(fullIconBuf).resize(512, 512).png({ compressionLevel: 9 }).toFile(path.join(root, 'icon.png'));
  await sharp(fullIconBuf).resize(192, 192).png({ compressionLevel: 9 }).toFile(path.join(root, 'icon-192.png'));

  await sharp(fullIconBuf).resize(1024, 1024).png({ compressionLevel: 9 }).toFile(path.join(assetsDir, 'icon-only.png'));
  await sharp(fgIconBuf).resize(1024, 1024).png({ compressionLevel: 9 }).toFile(path.join(assetsDir, 'icon-foreground.png'));
  await sharp(bgIconBuf).resize(1024, 1024).png({ compressionLevel: 9 }).toFile(path.join(assetsDir, 'icon-background.png'));
  await sharp(splashDarkBuf).resize(2732, 2732).png({ compressionLevel: 9 }).toFile(path.join(assetsDir, 'splash.png'));
  await sharp(splashDarkBuf).resize(2732, 2732).png({ compressionLevel: 9 }).toFile(path.join(assetsDir, 'splash-dark.png'));
  // Also keep a light splash copy if ever needed
  await sharp(splashLightBuf).resize(2732, 2732).png({ compressionLevel: 9 }).toFile(path.join(assetsDir, 'splash-light.png'));

  console.log('Generated Sport-Adaptive Pro icons & splashes successfully.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

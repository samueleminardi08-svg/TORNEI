const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));

// 1. Static checks
assert(!html.includes('raw.githubusercontent.com'), 'Must not reference raw.githubusercontent.com');
assert(!html.includes('\uFFFD'), 'Must not contain broken UTF-8 replacement chars');
assert(!html.includes('user-scalable=no'), 'Must not disable zoom');
assert(html.includes('viewport-fit=cover'), 'Must include viewport-fit=cover for mobile notch/safe-area');
assert(html.includes('safe-area-inset-top'), 'Must use safe-area-inset CSS');
assert(html.includes('tbody tr:first-child td'), 'Must highlight leader row with tbody tr:first-child td');
assert(html.includes('logo-racket-frame'), 'Logo racket frame must adapt in high-contrast mode');
assert(sw.includes('tornei-v23'), 'SW cache must be tornei-v23');
assert(/\.legal-link-btn\s*\{[^}]*box-shadow:\s*none\s*!important/.test(html), 'legal-link-btn must reset box-shadow to prevent overlapping contours');
assert(html.includes('.legal-footer-links') && html.includes('_openMemberMenu(') && html.includes('member-actions-btn'), 'Legal footer pill styles and organized member actions menu missing');
assert(sw.includes('js/sport-advanced.js') && sw.includes('js/sport-rules.js') && sw.includes('js/bracket-engine.js'), 'SW must precache sport-advanced.js, sport-rules.js and bracket-engine.js');
assert(html.includes('js/sport-advanced.js') && html.includes('js/sport-rules.js') && html.includes('js/bracket-engine.js'), 'index.html must load sport-advanced.js, sport-rules.js and bracket-engine.js');
assert(html.includes('id="tab-charts"') && !html.includes('id="tab-standings"') && !html.includes('id="view-standings"'), 'Bottom nav must replace Classifica with Grafici');
assert(html.includes('id="btnViewStandings"') && html.includes('id="btnToggleAuthPassword"') && html.includes('Termina e Archivia Il Torneo'), 'Live Classifica switcher inside Matches, password eye toggle, and Termina e Archivia Il Torneo must exist');
assert(!html.includes('id="statsContainer"') && !html.includes('id="advGlobalStatsContainer"'), 'Streamlined Storico must remove global stats tables');
assert(!html.includes('0 4px 20px rgba(var(--accent-rgb), 0.34)'), 'Active .lg-thumb must not emit neon glow halo');
assert(!html.includes('0 6px 24px rgba(var(--accent-rgb), 0.46)'), 'Moving .lg-thumb must not emit neon glow halo');
assert(!html.includes('0 4px 14px rgba(var(--accent-rgb), 0.28)'), 'Active category/filter pills must not emit neon glow halo');
assert(sw.includes("url.pathname.startsWith('/js/')"), 'SW must use network-first for /js/ to prevent version skew');
assert(html.includes('--radius-pill: 999px') && html.includes('_animatePlayerTransfer') && html.includes('.lg-flying-player'), 'Must include rounded category pills and FLIP player transfer animations');
assert(html.includes('_lastSportThemeSig') && html.includes('data-roster-key') && html.includes('data-known-key'), 'Must cache sport theme & roster DOM to eliminate button flashing');
assert(html.includes('overflow-x: clip') && html.includes('renderTab(tabId)') && html.includes('_setHtmlIfChanged'), 'Must use single-tab pre-render, overflow-x: clip, and HTML diff guard for flicker-free mobile tab switches');
assert(html.includes('teamInviteToggleBtn') && html.includes('teamInviteDropdown') && html.includes('lg-select-menu') && html.includes('_initThemedSelects'), 'Must hide TEAM invite controls behind themed dropdown next to Edit and theme all app dropdown menus');
assert(html.includes('.lg-thumb') && html.includes('.lg-ripple') && html.includes('_bindLiquidGlassInteractions') && html.includes('_syncLiquidTrack'), 'Must include Liquid Glass CSS and sliding thumb/ripple engines');
assert(html.includes('body.high-contrast .lg-thumb'), 'Must preserve high-contrast Sole override for Liquid Glass thumb');
assert(sw.includes('/_vercel/'), 'SW must bypass /_vercel/ analytics requests');
assert(html.includes('/_vercel/insights/script.js'), 'Must include Vercel Web Analytics script loader');
assert(html.includes('viewSlideInForward') && html.includes('prefers-reduced-motion'), 'Must include directional smooth transitions and reduced-motion support');
const mainActivityJava = fs.readFileSync(path.join(root, 'android/app/src/main/java/it/samueleminardi/tornei/MainActivity.java'), 'utf8');
assert(mainActivityJava.includes('OnBackPressedCallback') && mainActivityJava.includes('__torneiHandleNativeBack'), 'MainActivity.java must bridge Android hardware Back button');
assert(sw.includes('js/i18n.js'), 'SW must precache js/i18n.js');
assert(html.includes('js/i18n.js'), 'Must load js/i18n.js');
assert(html.includes('js/sports-catalog.js'), 'Must load js/sports-catalog.js');
assert(html.includes('id="sportSearchInput"'), 'Must include sport search bar');
assert(html.includes('id="authConsentCheck"'), 'Must include registration legal/age consent checkbox');
assert(html.includes('id="btnGuestContinue"'), 'Must include Guest Mode button for Apple 5.1.1(v)');
assert(html.includes('id="langOpt-en"'), 'Must include Settings language selector (IT/EN)');
assert(!fs.existsSync(path.join(root, 'bg.jpg')), 'Unused bg.jpg must be removed');
assert(fs.existsSync(path.join(root, 'privacy.html')), 'Must provide public privacy.html');
assert(fs.existsSync(path.join(root, 'terms.html')), 'Must provide public terms.html');
assert(fs.existsSync(path.join(root, 'delete-account.html')), 'Must provide public delete-account.html');
assert(fs.existsSync(path.join(root, 'ios/App/App/PrivacyInfo.xcprivacy')), 'Must provide iOS PrivacyInfo.xcprivacy');
// Native Android & iOS 2026 Store Compliance checks
const capCfg = JSON.parse(fs.readFileSync(path.join(root, 'capacitor.config.json'), 'utf8'));
const androidVars = fs.readFileSync(path.join(root, 'android/variables.gradle'), 'utf8');
const androidManifest = fs.readFileSync(path.join(root, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
const iosPlist = fs.readFileSync(path.join(root, 'ios/App/App/Info.plist'), 'utf8');
const iosPbx = fs.readFileSync(path.join(root, 'ios/App/App.xcodeproj/project.pbxproj'), 'utf8');
const vercelCfg = fs.readFileSync(path.join(root, 'vercel.json'), 'utf8');
assert.strictEqual(capCfg.appId, 'it.samueleminardi.tornei', 'Capacitor appId must be it.samueleminardi.tornei');
assert(androidVars.includes('targetSdkVersion = 36'), 'Android targetSdkVersion must be 36 for Google Play 2026');
assert(androidManifest.includes('android:allowBackup="false"'), 'AndroidManifest must disable allowBackup');
assert(fs.existsSync(path.join(root, 'android/app/src/main/java/it/samueleminardi/tornei/MainActivity.java')), 'New MainActivity.java package must exist');
assert(iosPlist.includes('ITSAppUsesNonExemptEncryption'), 'iOS Info.plist must declare ITSAppUsesNonExemptEncryption');
assert(iosPlist.includes('NSCameraUsageDescription'), 'iOS Info.plist must declare NSCameraUsageDescription');
assert(iosPlist.includes('NSPhotoLibraryUsageDescription'), 'iOS Info.plist must declare NSPhotoLibraryUsageDescription');
assert(iosPbx.includes('PrivacyInfo.xcprivacy in Resources'), 'Xcode project.pbxproj must bundle PrivacyInfo.xcprivacy');
assert(iosPbx.includes('PRODUCT_BUNDLE_IDENTIFIER = it.samueleminardi.tornei;'), 'Xcode bundle ID must be it.samueleminardi.tornei');
assert(vercelCfg.includes('X-Content-Type-Options'), 'vercel.json must configure security headers');
assert(html.includes('id="view-team" class="container view"'), 'Team view must be visible by default');
assert(html.includes('id="view-setup" class="container view hidden"'), 'Setup view must be hidden by default');
assert(html.includes('class="nav-item active" onclick="app.switchTab(\'team\')" id="tab-team"'), 'Team tab must be active by default');
assert(!html.includes("url('bg.jpg')"), 'Must not rely on bg.jpg photo background');
assert(html.includes('data-sport="ping_pong"'), 'Must include sport-adaptive CSS themes');
assert(html.includes('data-theme="light"'), 'Must include clean light theme');
assert(html.includes('class="bottom-nav"'), 'Must include native bottom tab bar');
assert(html.includes('id="authOverlay"'), 'Must include personal account Auth Gate');
assert(html.includes('id="view-team"'), 'Must include TEAM management view');
assert(html.includes('vendor/supabase.js'), 'Must bundle local vendor/supabase.js');
assert(html.includes('js/cloud-sync.js'), 'Must load js/cloud-sync.js');
assert(sw.includes('SKIP_WAITING'), 'SW must handle SKIP_WAITING');
assert(manifest.icons.some(i => i.sizes === '192x192'), 'Manifest must include 192x192 icon');
assert(manifest.icons.some(i => i.purpose && i.purpose.includes('maskable')), 'Manifest must include maskable icon');

const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
assert(scriptMatch, 'Script block not found');
const scriptCode = scriptMatch[1];
assert(!/\balert\s*\(/.test(scriptCode), 'Must not call native alert() anywhere in script');

// Minimal DOM & Web API mock
function makeClassList() {
  const set = new Set();
  return {
    add: (...c) => c.forEach(x => set.add(x)),
    remove: (...c) => c.forEach(x => set.delete(x)),
    toggle: (c, force) => {
      if (force === undefined) {
        if (set.has(c)) { set.delete(c); return false; }
        set.add(c); return true;
      }
      if (force) set.add(c); else set.delete(c);
      return !!force;
    },
    contains: (c) => set.has(c)
  };
}

function makeEl(id) {
  return {
    id,
    innerHTML: '',
    innerText: '',
    textContent: '',
    value: '',
    checked: false,
    disabled: false,
    placeholder: '',
    style: {},
    attrs: {},
    children: [],
    classList: makeClassList(),
    setAttribute(k, v) { this.attrs[k] = String(v); },
    getAttribute(k) { return this.attrs[k] || null; },
    appendChild(child) { child.parentNode = this; this.children.push(child); return child; },
    removeChild(child) { this.children = this.children.filter(c => c !== child); },
    click() { this._clicked = true; },
    select() {},
    getContext() {
      return {
        fillStyle: '', strokeStyle: '', lineWidth: 1, font: '',
        fillRect() {}, strokeRect() {}, fillText() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}
      };
    },
    toBlob(cb) { cb({ size: 1024, type: 'image/png' }); },
    toDataURL() { return 'data:image/png;base64,AAAA'; },
    onclick: null
  };
}

const elements = {};
function getEl(id) {
  if (!elements[id]) elements[id] = makeEl(id);
  return elements[id];
}

const storage = {};
const toasts = [];
let lastCopied = null;
let lastDownloaded = null;
const spoken = [];

const sandbox = {
  console, Math, Date, JSON, Array, Object, Set, String, Number, Boolean, Error, Promise,
  encodeURIComponent, decodeURIComponent, parseInt,
  btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
  atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  setTimeout: () => {},
  clearTimeout: () => {},
  URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
  location: { protocol: 'http:', hostname: 'localhost', reload: () => {} },
  SpeechSynthesisUtterance: class { constructor(t) { this.text = t; } },
  window: null,
  navigator: {
    vibrate: () => true,
    clipboard: { writeText: (txt) => { lastCopied = txt; return Promise.resolve(); } },
    wakeLock: { request: () => Promise.resolve({ release: () => Promise.resolve() }) }
  },
  localStorage: {
    getItem: (k) => (k in storage ? storage[k] : null),
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; },
    key: (i) => Object.keys(storage)[i] || null,
    get length() { return Object.keys(storage).length; }
  },
  document: {
    visibilityState: 'visible',
    addEventListener: () => {},
    documentElement: {
      style: {
        vars: {},
        setProperty(k, v) { this.vars[k] = v; },
        removeProperty(k) { delete this.vars[k]; }
      }
    },
    body: {
      attrs: {},
      setAttribute(k, v) { this.attrs[k] = String(v); },
      getAttribute(k) { return this.attrs[k] || null; },
      removeAttribute(k) { delete this.attrs[k]; },
      classList: makeClassList(),
      appendChild: () => {},
      removeChild: () => {}
    },
    getElementById: (id) => getEl(id),
    querySelectorAll: () => [],
    createElement: (tag) => {
      const el = makeEl(tag);
      if (tag === 'a') el.click = () => { lastDownloaded = el.attrs; };
      return el;
    },
    execCommand: () => true
  },
  FileReader: class {
    readAsText(file) { if (this.onload) this.onload({ target: { result: file._content } }); }
  }
};
sandbox.window = {
  speechSynthesis: { cancel: () => {}, speak: (u) => spoken.push(u.text) },
  addEventListener: () => {},
  location: sandbox.location
};

vm.createContext(sandbox);
const i18nCode = fs.readFileSync(path.join(root, 'js', 'i18n.js'), 'utf8');
const catalogCode = fs.readFileSync(path.join(root, 'js', 'sports-catalog.js'), 'utf8');
const advCode = fs.readFileSync(path.join(root, 'js', 'sport-advanced.js'), 'utf8');
const rulesCode = fs.readFileSync(path.join(root, 'js', 'sport-rules.js'), 'utf8');
const bracketCode = fs.readFileSync(path.join(root, 'js', 'bracket-engine.js'), 'utf8');
vm.runInContext(i18nCode, sandbox);
vm.runInContext(catalogCode, sandbox);
vm.runInContext(advCode, sandbox);
vm.runInContext(rulesCode, sandbox);
vm.runInContext(bracketCode, sandbox);
vm.runInContext(scriptCode, sandbox);
const app = sandbox.app;

// Hook showToast to capture toast messages
const origToast = app.showToast.bind(app);
app.showToast = (msg, type) => { toasts.push({ msg, type }); origToast(msg, type); };

// 2. Test v2 -> v4 and v3 -> v4 migration
storage['minitennis_data'] = JSON.stringify({
  schemaVersion: 2,
  players: ['Mario', 'Luigi', 'Peach'],
  matches: [{ id: 1, round: 1, player1: 'Mario', player2: 'Luigi', score1: 10, score2: 6, played: true }],
  history: [{ id: 100, date: '01/01/2026', standings: [{ name: 'Mario', wins: 2, losses: 0, played: 2, pointsFor: 20, pointsAgainst: 10, diff: 10 }], matchesCount: 1 }],
  isTournamentActive: true
});
const mig2 = app.loadState();
assert.strictEqual(mig2.schemaVersion, 4);
assert.strictEqual(mig2.knownPlayers.length, 3);
assert.strictEqual(mig2.matches[0].mtState.target, 10);
console.log('PASS 1: v2 -> v4 migration');

app.state = app.defaultState();
app.saveState();

// 3. Test 3-Mode Theme (dark -> light -> sole), High Contrast, Voice TTS, Wake Lock
app.cycleTheme();
assert.strictEqual(app.theme, 'light', 'cycleTheme must move dark -> light');
assert.strictEqual(app.highContrast, false);
app.cycleTheme();
assert.strictEqual(app.theme, 'sole', 'cycleTheme must move light -> sole');
assert.strictEqual(app.highContrast, true);
app.toggleHighContrast();
assert.strictEqual(app.highContrast, false);
assert.strictEqual(app.theme, 'dark');
app.toggleVoice();
assert.strictEqual(app.voiceEnabled, true);
assert(spoken.some(s => s.includes('vocale')), 'Voice TTS should speak on activation');
app.toggleWakeLock();
assert.strictEqual(app.wakeLockEnabled, true);
console.log('PASS 2: 3-mode Theme (dark/light/sole), High contrast, Voice TTS, and Wake Lock toggles');

// 4. Test Custom Mini Tennis (target 7), Apostrophe safety, Round-Robin BYE tracking, Roster Lock, Walkover
app.setTournamentName('Coppa Amici');
app.selectSport('mini_tennis');
app.selectSportConfig('miniTennisTarget', 7);
app.addPlayerName("D'Angelo");
app.addPlayerName("D'Angelo"); // duplicate toast
assert(toasts[toasts.length - 1].msg.includes('già presente'));
app.addPlayerName('Marco');
app.addPlayerName('Giulia');
getEl('doubleRound').checked = false;
app.generateTournament();
getEl('dialogConfirm').onclick();
assert.strictEqual(app.state.isTournamentActive, true);
assert.strictEqual(app.state.matches.length, 3);
assert.strictEqual(Object.keys(app.state.roundByes).length, 3, 'Odd players must track explicit BYE per round');

// Roster lock
app.addPlayerName('Intruso');
app.removePlayer("D'Angelo");
assert.strictEqual(app.state.players.length, 3);

// Calendar list view shows BYE
app.setMatchesViewMode('list');
assert(getEl('matchesContainer').innerHTML.includes('Riposo (BYE)'), 'List view must show explicit BYE');
app.setMatchesViewMode('single');

// Mini Tennis target 7 scoring + Match Point alert + Fullscreen + Walkover
const mt1 = app.state.matches[0];
assert.strictEqual(sandbox.document.body.getAttribute('data-sport'), 'mini_tennis', 'Body data-sport must sync to active sport');
app.openFullscreen(mt1.id);
assert(!getEl('fullscreenOverlay').classList.contains('hidden'));
for (let i = 0; i < 6; i++) app.updateScore(mt1.id, 1, 1);
assert.strictEqual(mt1.played, false);
const mpAlert = app.getMatchSituationAlert(mt1);
assert(mpAlert && mpAlert.text.includes('Match Point'), 'Must detect Match Point alert at 6-0 (target 7)');
app.updateScore(mt1.id, 1, 1); // 7-0 -> wins!
assert.strictEqual(mt1.played, true);
assert(getEl('fullscreenOverlay').classList.contains('hidden'), 'Fullscreen closes automatically on match win');

// Walkover on mt2 + reopen
const mt2 = app.state.matches[1];
app.applyWalkover(mt2.id, 2); // player2 forfeits -> player1 wins 7-0 WO
assert.strictEqual(mt2.played, true);
assert.strictEqual(mt2.walkover, true);
assert.strictEqual(mt2.score1, 7);
app.reopenMatch(mt2.id);
getEl('dialogConfirm').onclick();
assert.strictEqual(mt2.played, false);
assert.strictEqual(mt2.walkover, false);
app.applyWalkover(mt2.id, 2);

// Finish mt3 -> Podium shown!
const mt3 = app.state.matches[2];
for (let i = 0; i < 7; i++) app.updateScore(mt3.id, 1, 1);
assert.strictEqual(app.isTournamentFinished(), true);
assert(getEl('podiumBannerMatches').innerHTML.includes('Torneo Concluso!'), 'Podium banner must appear when all matches finished');
app.shareStandingsCard(); // canvas PNG card generation
assert(lastDownloaded && lastDownloaded.download.endsWith('.png'), 'Canvas PNG download must trigger');
console.log('PASS 3: Mini Tennis target 7, BYE display, Fullscreen, Walkover, Podium, Canvas PNG');

// Archive Mini Tennis
app.resetData();
getEl('dialogConfirm').onclick();
assert.strictEqual(app.state.history.length, 1);
assert.strictEqual(app.state.history[0].name, 'Coppa Amici');

// 5. Test Doppio Americano (5 players -> 5 rounds, 1 BYE/round, individual standings!)
app.selectSport('ping_pong');
app.selectSportConfig('pingPongTarget', 11);
app.selectPlayMode('americano');
app.selectTournamentFormat('round_robin');
['A', 'B', 'C', 'D', 'E'].forEach(p => app.addPlayerName(p));
app.generateTournament();
getEl('dialogConfirm').onclick();
assert.strictEqual(app.state.matches.length, 5, '5-player Americano must generate 5 rounds');
assert.strictEqual(Object.keys(app.state.roundByes).length, 5, '5-player Americano must track 1 BYE per round');
const am1 = app.state.matches[0];
assert.strictEqual(am1.isAmericano, true);
assert.strictEqual(am1.team1.length, 2);
// Test coin toss & scoring
app.coinTossServer(am1.id);
assert(['p1', 'p2'].includes(am1.ppState.initialServer));
for (let i = 0; i < 11; i++) app.updateScore(am1.id, 1, 1);
assert.strictEqual(am1.played, true);
const amStandings = app.getStandings();
assert.strictEqual(amStandings.find(s => s.name === am1.team1[0]).wins, 1, 'Americano must credit individual player 1');
assert.strictEqual(amStandings.find(s => s.name === am1.team1[1]).wins, 1, 'Americano must credit individual player 2');
assert.strictEqual(amStandings.find(s => s.name === am1.team2[0]).losses, 1);
console.log('PASS 4: Doppio Americano 2v2 rotation, BYE, coin toss, and individual standings');

// Archive Americano
app.resetData();
getEl('dialogConfirm').onclick();
assert.strictEqual(app.state.history.length, 2);

// 6. Test Knockout Bracket (5 players -> automatic BYEs + winner propagation)
app.selectSport('mini_tennis');
app.selectSportConfig('miniTennisTarget', 7);
app.selectPlayMode('singles');
app.selectTournamentFormat('knockout');
['P1', 'P2', 'P3', 'P4', 'P5'].forEach(p => app.addPlayerName(p));
app.generateTournament();
getEl('dialogConfirm').onclick();
assert(app.state.matches.some(m => m.stage === 'F'), 'Bracket must include Final');
assert(app.state.matches.some(m => m.stage === 'SF'), 'Bracket must include Semifinals');
// Play all playable matches sequentially until Final completes
for (let step = 0; step < 10; step++) {
  const m = app.state.matches.find(x => !x.played && x.player1 !== 'TBD' && x.player2 !== 'TBD');
  if (!m) break;
  for (let pt = 0; pt < 7; pt++) app.updateScore(m.id, 1, 1);
}
assert.strictEqual(app.isTournamentFinished(), true, 'Knockout bracket must complete cleanly');
const koFinal = app.state.matches.find(m => m.stage === 'F');
assert.strictEqual(koFinal.played, true);
assert.strictEqual(app.getStandings()[0].name, koFinal.player1, 'Bracket winner must be #1 in standings');
console.log('PASS 5: Knockout Bracket with auto-BYEs & automatic winner propagation');

// Archive KO
app.resetData();
getEl('dialogConfirm').onclick();

// 7. Test Beach Tennis: 4-game short set + No-Ad + Best of 3 with 10-pt Super Tie-Break + Change Ends + Undo + Group+Playoff
app.selectSport('beach_tennis');
app.selectSportConfig('beachTennisSets', '3_stb');
app.selectSportConfig('beachTennisGames', 4);
app.toggleBTNoAd(true);
app.selectPlayMode('doubles');
app.selectTournamentFormat('group_playoff');
['Coppia 1', 'Coppia 2', 'Coppia 3'].forEach(p => app.addPlayerName(p));
app.generateTournament();
getEl('dialogConfirm').onclick();
const bt1 = app.state.matches[0];

function winBTGame(m, who) {
  for (let i = 0; i < 4; i++) app.updateScore(m.id, who, 1);
}
// Game 1 won by p1 -> 1-0 -> Change Ends = true!
winBTGame(bt1, 1);
assert.strictEqual(bt1.btState.games1, 1);
assert.strictEqual(app.isBeachChangeEnds(bt1), true, 'Odd games (1-0) must trigger Cambio Campo!');
assert.strictEqual(app.getBeachServer(bt1), 'p2', 'Server must alternate after Game 1');
// Win Set 1 (4-0) for p1
winBTGame(bt1, 1); winBTGame(bt1, 1); winBTGame(bt1, 1);
assert.strictEqual(bt1.score1, 1);
// Win Set 2 (0-4) for p2 -> 1-1 sets -> enters 10-pt Super Tie-Break!
winBTGame(bt1, 2); winBTGame(bt1, 2); winBTGame(bt1, 2); winBTGame(bt1, 2);
assert.strictEqual(bt1.score2, 1);
assert.strictEqual(bt1.btState.inSuperTiebreak, true, '1-1 sets with 3_stb must enter 10-pt Super Tie-Break');
// Score 9-0 then 10-0 -> wins match!
for (let k = 0; k < 10; k++) app.updateScore(bt1.id, 1, 1);
assert.strictEqual(bt1.played, true);
assert.strictEqual(bt1.score1, 2);
// Undo across Match + Super Tie-Break boundary!
app.updateScore(bt1.id, 1, -1);
assert.strictEqual(bt1.played, false);
assert.strictEqual(bt1.btState.inSuperTiebreak, true);
assert.strictEqual(bt1.btState.tbPoints1, 9);
app.updateScore(bt1.id, 1, 1); // finish 10-0 again
assert.strictEqual(bt1.played, true);

// Finish remaining 2 group matches via walkover & trigger Playoffs!
app.applyWalkover(app.state.matches[1].id, 2);
app.applyWalkover(app.state.matches[2].id, 2);
assert.strictEqual(app.isTournamentFinished(), false, 'Group+Playoff must not be finished before playoffs generated');
app.generatePlayoffs();
assert.strictEqual(app.state.playoffsGenerated, true);
const playoffFinal = app.state.matches.find(m => m.isKnockout && m.stage === 'F');
assert(playoffFinal, '3-team Group+Playoff must generate direct Final');
app.applyWalkover(playoffFinal.id, 2);
assert.strictEqual(app.isTournamentFinished(), true);

// Archive Beach Tennis & verify undoStack was stripped!
app.resetData();
getEl('dialogConfirm').onclick();
const archivedBT = app.state.history[app.state.history.length - 1];
assert(!archivedBT.matches[0].btState.undoStack, 'undoStack must be stripped when archiving to history');
console.log('PASS 6: Beach Tennis 4-game set, Super TB 10, Change Ends, Undo, Group+Playoff & lean archive');

// 8. Test ELO Ranking, Expandable History, Single Delete, Quick Backup Code & Merge Import
app.setChartSport('all');
assert(getEl('eloContainer').innerHTML.includes('Ranking ELO'), 'ELO ranking card must render');
const firstHistId = app.state.history[0].id;
app.toggleHistoryExpand(firstHistId);
assert(getEl('historyContainer').innerHTML.includes('Tabellini Partite'), 'Expanded history must show match details');

// Quick Backup Code round-trip + Merge Import deduplication
const code = app.encodeBackupCode();
assert(code.startsWith('TORNEI1:'), 'Quick backup code format');
const decoded = app.decodeBackupCode(code);
assert.strictEqual(decoded.history.length, app.state.history.length);

// Delete 1 tournament individually
const countBefore = app.state.history.length;
app.deleteHistoryItem(firstHistId);
getEl('dialogConfirm').onclick();
assert.strictEqual(app.state.history.length, countBefore - 1, 'Single delete must remove only 1 tournament');

// Merge import restores ONLY the deleted tournament (deduplicating the rest!)
app._promptImportMode(decoded);
app.applyImport('merge');
assert.strictEqual(app.state.history.length, countBefore, 'Merge import must restore missing tournament without duplicating existing ones');
console.log('PASS 7: ELO ranking, Expandable History, Single Delete, Quick Backup Code & Merge Import');

// 9. Test CloudSync Multi-TEAM, Auth Gate, Invites, Workspace Switching & Version Conflict Handling
const cloudSyncCode = fs.readFileSync(path.join(root, 'js', 'cloud-sync.js'), 'utf8');
vm.runInContext(cloudSyncCode, sandbox);

const validAvUrl = 'https://bnbyqyaiggqivyugfqpr.supabase.co/storage/v1/object/public/avatars/users/11111111-1111-1111-1111-111111111111/avatar.webp?v=1';
let blockedRows = [];
let soloTeamsRemovedPaths = [];
let rpcCalls = [];
let mockVersion = 1;
const mockTeams = [
  { id: 't-1', name: 'TEAM Circolo', description: 'Venerdi', avatar_url: null, default_sport: 'mini_tennis', invite_code: 'TEAM-7X4K9', created_by: 'u-1' },
  { id: 't-2', name: 'TEAM Spiaggia', description: 'Estate', avatar_url: null, default_sport: 'beach_tennis', invite_code: 'TEAM-9M2P3', created_by: 'u-1' }
];
const mockSb = {
  auth: {
    onAuthStateChange: () => {},
    getSession: () => Promise.resolve({ data: { session: { user: { id: 'u-1', email: 'marco@test.it' } } } }),
    signOut: () => Promise.resolve()
  },
  rpc: (fn, args) => {
    rpcCalls.push({ fn, args });
    if (fn === 'save_team_live_state') {
      if (args.p_expected_version === 1 && mockVersion === 2) {
        return Promise.resolve({
          data: { ok: false, conflict: true, version: 2, state_json: { isTournamentActive: true, sport: 'mini_tennis', players: ['Marco', 'Luca', 'Giulia'], matches: [] } }
        });
      }
      mockVersion++;
      return Promise.resolve({ data: { ok: true, conflict: false, version: mockVersion } });
    }
    if (fn === 'invite_user_to_team') return Promise.resolve({ data: { ok: true, display_name: 'Luca' } });
    return Promise.resolve({ data: mockTeams[0] });
  },
  from: (table) => {
    const chain = {
      select: () => chain,
      eq: () => chain,
      in: () => chain,
      order: () => chain,
      maybeSingle: () => {
        if (table === 'profiles') return Promise.resolve({ data: { id: 'u-1', display_name: 'Marco', avatar_url: validAvUrl } });
        if (table === 'team_live_state') return Promise.resolve({ data: { team_id: 't-1', state_json: {}, version: mockVersion } });
        return Promise.resolve({ data: null });
      },
      upsert: () => Promise.resolve({ error: null }),
      then: (cb) => {
        if (table === 'team_members') return Promise.resolve(cb({ data: [
          { team_id: 't-1', user_id: 'u-1', role: 'admin', profiles: { id: 'u-1', display_name: 'Marco', avatar_url: validAvUrl } },
          { team_id: 't-1', user_id: 'u-2', role: 'member', profiles: { id: 'u-2', display_name: 'Luca', avatar_url: validAvUrl } }
        ] }));
        if (table === 'teams') return Promise.resolve(cb({ data: mockTeams }));
        if (table === 'team_invites') return Promise.resolve(cb({ data: [] }));
        if (table === 'team_live_state') return Promise.resolve(cb({ data: [{ team_id: 't-1', state_json: {}, version: 1 }] }));
        if (table === 'team_tournaments') return Promise.resolve(cb({ data: [] }));
        if (table === 'user_blocks') return Promise.resolve(cb({ data: blockedRows }));
        return Promise.resolve(cb({ data: [] }));
      }
    };
    return chain;
  },
  channel: () => ({
    on: function() { return this; },
    subscribe: function(cb) { if (cb) cb('SUBSCRIBED'); return this; }
  }),
  removeChannel: () => {}
};

sandbox.window.TorneiCloud = { client: mockSb };
app.cloud = new sandbox.window.CloudSync(app);
app.cloud.session = { user: { id: 'u-1', email: 'marco@test.it' } };
app.cloud.user = { id: 'u-1', email: 'marco@test.it' };
app.cloud.profile = { id: 'u-1', display_name: 'Marco', avatar_url: validAvUrl };
app.cloud.teams = mockTeams.map(t => Object.assign({}, t, { role: 'admin', members: [
  { user_id: 'u-1', display_name: 'Marco', role: 'admin', avatar_url: validAvUrl },
  { user_id: 'u-2', display_name: 'Luca', role: 'member', avatar_url: validAvUrl }
] }));
app.cloud.activeWorkspace = 't-1';
app.cloud.liveVersion = 1;
app.onAuthChanged(true);
assert(getEl('authOverlay').classList.contains('hidden'), 'Auth overlay hides when signed in');
assert(getEl('teamContainer').innerHTML.includes('TEAM Circolo'), 'Active TEAM view renders active TEAM');
assert(getEl('teamContainer').innerHTML.includes('TEAM-7X4K9'), 'Active TEAM view displays invite code');
assert(app.teamInviteMenuOpen === false && getEl('teamContainer').innerHTML.includes('id="teamInviteDropdown" class="lg-dd-panel" aria-hidden="true"'), 'TEAM invite code and direct invite form must be hidden initially in dropdown');
assert(getEl('teamContainer').innerHTML.includes('id="teamInviteToggleBtn"'), 'TEAM invite dropdown toggle must render alongside Edit button');
assert(getEl('teamContainer').innerHTML.includes('member-actions-btn') && getEl('teamContainer').innerHTML.includes('app._openMemberMenu(this)'), 'Active TEAM member row uses organized Actions menu button');
assert(!getEl('teamContainer').innerHTML.includes("app.handleRemoveMember('"), 'Member row no longer renders cramped inline remove button');
app.toggleTeamInviteMenu(true);
assert.strictEqual(app.teamInviteMenuOpen, true, 'toggleTeamInviteMenu(true) opens TEAM invite dropdown');
app.toggleTeamInviteMenu(false);
assert.strictEqual(app.teamInviteMenuOpen, false, 'toggleTeamInviteMenu(false) closes TEAM invite dropdown');
assert(!getEl('teamContainer').innerHTML.includes('TEAM Spiaggia'), 'Active TEAM view hides other TEAMs');
assert(!getEl('teamContainer').innerHTML.includes('Spazio Personale'), 'Active TEAM view hides Spazio Personale selector');
assert(app.cloud.getMemberAvatarMap()['marco'] === validAvUrl, 'Member avatar map resolves photo URL');

// Personal / Lobby state shows profile + TEAM selector list
app.cloud.activeWorkspace = 'personal';
app.renderTeam();
assert(getEl('teamContainer').innerHTML.includes('TEAM Circolo'), 'Lobby shows first TEAM');
assert(getEl('teamContainer').innerHTML.includes('TEAM Spiaggia'), 'Lobby shows second TEAM (multi-TEAM)');
assert(!getEl('teamContainer').innerHTML.includes('TEAM-7X4K9'), 'Lobby hides active TEAM invite code');
app.cloud.activeWorkspace = 't-1';
app.renderTeam();

let reportedRows = [];
let deletedAccountCalled = false;
mockSb.storage = {
  from: () => ({
    list: (folder) => Promise.resolve({ data: [{ name: 'avatar.webp' }] }),
    remove: (paths) => { soloTeamsRemovedPaths.push(...paths); return Promise.resolve({ data: [], error: null }); }
  })
};
const origRpc = mockSb.rpc;
mockSb.rpc = (fn, args) => {
  if (fn === 'get_my_solo_team_ids') {
    return Promise.resolve({ data: ['solo-team-1'], error: null });
  }
  if (fn === 'delete_my_account') {
    deletedAccountCalled = true;
    return Promise.resolve({ data: { ok: true }, error: null });
  }
  return origRpc(fn, args);
};
const origFrom = mockSb.from;
mockSb.from = (table) => {
  const ch = origFrom(table);
  ch.insert = (row) => {
    if (table === 'content_reports') reportedRows.push(row);
    return Promise.resolve({ data: [row], error: null });
  };
  ch.upsert = (row) => {
    if (table === 'user_blocks') {
      blockedRows = blockedRows.filter(b => b.blocked_id !== row.blocked_id);
      blockedRows.push(row);
    }
    return Promise.resolve({ data: [row], error: null });
  };
  ch.delete = () => {
    const delChain = {
      eq: (col, val) => {
        if (table === 'user_blocks' && col === 'blocked_id') {
          blockedRows = blockedRows.filter(b => b.blocked_id !== val);
        }
        return delChain;
      },
      then: (cb) => Promise.resolve(cb({ error: null }))
    };
    return delChain;
  };
  return ch;
};

// Simulate conflict resolution (local v1 vs server v2) + PASS 9, 10, 11
mockVersion = 2;
app.cloud.flushSync(false).then(() => {
  assert.strictEqual(app.cloud.liveVersion, 2, 'CloudSync must adopt server version on conflict');
  assert.strictEqual(app.state.players.length, 3, 'CloudSync must reconcile server state on conflict');
  console.log('PASS 8: CloudSync Auth Gate, Multi-TEAM rendering, Avatars & Optimistic Conflict Resolution');

  // ===== PASS 9: 37-Sport Catalog, Original SVGs, Search/Aliases, Categories & Adaptive Theme =====
  const cat = sandbox.window.SPORTS_CATALOG;
  const icons = sandbox.window.SPORT_SVG_ICONS;
  assert(cat.length >= 36, 'Catalog must contain at least 36 sports + custom');
  cat.forEach((s) => {
    assert(icons[s.icon], `Missing SVG icon for sport ${s.id} (${s.icon})`);
    assert(s.labelEn, `Missing English label for sport ${s.id}`);
    const checkAll = `${s.label} ${s.labelEn} ${(s.keywords || []).join(' ')}`;
    assert(!/\b(FIFA|NBA|UEFA|Mario Kart|Tekken|Uno|Subbuteo|Teqball|Ping[- ]?Pong|eFootball|PES|F1|Poker)\b/i.test(checkAll), `Trademark/gambling term found in ${s.id}: ${checkAll}`);
  });
  const sCalcetto = sandbox.window.TorneiSports.search('calcetto', 'all', []);
  assert(sCalcetto.some(s => s.id === 'calcio_5'), 'Search "calcetto" must find calcio_5');
  const sBiliardino = sandbox.window.TorneiSports.search('biliardino', 'all', []);
  assert(sBiliardino.some(s => s.id === 'calciobalilla'), 'Search "biliardino" must find calciobalilla');
  const sBriscola = sandbox.window.TorneiSports.search('briscola', 'all', []);
  assert(sBriscola.some(s => s.id === 'carte'), 'Search "briscola" must find carte');
  const sVolley = sandbox.window.TorneiSports.search('volley', 'all', []);
  assert(sVolley.some(s => s.id === 'pallavolo') && sVolley.some(s => s.id === 'beach_volley'), 'Search "volley" must find Pallavolo & Beach Volley');

  app.state = app.defaultState();
  app.setSportCategory('racchetta');
  assert(getEl('sportCatalogGrid').innerHTML.includes('Padel'), 'Racchetta category renders Padel');
  app.setSportSearch('padel');
  assert(getEl('sportCatalogGrid').innerHTML.includes('card-padel'), 'Live search renders Padel card');
  app.selectSport('padel');
  assert.strictEqual(sandbox.document.documentElement.style.vars['--accent'], '#2B9ED8', 'Dynamic adaptive theme sets Padel accent');
  assert(app.getRecentSportsList().includes('padel'), 'Recent sports records Padel');
  console.log('PASS 9: 37-Sport Catalog, Original SVGs, Live Search/Aliases, Categories & Adaptive Theme');

  // ===== PASS 10: All 4 Scoring Engines (rally_sets, points_race, score_free + Draws/3-1-0/ELO 0.5, tennis_sets Padel, Custom) =====
  // 10a. Rally Sets (Pallavolo Bo3: 25 pt + decisive 15 pt + Undo)
  app.state = app.defaultState();
  app.selectSport('pallavolo');
  ['Rossi', 'Verdi', 'Blu'].forEach(n => app.addPlayerName(n));
  app.generateTournament();
  getEl('dialogConfirm').onclick();
  const vmMatch = app.state.matches[0];
  assert.strictEqual(vmMatch.engine, 'rally_sets');
  // Set 1: Rossi wins 25-23
  for (let i = 0; i < 23; i++) { app.updateScore(vmMatch.id, 1, 1); app.updateScore(vmMatch.id, 2, 1); }
  app.updateScore(vmMatch.id, 1, 1);
  assert(app.getMatchSituationAlert(vmMatch).text.includes('Set Point'), 'Rally sets detects Set Point');
  app.updateScore(vmMatch.id, 1, 1);
  assert.strictEqual(vmMatch.score1, 1, 'Rossi wins set 1 (25-23)');
  assert.strictEqual(vmMatch.rsState.sets[0].p1, 25);
  // Undo crossing set boundary!
  app.updateScore(vmMatch.id, 1, -1);
  assert.strictEqual(vmMatch.score1, 0, 'Undo reverts set win');
  assert.strictEqual(vmMatch.rsState.p1, 24);
  app.updateScore(vmMatch.id, 1, 1); // re-win set 1
  // Set 2: Verdi wins 25-10
  for (let i = 0; i < 10; i++) app.updateScore(vmMatch.id, 1, 1);
  for (let i = 0; i < 25; i++) app.updateScore(vmMatch.id, 2, 1);
  assert.strictEqual(vmMatch.score1, 1);
  assert.strictEqual(vmMatch.score2, 1);
  // Decisive Set 3: target 15!
  assert.strictEqual(app._getRallySetTarget(vmMatch.rsState, 1, 1), 15, 'Decisive set uses 15 pts');
  for (let i = 0; i < 15; i++) app.updateScore(vmMatch.id, 1, 1);
  assert.strictEqual(vmMatch.played, true, 'Pallavolo match finishes on decisive 3rd set');
  assert.strictEqual(vmMatch.score1, 2);

  // 10b. Points Race without winBy2 (Calciobalilla target 5)
  app.state = app.defaultState();
  app.selectSport('calciobalilla');
  app.selectSportConfig('target', 5);
  ['A', 'B', 'C'].forEach(n => app.addPlayerName(n));
  app.generateTournament();
  getEl('dialogConfirm').onclick();
  const cbM = app.state.matches[0];
  for (let i = 0; i < 4; i++) { app.updateScore(cbM.id, 1, 1); app.updateScore(cbM.id, 2, 1); }
  app.updateScore(cbM.id, 1, 1); // 5-4 wins immediately because winBy2=false
  assert.strictEqual(cbM.played, true, 'Calciobalilla 5-4 finishes immediately when winBy2=false');

  // 10c. Score Free with Draws, 3-1-0 Standings & ELO 0.5 + Knockout draw block
  app.state = app.defaultState();
  app.selectSport('calcio_5');
  ['Inter', 'Milan', 'Juve'].forEach(n => app.addPlayerName(n));
  app.generateTournament();
  getEl('dialogConfirm').onclick();
  const c1 = app.state.matches[0]; // Inter vs Juve (round robin)
  app.updateScore(c1.id, 1, 2);
  app.updateScore(c1.id, 2, 2);
  app.saveMatch(c1.id);
  assert.strictEqual(c1.played, true, 'Calcio a 5 allows 2-2 draw in group stage');
  const stC = app.getStandings();
  assert.strictEqual(stC.find(x => x.name === c1.player1).draws, 1, 'Draw counted in standings');
  assert.strictEqual(stC.find(x => x.name === c1.player1).leaguePoints, 1, 'Draw awards 1 league point');
  const eloC = app.computeEloAndInsights([c1]);
  assert.strictEqual(eloC.ranking.length, 2, 'ELO processes drawn matches (s=0.5)');
  // Knockout must reject draw
  app.state = app.defaultState();
  app.selectSport('calcio_5');
  app.selectTournamentFormat('knockout');
  ['S1', 'S2', 'S3', 'S4'].forEach(n => app.addPlayerName(n));
  app.generateTournament();
  getEl('dialogConfirm').onclick();
  const koM = app.state.matches[0];
  app.updateScore(koM.id, 1, 1);
  app.updateScore(koM.id, 2, 1);
  app.saveMatch(koM.id);
  assert.strictEqual(koM.played, false, 'Knockout match must reject draw');

  // 10d. Custom Sport
  app.state = app.defaultState();
  app.selectSport('custom');
  app.setCustomSportName('Curling Club');
  app.selectCustomEngine('points_race');
  assert.strictEqual(app.getSportDisplayName('custom', app.state.sportConfig), 'Curling Club');
  assert(app.sportLabelHtml('custom', '1rem', app.state.sportConfig).includes('Curling Club'));
  console.log('PASS 10: All 4 Scoring Engines (Rally Sets, Points Race, Score Free + Draws/ELO 0.5, Custom Sport)');

  // ===== PASS 11: Store Compliance (Consent, Legal Modal, UGC Report, Blocking & Account Deletion) =====
  app.switchAuthMode('signup');
  assert(!getEl('authConsentWrap').classList.contains('hidden'), 'Consent checkbox visible in signup mode');
  getEl('authConsentCheck').checked = false;
  let toastBefore = toasts.length;
  app.submitAuthForm({ preventDefault: () => {} });
  assert(toasts.length > toastBefore && toasts[toasts.length - 1].msg.includes('Privacy'), 'Signup blocked without legal/age consent');
  app.openLegalModal('privacy');
  assert(getEl('modalFormContent').innerHTML.includes('Samuele Minardi') && getEl('modalFormContent').innerHTML.includes('tornei.sm.privacy@gmail.com'), 'Privacy modal displays controller & email');
  app.openLegalModal('terms');
  assert(getEl('modalFormContent').innerHTML.includes('Tolleranza zero') && getEl('modalFormContent').innerHTML.includes('MIT'), 'Terms modal displays UGC zero-tolerance & MIT attribution');

  // XSS & Avatar domain hardening checks
  const evilAv = sandbox.getPlayerAvatarHtml('Evil', '', 'https://evil.tld/ip-logger.png');
  assert(!evilAv.includes('evil.tld'), 'getPlayerAvatarHtml must block non-Supabase external avatar URLs');
  const safeAv = sandbox.getPlayerAvatarHtml('Good', '', validAvUrl);
  assert(safeAv.includes(validAvUrl), 'getPlayerAvatarHtml must allow Supabase avatars bucket URLs');
  app.openReportTeamModal('t-1', "L'Aquila');alert(1);//", 'u-2');
  const reportHtml = getEl('modalFormContent').innerHTML;
  assert(reportHtml.includes('data-team-name="L&#39;Aquila&#39;);alert(1);//"') && reportHtml.includes('this.dataset.teamName'), 'Report modal must use data-* attributes (zero XSS)');

  // Client profanity filter check
  assert(sandbox.window.TorneiI18n.containsObjectionableText('test vaffanculo team') === true, 'Profanity filter catches abusive Italian terms');
  assert(sandbox.window.TorneiI18n.containsObjectionableText('TEAM Circolo Padel') === false, 'Profanity filter allows clean team names');

  // Language switcher check (IT -> EN -> IT)
  app.setLanguage('en');
  assert.strictEqual(sandbox.window.TorneiI18n.getLang(), 'en', 'Language switches to English');
  assert.strictEqual(app.getSportDisplayName('ping_pong'), 'Table Tennis', 'Table Tennis localized in English');
  assert.strictEqual(getEl('navLblCharts').textContent, 'Charts', 'Bottom nav Grafici translated to English');
  assert.strictEqual(getEl('btnViewStandings').textContent, 'Standings', 'Standings switcher in Matches translated to English');
  app.setLanguage('it');
  assert.strictEqual(sandbox.window.TorneiI18n.getLang(), 'it', 'Language switches back to Italian');
  assert.strictEqual(app.getSportDisplayName('ping_pong'), 'Tennistavolo', 'Tennistavolo localized in Italian');

  // Seed localStorage keys to prove deleteAccount() clears them cleanly without CACHE_PREFIX ReferenceError
  storage['tornei_ws_u-1_t-1'] = '{"test":1}';
  storage['tornei_supabase_auth'] = '{"access_token":"secret"}';
  storage['tornei_active_workspace'] = 't-1';

  return app.cloud.blockUser('u-2', 'Abuse').then(() => {
    assert(app.cloud.isUserBlocked('u-2'), 'blockUser adds u-2 to blockedUserIds');
    app.cloud.activeWorkspace = 't-1';
    app.renderTeam();
    assert(getEl('teamContainer').innerHTML.includes('Utente bloccato'), 'Blocked user is immediately masked in TEAM roster');
    return app.cloud.unblockUser('u-2');
  }).then(() => {
    assert(!app.cloud.isUserBlocked('u-2'), 'unblockUser removes u-2 from blockedUserIds');
    return app.cloud.reportContent('t-1', 'TEAM Circolo', 'offensive_name', 'Test segnalazione', 'u-2');
  }).then(() => {
    assert.strictEqual(reportedRows.length, 1, 'UGC report inserted into content_reports');
    assert.strictEqual(reportedRows[0].reported_user_id, 'u-2', 'UGC report records reported_user_id');
    return app.cloud.deleteAccount();
  }).then(() => {
    assert.strictEqual(deletedAccountCalled, true, 'deleteAccount invokes delete_my_account RPC');
    assert.strictEqual(app.cloud.user, null, 'deleteAccount clears local authenticated user');
    assert(!('tornei_ws_u-1_t-1' in storage), 'deleteAccount clears workspace cache from localStorage');
    assert(!('tornei_supabase_auth' in storage), 'deleteAccount clears auth token from localStorage');
    assert(soloTeamsRemovedPaths.includes('users/u-1/avatar.webp') && soloTeamsRemovedPaths.includes('teams/solo-team-1/avatar.webp'), 'deleteAccount cleans up BOTH user and solo-TEAM avatars in Storage');

    // Guest Mode (Apple 5.1.1(v))
    app.continueAsGuest();
    assert.strictEqual(app.cloud.isGuestMode(), true, 'Guest mode enabled cleanly');
    assert(getEl('authOverlay').classList.contains('hidden'), 'Auth overlay hides in Guest Mode');
    app.renderTeam();
    assert(getEl('teamContainer').innerHTML.includes('Modalità Solo Locale'), 'Team tab shows clean Guest Mode sign-in CTA');

    console.log('PASS 11: Store Compliance (GDPR Consent/Deletion, UGC Blocking/Reporting, XSS, Profanity, Guest Mode & IT/EN i18n)');

    // 12. Smooth Transitions & Mobile Back-Button Navigation
    app.continueAsGuest();
    assert.strictEqual(app.activeTab, 'setup', 'Guest home tab must be setup');
    assert.strictEqual(app.handleBackButton(false), false, 'At guest root with no overlays, back returns false to allow exit');

    // Tab history navigation + directional animation classes (Setup -> Matches -> History -> Charts)
    app.switchTab('matches');
    assert(getEl('view-matches').classList.contains('view-enter-forward'), 'Forward tab switch applies view-enter-forward');
    app.switchTab('standings');
    assert.strictEqual(app.activeTab, 'matches', 'Legacy standings tab redirects cleanly to Matches');
    assert.strictEqual(app.matchesViewMode, 'standings', 'Legacy standings tab opens inline Standings panel');
    app.setMatchesViewMode('single');
    app.switchTab('history');
    assert(getEl('view-history').classList.contains('view-enter-forward'), 'History switch applies view-enter-forward');
    app.switchTab('charts');
    assert(getEl('view-charts').classList.contains('view-enter-forward'), 'Charts switch applies view-enter-forward');
    assert.strictEqual(app.handleBackButton(false), true, 'Back pops charts -> history');
    assert.strictEqual(app.activeTab, 'history');
    assert(getEl('view-history').classList.contains('view-enter-back'), 'Back navigation applies view-enter-back');
    assert.strictEqual(app.handleBackButton(false), true, 'Back pops history -> matches');
    assert.strictEqual(app.activeTab, 'matches');
    assert.strictEqual(app.handleBackButton(false), true, 'Back pops matches -> setup');
    assert.strictEqual(app.activeTab, 'setup');
    assert.strictEqual(app.handleBackButton(false), false, 'At root setup, back returns false');

    // Overlay closing priority (z-index order: dialog > modalForm > fullscreen > toolsSheet > workspaceSheet)
    app.openToolsSheet();
    app.openModalForm('<p>test modal</p>');
    app.showInfoDialog('Info', 'Test dialog');
    assert.strictEqual(app.handleBackButton(false), true, 'Back closes dialog first');
    assert(getEl('dialogOverlay').classList.contains('hidden'));
    assert(!getEl('modalFormOverlay').classList.contains('hidden'));
    assert.strictEqual(app.handleBackButton(false), true, 'Back closes modalForm second');
    assert(getEl('modalFormOverlay').classList.contains('hidden'));
    assert(!getEl('toolsSheetOverlay').classList.contains('hidden'));
    assert.strictEqual(app.handleBackButton(false), true, 'Back closes toolsSheet third');
    assert(getEl('toolsSheetOverlay').classList.contains('hidden'));

    // Auth gate opened from Guest Mode returns to Guest Mode on Back
    app.openAuthFromGuest();
    assert(!getEl('authOverlay').classList.contains('hidden'), 'Auth overlay shown from Guest');
    assert.strictEqual(app.handleBackButton(false), true, 'Back from auth opened from Guest returns to Guest Mode');
    assert(getEl('authOverlay').classList.contains('hidden'), 'Auth overlay hidden after Back');
    assert.strictEqual(app.cloud.isGuestMode(), true, 'Guest mode restored after Back');

    // Fullscreen close on Back
    app.openFullscreen(999);
    getEl('fullscreenOverlay').classList.remove('hidden');
    assert.strictEqual(app.handleBackButton(false), true, 'Back closes fullscreen scoreboard');
    assert(getEl('fullscreenOverlay').classList.contains('hidden'), 'Fullscreen overlay hidden after Back');

    console.log('PASS 12: Smooth Transitions & Mobile Back-Button Navigation (History, Overlays, Guest Auth & Android Bridge)');

    // 13. Liquid Glass Surfaces, Sliding Thumb & In-Place Rule DOM Preservation
    app.state = app.defaultState();
    app.selectSport('mini_tennis');
    const rulesCard = getEl('sportRulesCard');
    assert(rulesCard.innerHTML.includes('data-cfg-key="miniTennisTarget"'), 'Mini Tennis rule pills carry data-cfg-key attributes');
    assert(rulesCard.getAttribute('data-rules-key').startsWith('mini_tennis:points_race:'), 'sportRulesCard stamps structural data-rules-key');

    // Attach mock pill nodes to prove in-place class toggling without destroying innerHTML
    const mockP7 = makeEl('pill-mt7'); mockP7.setAttribute('data-cfg-key', 'miniTennisTarget'); mockP7.setAttribute('data-cfg-val', '7');
    const mockP10 = makeEl('pill-mt10'); mockP10.setAttribute('data-cfg-key', 'miniTennisTarget'); mockP10.setAttribute('data-cfg-val', '10'); mockP10.classList.add('selected');
    const mockP15 = makeEl('pill-mt15'); mockP15.setAttribute('data-cfg-key', 'miniTennisTarget'); mockP15.setAttribute('data-cfg-val', '15');
    const originalHtmlRef = rulesCard.innerHTML;
    let rebuildCount = 0;
    rulesCard.querySelectorAll = (sel) => {
      if (sel === '.sub-pill[data-cfg-key]') return [mockP7, mockP10, mockP15];
      return [];
    };
    app.selectSportConfig('miniTennisTarget', 15);
    assert.strictEqual(rulesCard.innerHTML, originalHtmlRef, 'Changing Mini Tennis target 10 -> 15 preserves sportRulesCard DOM without innerHTML wipe');
    assert(!mockP10.classList.contains('selected') && mockP15.classList.contains('selected'), 'In-place class toggle moves .selected from 10 pt to 15 pt');
    app.selectSportConfig('miniTennisTarget', 7);
    assert.strictEqual(rulesCard.innerHTML, originalHtmlRef, 'Changing Mini Tennis target 15 -> 7 preserves sportRulesCard DOM');
    assert(mockP7.classList.contains('selected') && !mockP15.classList.contains('selected'), 'In-place class toggle moves .selected from 15 pt to 7 pt');

    // Switching to another sport DOES update rulesKey & rebuild HTML cleanly
    app.selectSport('beach_tennis');
    assert(rulesCard.getAttribute('data-rules-key').startsWith('beach_tennis:tennis_sets:'), 'Switching sport updates data-rules-key');
    assert(rulesCard.innerHTML !== originalHtmlRef, 'Switching sport rebuilds sportRulesCard cleanly');

    console.log('PASS 13: Liquid Glass Surfaces, Sliding Thumb & In-Place Rule DOM Preservation');

    // ===== PASS 14: V8 Clean Cloud Memory Wipe (Admin/Member/Personal) & Password Recovery Flow =====
    let deletedTeamTournamentsId = null;
    let personalUpsertPayload = null;
    let otpCalls = [];
    let resetCalls = [];

    const mockSbV8 = {
      auth: {
        onAuthStateChange: () => {},
        getSession: () => Promise.resolve({ data: { session: { user: { id: 'u-1', email: 'marco@test.it' } } } }),
        resetPasswordForEmail: (email, opts) => {
          resetCalls.push({ email, opts });
          return Promise.resolve({ data: {}, error: null });
        },
        verifyOtp: (args) => {
          otpCalls.push(args);
          return Promise.resolve({ data: { session: { user: { id: 'u-1', email: args.email || 'marco@test.it' } }, user: { id: 'u-1' } }, error: null });
        },
        updateUser: () => Promise.resolve({ data: { user: { id: 'u-1' } }, error: null }),
        signOut: () => Promise.resolve()
      },
      rpc: (fn, args) => {
        rpcCalls.push({ fn, args });
        if (fn === 'save_team_live_state') return Promise.resolve({ data: { ok: true, version: 9 }, error: null });
        return Promise.resolve({ data: {}, error: null });
      },
      from: (table) => ({
        delete: () => ({
          eq: (col, val) => {
            if (table === 'team_tournaments' && col === 'team_id') deletedTeamTournamentsId = val;
            return Promise.resolve({ error: null });
          }
        }),
        upsert: (payload) => {
          if (table === 'personal_state') personalUpsertPayload = payload;
          return Promise.resolve({ error: null });
        }
      }),
      removeChannel: () => {}
    };

    sandbox.window.TorneiCloud = { client: mockSbV8, initialAuthParams: { isRecovery: true } };
    app.cloud = new sandbox.window.CloudSync(app);
    app.cloud.session = { user: { id: 'u-1', email: 'marco@test.it' } };
    app.cloud.user = { id: 'u-1', email: 'marco@test.it' };
    app.cloud.teams = [
      { id: 't-admin', name: 'TEAM Admin', role: 'admin', members: [] },
      { id: 't-member', name: 'TEAM Member', role: 'member', members: [] }
    ];

    // Recovery modal triggers cleanly on pending recovery & survives onAuthChanged
    assert.strictEqual(app.cloud._triggerRecoveryModalIfPending(), true, 'Pending recovery opens new password modal');
    assert.strictEqual(app._recoveryModalOpen, true, '_recoveryModalOpen flag set while recovery modal open');
    app.onAuthChanged(false);
    assert(!getEl('modalFormOverlay').classList.contains('hidden'), 'onAuthChanged must not dismiss active recovery modal');
    app.closeModalForm();

    // Forgot password shows inline notice in #authNoticeBox (works with toasts disabled!)
    getEl('authEmail').value = 'marco@test.it';
    return app.handleForgotPassword().then(() => {
      assert.strictEqual(resetCalls.length, 1, 'resetPasswordForEmail called');
      assert(resetCalls[0].opts.redirectTo.includes('https://tornei-sm.vercel.app/?recovery=1'), 'redirectTo targets canonical Vercel recovery URL');
      assert(!getEl('authNoticeBox').classList.contains('hidden') && getEl('authNoticeBox').innerHTML.includes('marco@test.it'), 'Forgot password displays inline confirmation in #authNoticeBox');
      return app.cloud.verifyRecoveryCode('marco@test.it', '12345678');
    }).then(() => {
      assert.strictEqual(otpCalls.length, 1, 'verifyRecoveryCode invokes Supabase verifyOtp(type: recovery)');
      assert.strictEqual(otpCalls[0].type, 'recovery');
      app.closeModalForm();

      // Non-admin member cannot wipe shared TEAM history
      app.cloud.activeWorkspace = 't-member';
      return app.cloud.clearWorkspaceMemory(false).then(
        () => { throw new Error('Non-admin must not clear TEAM cloud history'); },
        (err) => { assert(err && /Admin/i.test(err.message), 'Non-admin TEAM wipe rejected with Admin message'); }
      );
    }).then(() => {
      // Admin TEAM wipe deletes team_tournaments + flushes team_live_state immediately
      app.cloud.activeWorkspace = 't-admin';
      return app.cloud.clearWorkspaceMemory(false);
    }).then(() => {
      assert.strictEqual(deletedTeamTournamentsId, 't-admin', 'Admin clearWorkspaceMemory deletes team_tournaments for active team');
      assert.strictEqual(app.cloud.liveVersion, 9, 'Admin clearWorkspaceMemory flushes team_live_state immediately');

      // Personal workspace wipe upserts empty personal_state immediately + removes legacy key
      storage['minitennis_data'] = '{"legacy":1}';
      app.cloud.activeWorkspace = 'personal';
      return app.cloud.clearWorkspaceMemory(true);
    }).then(() => {
      assert(personalUpsertPayload && Array.isArray(personalUpsertPayload.history_json) && personalUpsertPayload.history_json.length === 0, 'Personal clearWorkspaceMemory immediately upserts empty history_json');
      assert(!('minitennis_data' in storage), 'Personal clearWorkspaceMemory removes legacy minitennis_data');
      console.log('PASS 14: Clean Cloud Memory Wipe (Admin/Member/Personal) & Password Recovery Flow (Inline + OTP)');

      // ===== PASS 15: Advanced Internal Match Stats (all 37 sports), Darts 501 & Team Periods =====
      app.cloud = null; // back to pure offline testing
      const adv = sandbox.window.TorneiAdvanced;
      sandbox.window.SPORTS_CATALOG.forEach((s) => {
        const defs = adv.getStatsForSport(s.id);
        assert(Array.isArray(defs) && defs.length >= 3, `Sport ${s.id} must define >= 3 dedicated internal stats`);
      });

      // 15a. Biliardo internal stats (balls_potted, fouls) + history chips + global aggregation
      app.state = app.defaultState();
      app.selectSport('biliardo');
      app.selectSportConfig('target', 1);
      ['Samu', 'Cri', 'Cops'].forEach(n => app.addPlayerName(n));
      app.generateTournament();
      getEl('dialogConfirm').onclick();
      const poolM = app.state.matches[0];
      app.toggleAdvStatsDrawer(poolM.id);
      assert(getEl('matchesContainer').innerHTML.includes('Palle in Buca'), 'Biliardo advanced drawer renders Palle in Buca');
      app.adjustAdvStat(poolM.id, 1, 'balls_potted', 7);
      app.adjustAdvStat(poolM.id, 2, 'fouls', 2);
      app.updateScore(poolM.id, 1, 1); // wins 1-0 frame
      assert.strictEqual(poolM.played, true);
      app.renderHistory();
      assert(getEl('eloContainer').innerHTML.includes('btnHistoryGuide'), 'Streamlined Storico includes ? guide button in ELO card');
      app.openChartsSport('biliardo');
      assert(getEl('chartsHubContainer').innerHTML.includes('Palle in Buca'), 'Grafici Level 3 aggregates Biliardo internal stats');

      // 15b. Freccette 501 Countdown + Bust + Auto 180 & Checkout Max
      app.state = app.defaultState();
      app.selectSport('freccette');
      app.selectSportConfig('target', 1);
      app.selectSportConfig('dartsMode', '501');
      ['D1', 'D2', 'D3'].forEach(n => app.addPlayerName(n));
      app.generateTournament();
      getEl('dialogConfirm').onclick();
      const dM = app.state.matches[0];
      assert(dM.dartsState && dM.dartsState.rem1 === 501, 'Darts 501 initializes remaining score at 501');
      app.submitDartsVisit(dM.id, 1, 180); // 321 left, t180=1
      assert.strictEqual(dM.dartsState.rem1, 321);
      assert.strictEqual(dM.advStats.p1.t180, 1, 'Darts 180 auto-increments t180 stat');
      app.submitDartsVisit(dM.id, 1, 180); // 141 left
      app.submitDartsVisit(dM.id, 1, 150); // BUST -> stays 141
      assert.strictEqual(dM.dartsState.rem1, 141, 'Darts overshoot triggers Bust keeping remaining score');
      app.submitDartsVisit(dM.id, 1, 141); // Exact 0 -> Checkout!
      assert.strictEqual(dM.played, true, 'Darts exact checkout wins leg and match');
      assert.strictEqual(dM.advStats.p1.max_checkout, 141, 'Darts records max_checkout automatically');

      // 15c. Basket 4 Quarters + Overtime Period Tracking
      app.state = app.defaultState();
      app.selectSport('basket');
      ['B1', 'B2', 'B3'].forEach(n => app.addPlayerName(n));
      app.generateTournament();
      getEl('dialogConfirm').onclick();
      const bkM = app.state.matches[0];
      assert(bkM.periodState && bkM.periodState.periods.length === 4, 'Basket defaults to 4 quarters');
      app.updateScore(bkM.id, 1, 3); // Q1: 3-0
      app.selectMatchPeriod(bkM.id, 1); // Q2
      app.updateScore(bkM.id, 2, 2); // Q2: 0-2 -> Total 3-2
      assert.strictEqual(bkM.score1, 3);
      assert.strictEqual(bkM.score2, 2);
      app.addMatchExtraPeriod(bkM.id);
      assert.strictEqual(bkM.periodState.periods.length, 5, 'Extra OT period appended cleanly');
      console.log('PASS 15: Advanced Internal Match Stats (37 sports), Darts 501/301 Countdown & Basket/Soccer Period Splits');

      // ===== PASS 16: Symmetric Random Bracket (4/8/16/32), Shuffle, 3rd Place, Live Views & PNG =====
      app.state = app.defaultState();
      app.selectSport('mini_tennis');
      app.selectSportConfig('miniTennisTarget', 7);
      app.selectTournamentFormat('random_knockout');
      app.toggleThirdPlaceMatch(true);
      assert.strictEqual(app.getMaxParticipants(), 32, 'Random bracket unlocks up to 32 participants');
      for (let i = 1; i <= 10; i++) app.addPlayerName('G' + i);
      app.shuffleRandomBracket();
      assert(!getEl('bracketPreviewWrap').classList.contains('hidden'), 'Random bracket preview card visible in Setup');
      app.generateTournament();
      getEl('dialogConfirm').onclick();

      const brkMatches = app.state.matches;
      const finalM = brkMatches.find(m => m.stage === 'F' && !m.isThirdPlace);
      const thirdM = brkMatches.find(m => m.isThirdPlace || m.stage === '3P');
      assert(finalM && finalM.bracketSize === 16, '10-player bracket builds symmetric 16-slot tree');
      assert(thirdM, 'Optional 3rd/4th place match generated');
      assert(brkMatches.some(m => m.bracketSide === 'L') && brkMatches.some(m => m.bracketSide === 'R'), 'Bracket splits matches symmetrically into Left and Right wings');
      assert(!brkMatches.some(m => m.player1 === 'BYE' && m.player2 === 'BYE'), 'Balanced seeding prevents BYE vs BYE collisions');

      // Play entire 10-player bracket including 3rd place match
      for (let step = 0; step < 25; step++) {
        const nextM = app.state.matches.find(x => !x.played && !x.isByeAuto && x.player1 !== 'TBD' && x.player2 !== 'TBD');
        if (!nextM) break;
        for (let pt = 0; pt < 7; pt++) app.updateScore(nextM.id, 1, 1);
      }
      assert.strictEqual(app.isTournamentFinished(), true, '10-player random bracket + 3rd place completes cleanly');
      assert.strictEqual(thirdM.played, true, '3rd/4th place match completed');
      const finalStandings = app.getStandings();
      assert.strictEqual(finalStandings[0].name, finalM.player1, 'Bracket champion ranked #1');
      assert.strictEqual(finalStandings[2].name, thirdM.player1, '3rd-place winner ranked #3');

      // Live symmetric bracket visible in BOTH Matches and Standings + Fullscreen + PNG export
      app.setMatchesViewMode('list');
      assert(getEl('matchesContainer').innerHTML.includes('brk-stage') && getEl('matchesContainer').innerHTML.includes('brk-svg'), 'Matches renders symmetric SVG connector bracket');
      app.renderStandings();
      assert(!getEl('standingsBracketContainer').classList.contains('hidden') && getEl('standingsBracketContainer').innerHTML.includes('brk-stage'), 'Standings renders live symmetric bracket');
      app.openBracketFullscreen(null);
      assert(!getEl('bracketFullscreenOverlay').classList.contains('hidden'), 'Fullscreen bracket opens');
      assert.strictEqual(app.handleBackButton(false), true, 'Back button closes fullscreen bracket');
      assert(getEl('bracketFullscreenOverlay').classList.contains('hidden'), 'Fullscreen bracket hidden after Back');
      lastDownloaded = null;
      app.shareBracketCard(null);
      assert(lastDownloaded && lastDownloaded.download.startsWith('tabellone_'), 'Bracket PNG export triggers download');

      // Archive and verify bracket renders in History
      app.resetData();
      getEl('dialogConfirm').onclick();
      const archBrk = app.state.history[app.state.history.length - 1];
      app.toggleHistoryExpand(archBrk.id);
      assert(getEl('historyContainer').innerHTML.includes('brk-stage'), 'Expanded archived bracket renders full symmetric bracket in History');

      // 32-player full bracket stress test
      app.state = app.defaultState();
      app.selectSport('mini_tennis');
      app.selectTournamentFormat('random_knockout');
      for (let i = 1; i <= 32; i++) app.addPlayerName('P' + i);
      assert.strictEqual(app.state.players.length, 32, 'Supports full 32 participants');
      app.generateTournament();
      getEl('dialogConfirm').onclick();
      assert.strictEqual(app.state.matches.length, 31, '32-player bracket generates exactly 31 matches (16+8+4+2+1)');
      const layout32 = sandbox.window.TorneiBracket.computeSymmetricLayout(app.state.matches);
      assert(layout32 && layout32.nodes.length === 31 && layout32.lines.length === 30, '32-player symmetric layout computes all 31 nodes & 30 orthogonal connectors');

      console.log('PASS 16: Symmetric Random Bracket (4/8/16/32), Shuffle, 3rd Place, Live Views, Fullscreen & PNG Export');

      // ===== PASS 17: Discard Active Tournament, Termina e Archivia Il Torneo, Eye Toggle & History Guide =====
      app.state = app.defaultState();
      app.selectSport('mini_tennis');
      ['A', 'B', 'C'].forEach(n => app.addPlayerName(n));
      app.generateTournament();
      getEl('dialogConfirm').onclick();
      app.updateScore(app.state.matches[0].id, 1, 5);
      app.renderMatches();
      assert(getEl('tournamentActionsBar').innerHTML.includes('Termina e Archivia Il Torneo'), 'Matches bar displays Termina e Archivia Il Torneo');
      assert(getEl('tournamentActionsBar').innerHTML.includes('Elimina Torneo'), 'Matches bar displays Elimina Torneo');

      // Discard active tournament WITHOUT archiving
      app.discardActiveTournament();
      getEl('dialogConfirm').onclick();
      assert.strictEqual(app.state.isTournamentActive, false, 'discardActiveTournament ends active tournament');
      assert.strictEqual(app.state.matches.length, 0, 'discardActiveTournament clears active matches');
      assert.strictEqual(app.state.history.length, 0, 'discardActiveTournament does NOT archive into history');

      // Password eye toggle
      const pwInp = getEl('authPassword');
      const pwBtn = getEl('btnToggleAuthPassword');
      pwInp.type = 'password';
      app.togglePasswordVisibility('authPassword', pwBtn);
      assert.strictEqual(pwInp.type, 'text', 'Eye toggle switches password -> text');
      assert.strictEqual(pwBtn.getAttribute('aria-pressed'), 'true', 'Eye toggle sets aria-pressed=true');
      app.togglePasswordVisibility('authPassword', pwBtn);
      assert.strictEqual(pwInp.type, 'password', 'Second click switches text -> password');
      assert.strictEqual(pwBtn.getAttribute('aria-pressed'), 'false', 'Eye toggle resets aria-pressed=false');

      // History ? guide modal
      app.openHistoryGuideModal();
      const guideHtml = getEl('modalFormContent').innerHTML;
      assert(guideHtml.includes('ELO') && guideHtml.includes('Win%') && guideHtml.includes('Striscia'), 'History ? guide explains ELO, Win%, and Streaks');
      app.closeModalForm();
      console.log('PASS 17: Discard Tournament, Termina e Archivia Il Torneo, Eye Toggle & History ? Guide');

      // ===== PASS 18: Real-Impact Advanced Scoring + Custom Tournament Actions + Atomic Undo =====
      // 18a. Basket real-impact actions (pt3 -> +3, foul_draw -> opponent +1, assist -> stat only) + Undo
      app.state = app.defaultState();
      app.selectSport('basket');
      app.toggleAdvancedScoringMode(true);
      app.openCustomAdvActionModal();
      getEl('customAdvLabel').value = 'Schiacciata Bonus';
      getEl('customAdvEffect').value = 'self_pos';
      getEl('customAdvPoints').value = '2';
      app.submitCustomAdvAction({ preventDefault() {} });
      ['Lakers', 'Celtics', 'Bulls'].forEach(n => app.addPlayerName(n));
      app.generateTournament();
      getEl('dialogConfirm').onclick();

      const bkAdvM = app.state.matches[0];
      assert(getEl('matchesContainer').innerHTML.includes('Tripla 3pt') && getEl('matchesContainer').innerHTML.includes('Schiacciata Bonus'), 'Advanced scoreboard shows sport scoring actions & custom action');
      app.applyAdvancedAction(bkAdvM.id, 1, 'threes');
      assert.strictEqual(bkAdvM.score1, 3, 'Basket Tripla 3pt awards real +3 points to score1');
      assert.strictEqual(bkAdvM.periodState.periods[0].p1, 3, 'Basket Tripla 3pt updates Q1 period score');
      assert.strictEqual(bkAdvM.advStats.p1.threes, 1, 'Basket Tripla 3pt increments threes stat');

      const customDef = app.state.sportConfig.customAdvActions[0];
      app.applyAdvancedAction(bkAdvM.id, 1, customDef.key);
      assert.strictEqual(bkAdvM.score1, 5, 'Custom action Schiacciata Bonus (+2) updates real score to 5');
      assert.strictEqual(bkAdvM.advStats.p1[customDef.key], 1, 'Custom action stat incremented');
      assert.strictEqual(bkAdvM.advStats.labels[customDef.key], 'Schiacciata Bonus', 'Custom action label preserved in match');

      app.applyAdvancedAction(bkAdvM.id, 1, 'assists');
      assert.strictEqual(bkAdvM.score1, 5, 'Pure stat Assist does not change score');
      assert.strictEqual(bkAdvM.advStats.p1.assists, 1, 'Pure stat Assist increments counter');

      assert.strictEqual(app.undoLastAdvancedAction(bkAdvM.id), true, 'Atomic undo succeeds after pure stat');
      assert.strictEqual(bkAdvM.advStats.p1.assists || 0, 0, 'Atomic undo reverts assist');
      assert.strictEqual(app.undoLastAdvancedAction(bkAdvM.id), true, 'Atomic undo reverts custom action');
      assert.strictEqual(bkAdvM.score1, 3, 'Score reverted to 3 after undoing +2 custom action');
      assert.strictEqual(bkAdvM.advStats.p1[customDef.key] || 0, 0, 'Custom action count reverted cleanly');
      app.saveMatch(bkAdvM.id);

      // Archive basket tournament to test Grafici persistence with custom actions
      app.resetData();
      getEl('dialogConfirm').onclick();
      assert.strictEqual(app.state.history.length, 1, 'Archived Basket tournament into history');

      // 18b. Tennis set-engine real-impact Ace & Double Fault
      app.state = app.defaultState();
      app.selectSport('tennis');
      app.toggleAdvancedScoringMode(true);
      ['Sinner', 'Alcaraz', 'Zverev'].forEach(n => app.addPlayerName(n));
      app.generateTournament();
      getEl('dialogConfirm').onclick();
      const tnM = app.state.matches[0];
      app.applyAdvancedAction(tnM.id, 1, 'aces');
      assert.strictEqual(tnM.btState.points1, 1, 'Tennis Ace awards real point (15-0)');
      assert.strictEqual(tnM.advStats.p1.aces, 1, 'Tennis Ace records aces stat');
      app.applyAdvancedAction(tnM.id, 1, 'double_faults');
      assert.strictEqual(tnM.btState.points2, 1, 'Tennis Double Fault awards real point to opponent (15-15)');
      assert.strictEqual(tnM.foul1, 1, 'Tennis Double Fault increments foul1');
      assert.strictEqual(tnM.advStats.p1.double_faults, 1, 'Tennis Double Fault records double_faults stat');

      console.log('PASS 18: Real-Impact Advanced Scoring, Custom Tournament Actions & Atomic Undo');

      // ===== PASS 19: Official Sport Rules + Smart Search & 3-Level Grafici Hub =====
      const rulesMod = sandbox.window.TorneiRules;
      assert(rulesMod && typeof rulesMod.searchRules === 'function', 'TorneiRules loaded cleanly');
      sandbox.window.SPORTS_CATALOG.forEach((s) => {
        const r = rulesMod.getRuleForSport(s.id);
        assert(r && r.summary && r.scoring && r.fouls && r.body, `Official rulebook complete for ${s.id}`);
      });
      const tbHits = rulesMod.searchRules('tie-break', 'tennis');
      assert(tbHits.length > 0 && tbHits[0].sportId === 'tennis' && tbHits[0].snippetHtml.includes('<mark'), 'Smart search ranks tennis tie-break top with highlighted snippet');
      const offHits = rulesMod.searchRules('fuorigioco');
      assert(offHits.some(h => h.sportId === 'calcetto' || h.sportId === 'calcio_7'), 'Smart search resolves fuorigioco via soccer rules/aliases');
      app.openSportRulesModal('tennis');
      assert(getEl('rulesModalBody').innerHTML.includes('ITF'), 'Rules modal renders ITF official summary');
      app.closeModalForm();

      // Merge Basket history from PASS 18 into charts hub (also simulate cloud authed teams for Level 1 -> Level 2 -> Level 3)
      const histItem = sandbox.window.JSON ? null : null;
      // Inject a clean history backup item alongside an empty team summary to test all 3 drilldown levels
      app.cloud = {
        isAuthenticated: () => true,
        isGuestMode: () => false,
        loadAllWorkspacesAnalyticsSummary: () => Promise.resolve([
          {
            wsId: 't-graf', name: 'TEAM Basket', avatarUrl: null, isPersonal: false,
            history: app.state.history.length ? app.state.history : [],
            activeMatches: [], activeSport: null, activeSportConfig: null,
            isTournamentActive: false, sportsCount: 1, tournamentsCount: 1, matchesCount: 1, hasData: true
          },
          {
            wsId: 't-empty', name: 'TEAM Vuoto', avatarUrl: null, isPersonal: false,
            history: [], activeMatches: [], activeSport: null, activeSportConfig: null,
            isTournamentActive: false, sportsCount: 0, tournamentsCount: 0, matchesCount: 0, hasData: false
          },
          {
            wsId: 'personal', name: 'Spazio Personale', avatarUrl: null, isPersonal: true,
            history: [], activeMatches: [], activeSport: null, activeSportConfig: null,
            isTournamentActive: false, sportsCount: 0, tournamentsCount: 0, matchesCount: 0, hasData: false
          }
        ])
      };
      // Seed archived basket match into t-graf
      const bkArchive = {
        id: 777, date: '01/01/2027', name: 'Cup Basket', sport: 'basket',
        sportConfig: { advancedScoring: true, customAdvActions: [{ key: 'custom_dunk', label: 'Schiacciata Bonus', scoreDelta: 2, target: 'self', isScoring: true, isFoul: false }] },
        matchesCount: 1,
        standings: [{ name: 'Lakers', played: 1, wins: 1, losses: 0, pointsFor: 3, pointsAgainst: 0, diff: 3 }],
        matches: [{ id: 1, round: 1, sport: 'basket', player1: 'Lakers', player2: 'Celtics', score1: 3, score2: 0, played: true, advStats: { p1: { threes: 1, custom_dunk: 1 }, p2: {}, labels: { custom_dunk: 'Schiacciata Bonus' } } }]
      };
      app._chartsSummaries = [
        { wsId: 't-graf', name: 'TEAM Basket', avatarUrl: null, isPersonal: false, history: [bkArchive], activeMatches: [], activeSport: null, activeSportConfig: null, isTournamentActive: false, sportsCount: 1, tournamentsCount: 1, matchesCount: 1, hasData: true },
        { wsId: 't-empty', name: 'TEAM Vuoto', avatarUrl: null, isPersonal: false, history: [], activeMatches: [], activeSport: null, activeSportConfig: null, isTournamentActive: false, sportsCount: 0, tournamentsCount: 0, matchesCount: 0, hasData: false },
        { wsId: 'personal', name: 'Spazio Personale', avatarUrl: null, isPersonal: true, history: [], activeMatches: [], activeSport: null, activeSportConfig: null, isTournamentActive: false, sportsCount: 0, tournamentsCount: 0, matchesCount: 0, hasData: false }
      ];
      app.chartsNav = { wsId: null, sportId: null, view: 'overview', player: null, player2: null, matchKey: null };
      app.renderChartsHub(false);
      const l1Html = getEl('chartsHubContainer').innerHTML;
      assert(l1Html.includes('TEAM Basket') && l1Html.includes('TEAM Vuoto') && !l1Html.includes('Spazio Personale'), 'Grafici Level 1 shows TEAMs and hides empty Personal Space');

      app.openChartsWorkspace('t-graf');
      const l2Html = getEl('chartsHubContainer').innerHTML;
      assert(l2Html.includes('Basket') && !l2Html.includes('Scacchi'), 'Grafici Level 2 shows ONLY sports with saved data');

      app.openChartsSport('basket');
      const l3Overview = getEl('chartsHubContainer').innerHTML;
      assert(l3Overview.includes('Schiacciata Bonus') && l3Overview.includes('Tripla 3pt'), 'Grafici Level 3 Overview shows Advanced + Custom stats');
      app.setChartsHubView('player');
      assert(getEl('chartsHubContainer').innerHTML.includes('Schiacciata Bonus'), 'Grafici Level 3 Player shows player advanced stats');
      app.setChartsHubView('h2h');
      assert(getEl('chartsHubContainer').innerHTML.includes('h2h-bar-row'), 'Grafici Level 3 H2H renders opposing bars + advanced comparison');
      app.setChartsHubView('matches');
      assert(getEl('chartsHubContainer').innerHTML.includes('Lakers'), 'Grafici Level 3 Matches renders individual match breakdown');

      app.chartsBack();
      assert.strictEqual(app.chartsNav.sportId, null, 'chartsBack steps Level 3 -> Level 2');
      app.chartsBack();
      assert.strictEqual(app.chartsNav.wsId, null, 'chartsBack steps Level 2 -> Level 1');

      console.log('PASS 19: Official Sport Rules + Smart Search (37 sports) & 3-Level Grafici Hub (Advanced + Custom)');
      console.log('\nALL 19 V9 TEST SUITES PASSED!');
    });
  });
}).catch((err) => {
  console.error(err);
  process.exit(1);
});

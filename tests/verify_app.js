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
assert(sw.includes('tornei-v9'), 'SW cache must be tornei-v9');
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
        fillRect() {}, fillText() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}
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
    removeItem: (k) => { delete storage[k]; }
  },
  document: {
    visibilityState: 'visible',
    addEventListener: () => {},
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
        if (table === 'profiles') return Promise.resolve({ data: { id: 'u-1', display_name: 'Marco', avatar_url: 'https://example.com/a.webp' } });
        if (table === 'team_live_state') return Promise.resolve({ data: { team_id: 't-1', state_json: {}, version: mockVersion } });
        return Promise.resolve({ data: null });
      },
      upsert: () => Promise.resolve({ error: null }),
      then: (cb) => {
        if (table === 'team_members') return Promise.resolve(cb({ data: [{ team_id: 't-1', user_id: 'u-1', role: 'admin', profiles: { id: 'u-1', display_name: 'Marco', avatar_url: null } }] }));
        if (table === 'teams') return Promise.resolve(cb({ data: mockTeams }));
        if (table === 'team_invites') return Promise.resolve(cb({ data: [] }));
        if (table === 'team_live_state') return Promise.resolve(cb({ data: [{ team_id: 't-1', state_json: {}, version: 1 }] }));
        if (table === 'team_tournaments') return Promise.resolve(cb({ data: [] }));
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
app.cloud.profile = { id: 'u-1', display_name: 'Marco', avatar_url: 'https://example.com/a.webp' };
app.cloud.teams = mockTeams.map(t => Object.assign({}, t, { role: 'admin', members: [{ user_id: 'u-1', display_name: 'Marco', role: 'admin', avatar_url: 'https://example.com/a.webp' }] }));
app.cloud.activeWorkspace = 't-1';
app.cloud.liveVersion = 1;
app.onAuthChanged(true);
assert(getEl('authOverlay').classList.contains('hidden'), 'Auth overlay hides when signed in');
assert(getEl('teamContainer').innerHTML.includes('TEAM Circolo'), 'Active TEAM view renders active TEAM');
assert(getEl('teamContainer').innerHTML.includes('TEAM-7X4K9'), 'Active TEAM view displays invite code');
assert(!getEl('teamContainer').innerHTML.includes('TEAM Spiaggia'), 'Active TEAM view hides other TEAMs');
assert(!getEl('teamContainer').innerHTML.includes('Spazio Personale'), 'Active TEAM view hides Spazio Personale selector');
assert(app.cloud.getMemberAvatarMap()['marco'] === 'https://example.com/a.webp', 'Member avatar map resolves photo URL');

// Personal / Lobby state shows profile + TEAM selector list
app.cloud.activeWorkspace = 'personal';
app.renderTeam();
assert(getEl('teamContainer').innerHTML.includes('TEAM Circolo'), 'Lobby shows first TEAM');
assert(getEl('teamContainer').innerHTML.includes('TEAM Spiaggia'), 'Lobby shows second TEAM (multi-TEAM)');
assert(!getEl('teamContainer').innerHTML.includes('TEAM-7X4K9'), 'Lobby hides active TEAM invite code');
app.cloud.activeWorkspace = 't-1';
app.renderTeam();

// Simulate conflict resolution (local v1 vs server v2)
mockVersion = 2;
app.cloud.flushSync(false).then(() => {
  assert.strictEqual(app.cloud.liveVersion, 2, 'CloudSync must adopt server version on conflict');
  assert.strictEqual(app.state.players.length, 3, 'CloudSync must reconcile server state on conflict');
  console.log('PASS 8: CloudSync Auth Gate, Multi-TEAM rendering, Avatars & Optimistic Conflict Resolution');
  console.log('\nALL 8 V5 COMPREHENSIVE TEST SUITES PASSED!');
}).catch((err) => {
  console.error(err);
  process.exit(1);
});

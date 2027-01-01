/* =============================================================================
 * TORNEI Multi-Sport — Advanced Sport Rules, Pro Scoring & Internal Match Stats
 * Dedicated internal stats for all 37 sports + Darts 501/301 Countdown +
 * Period/Half/Quarter split tracking for Team Sports (100% Offline-Ready, IT/EN)
 * ============================================================================= */
(function(global) {
  'use strict';

  function isEn() {
    return !!(global.TorneiI18n && global.TorneiI18n.getLang && global.TorneiI18n.getLang() === 'en');
  }

  function lbl(item) {
    return isEn() ? (item.labelEn || item.label) : item.label;
  }

  // Dedicated internal match statistics for every single sport in SPORTS_CATALOG
  var SPORT_STAT_DEFS = {
    mini_tennis: [
      { key: 'aces', label: 'Ace', labelEn: 'Aces' },
      { key: 'winners', label: 'Vincenti', labelEn: 'Winners' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' },
      { key: 'minibreaks', label: 'Mini-Break', labelEn: 'Mini-Breaks' }
    ],
    tennis: [
      { key: 'aces', label: 'Ace', labelEn: 'Aces' },
      { key: 'double_faults', label: 'Doppi Falli', labelEn: 'Double Faults' },
      { key: 'winners', label: 'Vincenti', labelEn: 'Winners' },
      { key: 'unforced', label: 'Errori Gratuiti', labelEn: 'Unforced Errors' },
      { key: 'breaks', label: 'Break', labelEn: 'Breaks' }
    ],
    padel: [
      { key: 'smashes', label: 'Smash / Bandeja', labelEn: 'Smash / Bandeja' },
      { key: 'glass_out', label: 'Uscite Vetro', labelEn: 'Glass Plays' },
      { key: 'winners', label: 'Vincenti', labelEn: 'Winners' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' },
      { key: 'breaks', label: 'Break', labelEn: 'Breaks' }
    ],
    beach_tennis: [
      { key: 'aces', label: 'Ace', labelEn: 'Aces' },
      { key: 'smashes', label: 'Smash', labelEn: 'Smashes' },
      { key: 'winners', label: 'Vincenti', labelEn: 'Winners' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' },
      { key: 'breaks', label: 'Break', labelEn: 'Breaks' }
    ],
    ping_pong: [
      { key: 'service_aces', label: 'Servizi Vincenti', labelEn: 'Service Aces' },
      { key: 'smashes', label: 'Topspin / Smash', labelEn: 'Topspin / Smash' },
      { key: 'edges', label: 'Reti / Spigoli', labelEn: 'Net / Edge' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' }
    ],
    badminton: [
      { key: 'smashes', label: 'Smash', labelEn: 'Smashes' },
      { key: 'drops', label: 'Smorzate / Drop', labelEn: 'Drop Shots' },
      { key: 'service_aces', label: 'Servizi Vincenti', labelEn: 'Service Aces' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' }
    ],
    squash: [
      { key: 'nicks', label: 'Nick / Vincenti', labelEn: 'Nicks / Winners' },
      { key: 'drops', label: 'Drop Shot', labelEn: 'Drop Shots' },
      { key: 'lets', label: 'Let / Stroke', labelEn: 'Let / Stroke' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' }
    ],
    pickleball: [
      { key: 'winners', label: 'Vincenti', labelEn: 'Winners' },
      { key: 'dinks', label: 'Dink / Volée', labelEn: 'Dinks / Volleys' },
      { key: 'kitchen_faults', label: 'Falli Kitchen', labelEn: 'Kitchen Faults' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' }
    ],

    calcio_5: [
      { key: 'shots_on', label: 'Tiri in Porta', labelEn: 'Shots on Target' },
      { key: 'saves', label: 'Parate', labelEn: 'Saves' },
      { key: 'yellow_cards', label: 'Ammonizioni', labelEn: 'Yellow Cards' },
      { key: 'red_cards', label: 'Espulsioni', labelEn: 'Red Cards' },
      { key: 'fouls', label: 'Falli', labelEn: 'Fouls' }
    ],
    calcio_7: [
      { key: 'shots_on', label: 'Tiri in Porta', labelEn: 'Shots on Target' },
      { key: 'saves', label: 'Parate', labelEn: 'Saves' },
      { key: 'yellow_cards', label: 'Ammonizioni', labelEn: 'Yellow Cards' },
      { key: 'red_cards', label: 'Espulsioni', labelEn: 'Red Cards' },
      { key: 'fouls', label: 'Falli', labelEn: 'Fouls' }
    ],
    calcio_11: [
      { key: 'shots_on', label: 'Tiri in Porta', labelEn: 'Shots on Target' },
      { key: 'saves', label: 'Parate', labelEn: 'Saves' },
      { key: 'corners', label: 'Calci d\'Angolo', labelEn: 'Corners' },
      { key: 'yellow_cards', label: 'Ammonizioni', labelEn: 'Yellow Cards' },
      { key: 'red_cards', label: 'Espulsioni', labelEn: 'Red Cards' },
      { key: 'fouls', label: 'Falli', labelEn: 'Fouls' }
    ],
    basket: [
      { key: 'threes', label: 'Triple (3pt)', labelEn: '3-Pointers' },
      { key: 'rebounds', label: 'Rimbalzi', labelEn: 'Rebounds' },
      { key: 'assists', label: 'Assist', labelEn: 'Assists' },
      { key: 'fouls', label: 'Falli', labelEn: 'Fouls' },
      { key: 'timeouts', label: 'Timeout', labelEn: 'Timeouts' }
    ],
    basket_3v3: [
      { key: 'arcs', label: 'Tiri da 2 (Arco)', labelEn: '2-Pt Arc Shots' },
      { key: 'rebounds', label: 'Rimbalzi', labelEn: 'Rebounds' },
      { key: 'blocks', label: 'Stoppate', labelEn: 'Blocks' },
      { key: 'fouls', label: 'Falli', labelEn: 'Fouls' }
    ],
    pallamano: [
      { key: 'saves', label: 'Parate', labelEn: 'Saves' },
      { key: 'penalties_7m', label: 'Rigori 7m', labelEn: '7m Penalties' },
      { key: 'exclusions', label: 'Esclusioni 2m', labelEn: '2m Suspensions' },
      { key: 'fouls', label: 'Falli', labelEn: 'Fouls' }
    ],
    rugby: [
      { key: 'tries', label: 'Mete', labelEn: 'Tries' },
      { key: 'conversions', label: 'Trasformazioni', labelEn: 'Conversions' },
      { key: 'tackles', label: 'Placcaggi', labelEn: 'Tackles' },
      { key: 'penalties', label: 'Falli / Punizioni', labelEn: 'Penalties' },
      { key: 'cards', label: 'Cartellini', labelEn: 'Cards' }
    ],

    pallavolo: [
      { key: 'aces', label: 'Ace', labelEn: 'Aces' },
      { key: 'blocks', label: 'Muri', labelEn: 'Blocks' },
      { key: 'kills', label: 'Attacchi Vincenti', labelEn: 'Kills' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' },
      { key: 'timeouts', label: 'Timeout', labelEn: 'Timeouts' }
    ],
    beach_volley: [
      { key: 'aces', label: 'Ace', labelEn: 'Aces' },
      { key: 'blocks', label: 'Muri', labelEn: 'Blocks' },
      { key: 'kills', label: 'Attacchi Vincenti', labelEn: 'Kills' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' },
      { key: 'timeouts', label: 'Timeout', labelEn: 'Timeouts' }
    ],
    footvolley: [
      { key: 'aces', label: 'Servizi Vincenti', labelEn: 'Service Aces' },
      { key: 'attacks', label: 'Attacchi Vincenti', labelEn: 'Winning Attacks' },
      { key: 'saves', label: 'Difese', labelEn: 'Saves' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' }
    ],
    calcio_tavolo_curvo: [
      { key: 'aces', label: 'Servizi Vincenti', labelEn: 'Service Aces' },
      { key: 'smashes', label: 'Schiacciate', labelEn: 'Smashes' },
      { key: 'edges', label: 'Spigoli', labelEn: 'Edge Balls' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' }
    ],
    racchettoni: [
      { key: 'smashes', label: 'Schiacciate', labelEn: 'Smashes' },
      { key: 'rallies', label: 'Scambi Lunghi', labelEn: 'Long Rallies' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' },
      { key: 'faults', label: 'Falli', labelEn: 'Faults' }
    ],

    calciobalilla: [
      { key: 'saves', label: 'Parate', labelEn: 'Saves' },
      { key: 'volley_goals', label: 'Gol al Volo', labelEn: 'Volley Goals' },
      { key: 'own_goals', label: 'Autogol', labelEn: 'Own Goals' },
      { key: 'fouls', label: 'Girelli / Falli', labelEn: 'Spins / Fouls' }
    ],
    freccette: [
      { key: 't180', label: '180s', labelEn: '180s' },
      { key: 'ton_plus', label: '100+ (Ton)', labelEn: '100+ (Tons)' },
      { key: 'max_checkout', label: 'Checkout Max', labelEn: 'High Checkout', mode: 'max' },
      { key: 'bullseye', label: 'Bullseye', labelEn: 'Bullseyes' }
    ],
    biliardo: [
      { key: 'balls_potted', label: 'Palle in Buca', labelEn: 'Balls Potted' },
      { key: 'fouls', label: 'Falli', labelEn: 'Fouls' },
      { key: 'runouts', label: 'Chiusure / Serie', labelEn: 'Run-Outs' },
      { key: 'missed_shots', label: 'Tiri a Vuoto', labelEn: 'Missed Shots' }
    ],
    bocce: [
      { key: 'bocciate', label: 'Bocciate', labelEn: 'Raffa / Hits' },
      { key: 'accosti', label: 'Accosti Punto', labelEn: 'Point Draws' },
      { key: 'pallino', label: 'Pallini Colpiti', labelEn: 'Pallino Hits' },
      { key: 'fouls', label: 'Falli', labelEn: 'Fouls' }
    ],
    bowling: [
      { key: 'strikes', label: 'Strike', labelEn: 'Strikes' },
      { key: 'spares', label: 'Spare', labelEn: 'Spares' },
      { key: 'splits', label: 'Split', labelEn: 'Splits' },
      { key: 'gutters', label: 'Gutter / Falli', labelEn: 'Gutters / Fouls' }
    ],
    air_hockey: [
      { key: 'saves', label: 'Parate', labelEn: 'Saves' },
      { key: 'bank_goals', label: 'Gol di Sponda', labelEn: 'Bank Goals' },
      { key: 'own_goals', label: 'Autogol', labelEn: 'Own Goals' },
      { key: 'fouls', label: 'Falli', labelEn: 'Fouls' }
    ],
    cornhole: [
      { key: 'in_hole', label: 'In Buca (3pt)', labelEn: 'In Hole (3pt)' },
      { key: 'on_board', label: 'Sul Tavolo (1pt)', labelEn: 'On Board (1pt)' },
      { key: 'airmail', label: 'Airmail', labelEn: 'Airmails' },
      { key: 'fouls', label: 'Falli Linea', labelEn: 'Line Fouls' }
    ],

    scacchi: [
      { key: 'captures', label: 'Pezzi Catturati', labelEn: 'Pieces Captured' },
      { key: 'checks', label: 'Scacchi', labelEn: 'Checks' },
      { key: 'blunders', label: 'Errori / Blunder', labelEn: 'Blunders' },
      { key: 'moves', label: 'Mosse', labelEn: 'Moves' }
    ],
    dama: [
      { key: 'captures', label: 'Pedine Mangiate', labelEn: 'Captures' },
      { key: 'kings', label: 'Dame Fatte', labelEn: 'Kings Crowned' },
      { key: 'multi_jumps', label: 'Prese Multiple', labelEn: 'Multi-Jumps' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' }
    ],
    carte: [
      { key: 'hands_won', label: 'Mani / Scope', labelEn: 'Tricks / Hands' },
      { key: 'bonuses', label: 'Bonus / Cappotti', labelEn: 'Bonuses' },
      { key: 'penalties', label: 'Penalità', labelEn: 'Penalties' }
    ],
    giochi_tavolo: [
      { key: 'bonus_pts', label: 'Punti Bonus', labelEn: 'Bonus Points' },
      { key: 'objectives', label: 'Obiettivi', labelEn: 'Objectives' },
      { key: 'penalties', label: 'Penalità', labelEn: 'Penalties' }
    ],
    calcio_tavolo: [
      { key: 'shots_on', label: 'Tiri in Porta', labelEn: 'Shots on Target' },
      { key: 'saves', label: 'Parate', labelEn: 'Saves' },
      { key: 'corners', label: 'Angoli', labelEn: 'Corners' },
      { key: 'fouls', label: 'Falli', labelEn: 'Fouls' }
    ],

    esports_calcio: [
      { key: 'shots_on', label: 'Tiri in Porta', labelEn: 'Shots on Target' },
      { key: 'saves', label: 'Parate', labelEn: 'Saves' },
      { key: 'yellow_cards', label: 'Ammonizioni', labelEn: 'Yellow Cards' },
      { key: 'red_cards', label: 'Espulsioni', labelEn: 'Red Cards' },
      { key: 'fouls', label: 'Falli', labelEn: 'Fouls' }
    ],
    esports_racing: [
      { key: 'best_laps', label: 'Giri Veloci', labelEn: 'Fastest Laps' },
      { key: 'overtakes', label: 'Sorpassi', labelEn: 'Overtakes' },
      { key: 'penalties', label: 'Penalità / Incidenti', labelEn: 'Penalties / Crashes' }
    ],
    esports_fighting: [
      { key: 'perfects', label: 'Perfect Round', labelEn: 'Perfect Rounds' },
      { key: 'combos', label: 'Super / Combo', labelEn: 'Supers / Combos' },
      { key: 'ko_finishes', label: 'KO Speciali', labelEn: 'Special KOs' }
    ],
    esports_fps: [
      { key: 'kills', label: 'Kill', labelEn: 'Kills' },
      { key: 'assists', label: 'Assist', labelEn: 'Assists' },
      { key: 'headshots', label: 'Headshot', labelEn: 'Headshots' },
      { key: 'deaths', label: 'Morti', labelEn: 'Deaths' }
    ],

    custom: [
      { key: 'actions', label: 'Azioni +', labelEn: 'Key Plays' },
      { key: 'bonuses', label: 'Bonus', labelEn: 'Bonuses' },
      { key: 'errors', label: 'Errori', labelEn: 'Errors' },
      { key: 'fouls', label: 'Falli', labelEn: 'Fouls' }
    ]
  };

  // Legacy aliases
  SPORT_STAT_DEFS.subbuteo = SPORT_STAT_DEFS.calcio_tavolo;
  SPORT_STAT_DEFS.teqball = SPORT_STAT_DEFS.calcio_tavolo_curvo;

  // Period-split presets for team/timed sports
  var PERIOD_SPORTS = {
    calcio_5: { defaultMode: 'halves', modes: ['none', 'halves'], extraLabel: 'Suppl.', extraLabelEn: 'ET' },
    calcio_7: { defaultMode: 'halves', modes: ['none', 'halves'], extraLabel: 'Suppl.', extraLabelEn: 'ET' },
    calcio_11: { defaultMode: 'halves', modes: ['none', 'halves'], extraLabel: 'Suppl.', extraLabelEn: 'ET' },
    esports_calcio: { defaultMode: 'halves', modes: ['none', 'halves'], extraLabel: 'Suppl.', extraLabelEn: 'ET' },
    pallamano: { defaultMode: 'halves', modes: ['none', 'halves'], extraLabel: 'Suppl.', extraLabelEn: 'ET' },
    rugby: { defaultMode: 'halves', modes: ['none', 'halves'], extraLabel: 'Suppl.', extraLabelEn: 'ET' },
    basket: { defaultMode: 'quarters', modes: ['none', 'quarters', 'halves'], extraLabel: 'OT', extraLabelEn: 'OT' },
    basket_3v3: { defaultMode: 'none', modes: ['none', 'halves'], extraLabel: 'OT', extraLabelEn: 'OT' }
  };

  function getStatsForSport(sportId) {
    var list = SPORT_STAT_DEFS[sportId] || SPORT_STAT_DEFS.custom;
    return list.map(function(s) {
      return {
        key: s.key,
        label: lbl(s),
        labelIt: s.label,
        labelEn: s.labelEn || s.label,
        mode: s.mode || 'sum'
      };
    });
  }

  function getPeriodMeta(sportId) {
    return PERIOD_SPORTS[sportId] || null;
  }

  function buildInitialPeriodState(sportId, mode) {
    var pm = PERIOD_SPORTS[sportId];
    if (!pm || !mode || mode === 'none') return null;
    var labels = mode === 'quarters'
      ? ['Q1', 'Q2', 'Q3', 'Q4']
      : (isEn() ? ['1st Half', '2nd Half'] : ['1°T', '2°T']);
    return {
      mode: mode,
      activeIdx: 0,
      extraLabel: isEn() ? pm.extraLabelEn : pm.extraLabel,
      periods: labels.map(function(l) { return { label: l, p1: 0, p2: 0 }; })
    };
  }

  function ensurePeriodState(match) {
    if (!match || !match.periodState || !Array.isArray(match.periodState.periods)) return null;
    if (match.periodState.activeIdx == null || match.periodState.activeIdx >= match.periodState.periods.length) {
      match.periodState.activeIdx = 0;
    }
    return match.periodState;
  }

  function applyPeriodDelta(match, playerIndex, delta) {
    var ps = ensurePeriodState(match);
    if (!ps) return false;
    var cur = ps.periods[ps.activeIdx];
    if (!cur) return false;
    if (playerIndex === 1) cur.p1 = Math.max(0, (cur.p1 || 0) + delta);
    else cur.p2 = Math.max(0, (cur.p2 || 0) + delta);
    var sum1 = 0, sum2 = 0;
    ps.periods.forEach(function(p) { sum1 += (p.p1 || 0); sum2 += (p.p2 || 0); });
    match.score1 = sum1;
    match.score2 = sum2;
    return true;
  }

  function addExtraPeriod(match) {
    var ps = ensurePeriodState(match);
    if (!ps || ps.periods.length >= 8) return false;
    var base = ps.extraLabel || 'OT';
    var baseCount = ps.mode === 'quarters' ? 4 : 2;
    var extraNum = Math.max(1, ps.periods.length - baseCount + 1);
    var nextLbl = extraNum === 1 ? base : (base + extraNum);
    ps.periods.push({ label: nextLbl, p1: 0, p2: 0 });
    ps.activeIdx = ps.periods.length - 1;
    return true;
  }

  function formatPeriodsSummary(match) {
    var ps = ensurePeriodState(match);
    if (!ps) return '';
    var hasAny = ps.periods.some(function(p) { return (p.p1 || 0) > 0 || (p.p2 || 0) > 0; });
    if (!hasAny) return '';
    return ps.periods.map(function(p) {
      return p.label + ' ' + (p.p1 || 0) + '-' + (p.p2 || 0);
    }).join(' · ');
  }

  // ===== DARTS 501 / 301 PRO COUNTDOWN ENGINE =====
  function buildDartsState(startScore, legsTarget) {
    var start = startScore === 301 ? 301 : 501;
    return {
      startScore: start,
      legsTarget: legsTarget || 3,
      rem1: start,
      rem2: start,
      darts1: 0,
      darts2: 0,
      turn: 1,
      legs: [],
      lastNote: '',
      undoStack: []
    };
  }

  function pushDartsSnapshot(match) {
    if (!match || !match.dartsState) return;
    var ds = match.dartsState;
    if (!Array.isArray(ds.undoStack)) ds.undoStack = [];
    ds.undoStack.push({
      score1: match.score1 || 0,
      score2: match.score2 || 0,
      played: !!match.played,
      rem1: ds.rem1,
      rem2: ds.rem2,
      darts1: ds.darts1 || 0,
      darts2: ds.darts2 || 0,
      turn: ds.turn || 1,
      legs: JSON.parse(JSON.stringify(ds.legs || [])),
      advStats: match.advStats ? JSON.parse(JSON.stringify(match.advStats)) : null
    });
    if (ds.undoStack.length > 120) ds.undoStack.shift();
  }

  function undoDartsVisit(match) {
    if (!match || !match.dartsState || !Array.isArray(match.dartsState.undoStack) || !match.dartsState.undoStack.length) {
      return false;
    }
    var snap = match.dartsState.undoStack.pop();
    match.score1 = snap.score1;
    match.score2 = snap.score2;
    match.played = snap.played;
    match.dartsState.rem1 = snap.rem1;
    match.dartsState.rem2 = snap.rem2;
    match.dartsState.darts1 = snap.darts1;
    match.dartsState.darts2 = snap.darts2;
    match.dartsState.turn = snap.turn;
    match.dartsState.legs = snap.legs;
    match.dartsState.lastNote = '';
    if (snap.advStats) match.advStats = snap.advStats;
    return true;
  }

  function submitDartsVisit(match, playerIndex, rawPoints) {
    if (!match || !match.dartsState || match.played) return { ok: false };
    var pts = parseInt(rawPoints, 10);
    if (isNaN(pts) || pts < 0 || pts > 180) {
      return { ok: false, invalid: true };
    }
    var ds = match.dartsState;
    pushDartsSnapshot(match);
    ensureMatchStats(match);
    var sideKey = playerIndex === 1 ? 'p1' : 'p2';
    var remKey = playerIndex === 1 ? 'rem1' : 'rem2';
    var dartsKey = playerIndex === 1 ? 'darts1' : 'darts2';
    var curRem = ds[remKey];
    ds[dartsKey] = (ds[dartsKey] || 0) + 3;

    var nextRem = curRem - pts;
    if (nextRem < 0) {
      ds.turn = playerIndex === 1 ? 2 : 1;
      ds.lastNote = (playerIndex === 1 ? match.player1 : match.player2) + ' BUST (' + pts + ')';
      return { ok: true, bust: true, remaining: curRem };
    }

    if (pts === 180) {
      match.advStats[sideKey].t180 = (match.advStats[sideKey].t180 || 0) + 1;
    } else if (pts >= 100) {
      match.advStats[sideKey].ton_plus = (match.advStats[sideKey].ton_plus || 0) + 1;
    }

    if (nextRem === 0) {
      var prevMax = match.advStats[sideKey].max_checkout || 0;
      if (pts > prevMax) match.advStats[sideKey].max_checkout = pts;
      ds.legs.push({
        winner: playerIndex,
        checkout: pts,
        rem1: playerIndex === 1 ? 0 : ds.rem1,
        rem2: playerIndex === 2 ? 0 : ds.rem2
      });
      if (playerIndex === 1) match.score1 = (match.score1 || 0) + 1;
      else match.score2 = (match.score2 || 0) + 1;

      ds.rem1 = ds.startScore;
      ds.rem2 = ds.startScore;
      ds.darts1 = 0;
      ds.darts2 = 0;
      ds.turn = (ds.legs.length % 2 === 0) ? 1 : 2;
      ds.lastNote = (playerIndex === 1 ? match.player1 : match.player2) + ' Checkout ' + pts + '!';
      var matchWon = (match.score1 >= ds.legsTarget) || (match.score2 >= ds.legsTarget);
      return { ok: true, legWon: true, matchWon: matchWon, winner: playerIndex, checkout: pts };
    }

    ds[remKey] = nextRem;
    ds.turn = playerIndex === 1 ? 2 : 1;
    ds.lastNote = (playerIndex === 1 ? match.player1 : match.player2) + ' -' + pts + ' (' + nextRem + ')';
    return { ok: true, remaining: nextRem };
  }

  // ===== INTERNAL MATCH STATS HELPERS =====
  function ensureMatchStats(match) {
    if (!match) return { p1: {}, p2: {} };
    if (!match.advStats || typeof match.advStats !== 'object') {
      match.advStats = { p1: {}, p2: {} };
    }
    if (!match.advStats.p1 || typeof match.advStats.p1 !== 'object') match.advStats.p1 = {};
    if (!match.advStats.p2 || typeof match.advStats.p2 !== 'object') match.advStats.p2 = {};
    return match.advStats;
  }

  function adjustMatchStat(match, playerIndex, key, delta) {
    var st = ensureMatchStats(match);
    var side = playerIndex === 1 ? st.p1 : st.p2;
    var next = Math.max(0, (parseInt(side[key], 10) || 0) + delta);
    side[key] = next;
    return next;
  }

  function setMatchStat(match, playerIndex, key, value) {
    var st = ensureMatchStats(match);
    var side = playerIndex === 1 ? st.p1 : st.p2;
    var next = Math.max(0, parseInt(value, 10) || 0);
    side[key] = next;
    return next;
  }

  function countRecordedEvents(match) {
    if (!match || !match.advStats) return 0;
    var total = 0;
    ['p1', 'p2'].forEach(function(side) {
      var bag = match.advStats[side];
      if (!bag) return;
      Object.keys(bag).forEach(function(k) {
        var v = parseInt(bag[k], 10) || 0;
        if (v > 0) total += 1;
      });
    });
    return total;
  }

  function getMatchStatChips(match) {
    if (!match || !match.advStats) return [];
    var defs = getStatsForSport(match.sport || 'custom');
    var p1 = match.advStats.p1 || {};
    var p2 = match.advStats.p2 || {};
    var out = [];
    defs.forEach(function(d) {
      var v1 = parseInt(p1[d.key], 10) || 0;
      var v2 = parseInt(p2[d.key], 10) || 0;
      if (v1 > 0 || v2 > 0) {
        out.push({ key: d.key, label: d.label, v1: v1, v2: v2, mode: d.mode });
      }
    });
    return out;
  }

  function aggregateAdvancedStats(matches, sportId) {
    var players = {};
    var defs = sportId && sportId !== 'all' ? getStatsForSport(sportId) : null;
    var defMap = {};
    if (defs) {
      defs.forEach(function(d) { defMap[d.key] = d; });
    }
    var usedKeys = {};

    (matches || []).forEach(function(m) {
      if (!m || !m.played || !m.advStats) return;
      if (sportId && sportId !== 'all' && (m.sport || 'mini_tennis') !== sportId) return;
      var mDefs = getStatsForSport(m.sport || 'custom');
      var mDefMap = {};
      mDefs.forEach(function(d) { mDefMap[d.key] = d; });

      var t1 = (m.isAmericano && Array.isArray(m.team1)) ? m.team1 : [m.player1];
      var t2 = (m.isAmericano && Array.isArray(m.team2)) ? m.team2 : [m.player2];

      function mergeSide(names, bag) {
        if (!bag) return;
        Object.keys(bag).forEach(function(k) {
          var val = parseInt(bag[k], 10) || 0;
          if (val <= 0) return;
          var def = defMap[k] || mDefMap[k] || { key: k, label: k, mode: 'sum' };
          usedKeys[k] = def;
          names.forEach(function(nm) {
            if (!nm || nm === 'BYE' || nm === 'TBD') return;
            if (!players[nm]) players[nm] = {};
            if (def.mode === 'max') {
              players[nm][k] = Math.max(players[nm][k] || 0, val);
            } else {
              players[nm][k] = (players[nm][k] || 0) + val;
            }
          });
        });
      }
      mergeSide(t1, m.advStats.p1);
      mergeSide(t2, m.advStats.p2);
    });

    var columns = Object.keys(usedKeys).map(function(k) { return usedKeys[k]; });
    var rows = Object.keys(players).map(function(name) {
      var totals = players[name];
      var sumScore = columns.reduce(function(acc, c) { return acc + (totals[c.key] || 0); }, 0);
      return { name: name, stats: totals, total: sumScore };
    }).sort(function(a, b) { return b.total - a.total || a.name.localeCompare(b.name); });

    return { columns: columns, rows: rows };
  }

  global.TorneiAdvanced = {
    SPORT_STAT_DEFS: SPORT_STAT_DEFS,
    PERIOD_SPORTS: PERIOD_SPORTS,
    getStatsForSport: getStatsForSport,
    getPeriodMeta: getPeriodMeta,
    buildInitialPeriodState: buildInitialPeriodState,
    ensurePeriodState: ensurePeriodState,
    applyPeriodDelta: applyPeriodDelta,
    addExtraPeriod: addExtraPeriod,
    formatPeriodsSummary: formatPeriodsSummary,
    buildDartsState: buildDartsState,
    pushDartsSnapshot: pushDartsSnapshot,
    undoDartsVisit: undoDartsVisit,
    submitDartsVisit: submitDartsVisit,
    ensureMatchStats: ensureMatchStats,
    adjustMatchStat: adjustMatchStat,
    setMatchStat: setMatchStat,
    countRecordedEvents: countRecordedEvents,
    getMatchStatChips: getMatchStatChips,
    aggregateAdvancedStats: aggregateAdvancedStats
  };
})(typeof window !== 'undefined' ? window : globalThis);

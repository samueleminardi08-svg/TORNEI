/* =============================================================================
 * TORNEI Multi-Sport — Advanced Sport Rules, Real-Impact Scoring & Custom Actions
 * Congruent Real-Impact Scoring for all 37 Sports + Custom Tournament Actions +
 * Darts 501/301 Countdown + Period/Half/Quarter Split Tracking (Offline IT/EN)
 * ============================================================================= */
(function(global) {
  'use strict';

  function isEn() {
    return !!(global.TorneiI18n && global.TorneiI18n.getLang && global.TorneiI18n.getLang() === 'en');
  }

  function lbl(item) {
    return isEn() ? (item.labelEn || item.label) : item.label;
  }

  function act(key, label, labelEn, scoreDelta, target, opts) {
    opts = opts || {};
    var delta = Number(scoreDelta) || 0;
    var tgt = target || (delta !== 0 ? 'self' : 'none');
    return {
      key: key,
      label: label,
      labelEn: labelEn || label,
      scoreDelta: delta,
      target: tgt,
      isScoring: tgt !== 'none' && delta !== 0,
      isFoul: !!opts.isFoul,
      mode: opts.mode || 'sum',
      custom: !!opts.custom
    };
  }

  // Congruent real-impact actions + pure stats for every single sport in SPORTS_CATALOG
  var SPORT_STAT_DEFS = {
    mini_tennis: [
      act('aces', 'Ace', 'Ace', 1, 'self'),
      act('winners', 'Vincente', 'Winner', 1, 'self'),
      act('errors', 'Errore / Out', 'Error / Out', 1, 'opponent'),
      act('fouls_adv', 'Fallo', 'Foul', 1, 'opponent', { isFoul: true }),
      act('minibreaks', 'Mini-Break', 'Mini-Break', 0, 'none')
    ],
    tennis: [
      act('aces', 'Ace', 'Ace', 1, 'self'),
      act('winners', 'Vincente', 'Winner', 1, 'self'),
      act('double_faults', 'Doppio Fallo', 'Double Fault', 1, 'opponent', { isFoul: true }),
      act('unforced', 'Errore Gratuito', 'Unforced Error', 1, 'opponent'),
      act('breaks', 'Break', 'Break', 0, 'none')
    ],
    padel: [
      act('smashes', 'Smash / Bandeja', 'Smash / Bandeja', 1, 'self'),
      act('winners', 'Vincente', 'Winner', 1, 'self'),
      act('glass_out', 'Uscita di Vetro', 'Glass Winner', 1, 'self'),
      act('errors', 'Errore / Griglia', 'Error / Fence', 1, 'opponent'),
      act('breaks', 'Break', 'Break', 0, 'none')
    ],
    beach_tennis: [
      act('aces', 'Ace', 'Ace', 1, 'self'),
      act('smashes', 'Smash', 'Smash', 1, 'self'),
      act('winners', 'Vincente', 'Winner', 1, 'self'),
      act('errors', 'Errore / Rete', 'Error / Net', 1, 'opponent'),
      act('breaks', 'Break', 'Break', 0, 'none')
    ],
    ping_pong: [
      act('service_aces', 'Servizio Ace', 'Service Ace', 1, 'self'),
      act('smashes', 'Topspin / Smash', 'Topspin / Smash', 1, 'self'),
      act('edges', 'Spigolo / Rete', 'Edge / Net In', 1, 'self'),
      act('errors', 'Errore', 'Error', 1, 'opponent')
    ],
    badminton: [
      act('smashes', 'Smash', 'Smash', 1, 'self'),
      act('drops', 'Smorzata / Drop', 'Drop Shot', 1, 'self'),
      act('service_aces', 'Servizio Ace', 'Service Ace', 1, 'self'),
      act('errors', 'Errore / Out', 'Error / Out', 1, 'opponent')
    ],
    squash: [
      act('nicks', 'Nick / Vincente', 'Nick / Winner', 1, 'self'),
      act('drops', 'Drop Shot', 'Drop Shot', 1, 'self'),
      act('strokes', 'Stroke (+1)', 'Stroke (+1)', 1, 'self'),
      act('errors', 'Tin / Out', 'Tin / Out', 1, 'opponent'),
      act('lets', 'Let', 'Let', 0, 'none')
    ],
    pickleball: [
      act('winners', 'Vincente', 'Winner', 1, 'self'),
      act('dinks', 'Dink / Volée', 'Dink / Volley', 1, 'self'),
      act('kitchen_faults', 'Fallo Kitchen', 'Kitchen Fault', 1, 'opponent', { isFoul: true }),
      act('errors', 'Errore', 'Error', 1, 'opponent')
    ],

    calcio_5: [
      act('goals_open', 'Gol Azione', 'Open Play Goal', 1, 'self'),
      act('goals_pen', 'Gol Rigore / Lib.', 'Penalty / 10m Goal', 1, 'self'),
      act('own_goals', 'Autogol', 'Own Goal', 1, 'opponent'),
      act('shots_on', 'Tiri in Porta', 'Shots on Target', 0, 'none'),
      act('saves', 'Parate', 'Saves', 0, 'none'),
      act('yellow_cards', 'Ammonizioni', 'Yellow Cards', 0, 'none'),
      act('fouls', 'Falli', 'Fouls', 0, 'none')
    ],
    calcio_7: [
      act('goals_open', 'Gol Azione', 'Open Play Goal', 1, 'self'),
      act('goals_pen', 'Gol Rigore / Pun.', 'Penalty / Free Kick', 1, 'self'),
      act('own_goals', 'Autogol', 'Own Goal', 1, 'opponent'),
      act('shots_on', 'Tiri in Porta', 'Shots on Target', 0, 'none'),
      act('saves', 'Parate', 'Saves', 0, 'none'),
      act('yellow_cards', 'Ammonizioni', 'Yellow Cards', 0, 'none'),
      act('fouls', 'Falli', 'Fouls', 0, 'none')
    ],
    calcio_11: [
      act('goals_open', 'Gol Azione', 'Open Play Goal', 1, 'self'),
      act('goals_pen', 'Gol su Rigore', 'Penalty Goal', 1, 'self'),
      act('goals_fk', 'Gol su Punizione', 'Free Kick Goal', 1, 'self'),
      act('own_goals', 'Autogol', 'Own Goal', 1, 'opponent'),
      act('shots_on', 'Tiri in Porta', 'Shots on Target', 0, 'none'),
      act('saves', 'Parate', 'Saves', 0, 'none'),
      act('corners', 'Angoli', 'Corners', 0, 'none'),
      act('yellow_cards', 'Ammonizioni', 'Yellow Cards', 0, 'none'),
      act('red_cards', 'Espulsioni', 'Red Cards', 0, 'none')
    ],
    basket: [
      act('free_throws', 'Tiro Libero', 'Free Throw', 1, 'self'),
      act('twos', 'Canestro 2pt', '2-Pt Basket', 2, 'self'),
      act('threes', 'Tripla 3pt', '3-Pointer', 3, 'self'),
      act('rebounds', 'Rimbalzi', 'Rebounds', 0, 'none'),
      act('assists', 'Assist', 'Assists', 0, 'none'),
      act('fouls', 'Falli', 'Fouls', 0, 'none'),
      act('timeouts', 'Timeout', 'Timeouts', 0, 'none')
    ],
    basket_3v3: [
      act('ones', 'Canestro (+1)', '1-Pt Basket', 1, 'self'),
      act('arcs', 'Tiro Arco (+2)', '2-Pt Arc Shot', 2, 'self'),
      act('rebounds', 'Rimbalzi', 'Rebounds', 0, 'none'),
      act('blocks', 'Stoppate', 'Blocks', 0, 'none'),
      act('fouls', 'Falli', 'Fouls', 0, 'none')
    ],
    pallamano: [
      act('goals_open', 'Gol Azione', 'Goal', 1, 'self'),
      act('penalties_7m', 'Gol Rigore 7m', '7m Penalty Goal', 1, 'self'),
      act('saves', 'Parate', 'Saves', 0, 'none'),
      act('exclusions', 'Esclusioni 2m', '2m Suspensions', 0, 'none'),
      act('fouls', 'Falli', 'Fouls', 0, 'none')
    ],
    rugby: [
      act('tries', 'Meta', 'Try', 5, 'self'),
      act('conversions', 'Trasformazione', 'Conversion', 2, 'self'),
      act('kicks', 'Piazzato / Drop', 'Penalty / Drop', 3, 'self'),
      act('tackles', 'Placcaggi', 'Tackles', 0, 'none'),
      act('penalties', 'Falli', 'Penalties', 0, 'none'),
      act('cards', 'Cartellini', 'Cards', 0, 'none')
    ],

    pallavolo: [
      act('kills', 'Attacco / Punto', 'Kill / Point', 1, 'self'),
      act('aces', 'Ace', 'Ace', 1, 'self'),
      act('blocks', 'Muro Punto', 'Kill Block', 1, 'self'),
      act('errors', 'Errore / Invasione', 'Error / Net Fault', 1, 'opponent'),
      act('timeouts', 'Timeout', 'Timeouts', 0, 'none')
    ],
    beach_volley: [
      act('kills', 'Attacco / Pokey', 'Kill / Pokey', 1, 'self'),
      act('aces', 'Ace', 'Ace', 1, 'self'),
      act('blocks', 'Muro Punto', 'Kill Block', 1, 'self'),
      act('errors', 'Errore / Dink', 'Error / Fault', 1, 'opponent'),
      act('timeouts', 'Timeout', 'Timeouts', 0, 'none')
    ],
    footvolley: [
      act('attacks', 'Attacco / Shark', 'Attack / Shark', 1, 'self'),
      act('aces', 'Servizio Ace', 'Service Ace', 1, 'self'),
      act('errors', 'Errore / Fallo', 'Error / Fault', 1, 'opponent'),
      act('saves', 'Difese', 'Saves', 0, 'none')
    ],
    calcio_tavolo_curvo: [
      act('smashes', 'Schiacciata', 'Smash', 1, 'self'),
      act('aces', 'Servizio Ace', 'Service Ace', 1, 'self'),
      act('errors', 'Errore', 'Error', 1, 'opponent'),
      act('edges', 'Spigoli (Edge)', 'Edge Balls', 0, 'none')
    ],
    racchettoni: [
      act('smashes', 'Schiacciata', 'Smash', 1, 'self'),
      act('rallies', 'Punto Scambio', 'Rally Point', 1, 'self'),
      act('errors', 'Errore / Out', 'Error / Out', 1, 'opponent'),
      act('faults', 'Falli', 'Faults', 0, 'none')
    ],

    calciobalilla: [
      act('goals', 'Gol Regolare', 'Goal', 1, 'self'),
      act('volley_goals', 'Gol al Volo', 'Volley Goal', 1, 'self'),
      act('own_goals', 'Autogol', 'Own Goal', 1, 'opponent'),
      act('saves', 'Parate', 'Saves', 0, 'none'),
      act('fouls', 'Girelli / Falli', 'Spins / Fouls', 0, 'none')
    ],
    freccette: [
      act('t180', '180s', '180s', 0, 'none'),
      act('ton_plus', '100+ (Ton)', '100+ (Tons)', 0, 'none'),
      act('max_checkout', 'Checkout Max', 'High Checkout', 0, 'none', { mode: 'max' }),
      act('bullseye', 'Bullseye', 'Bullseyes', 0, 'none')
    ],
    biliardo: [
      act('frame_win', 'Frame / Chiusura', 'Frame / Run-Out', 1, 'self'),
      act('runouts', 'Serie Chiusa', 'Run-Out', 1, 'self'),
      act('eight_foul_opp', 'Fallo su 8 (Avv.)', '8-Ball Foul (Opp.)', 1, 'opponent'),
      act('balls_potted', 'Palle in Buca', 'Balls Potted', 0, 'none'),
      act('fouls', 'Falli', 'Fouls', 0, 'none'),
      act('missed_shots', 'Tiri a Vuoto', 'Missed Shots', 0, 'none')
    ],
    bocce: [
      act('accosti', 'Punto Accosto', 'Point Draw', 1, 'self'),
      act('bocciate', 'Punto Bocciata', 'Hit Point', 1, 'self'),
      act('bonus2', 'Mano Doppia (+2)', 'Double Point (+2)', 2, 'self'),
      act('pallino', 'Pallini Colpiti', 'Pallino Hits', 0, 'none'),
      act('fouls', 'Falli', 'Fouls', 0, 'none')
    ],
    bowling: [
      act('strikes', 'Strike (+10)', 'Strike (+10)', 10, 'self'),
      act('spares', 'Spare (+10)', 'Spare (+10)', 10, 'self'),
      act('pins', 'Birilli (+1)', 'Pins (+1)', 1, 'self'),
      act('splits', 'Split', 'Splits', 0, 'none'),
      act('gutters', 'Gutter / Falli', 'Gutters / Fouls', 0, 'none')
    ],
    air_hockey: [
      act('goals', 'Gol Diretto', 'Direct Goal', 1, 'self'),
      act('bank_goals', 'Gol di Sponda', 'Bank Goal', 1, 'self'),
      act('own_goals', 'Autogol', 'Own Goal', 1, 'opponent'),
      act('saves', 'Parate', 'Saves', 0, 'none'),
      act('fouls', 'Falli', 'Fouls', 0, 'none')
    ],
    cornhole: [
      act('in_hole', 'In Buca (+3)', 'In Hole (+3)', 3, 'self'),
      act('airmail', 'Airmail (+3)', 'Airmail (+3)', 3, 'self'),
      act('on_board', 'Sul Tavolo (+1)', 'On Board (+1)', 1, 'self'),
      act('fouls', 'Falli Linea', 'Line Fouls', 0, 'none')
    ],

    scacchi: [
      act('win_pt', 'Vittoria / Punto', 'Win / Point', 1, 'self'),
      act('captures', 'Pezzi Catturati', 'Pieces Captured', 0, 'none'),
      act('checks', 'Scacchi', 'Checks', 0, 'none'),
      act('blunders', 'Blunder', 'Blunders', 0, 'none')
    ],
    dama: [
      act('win_pt', 'Vittoria / Punto', 'Win / Point', 1, 'self'),
      act('captures', 'Pedine Mangiate', 'Captures', 0, 'none'),
      act('kings', 'Dame Fatte', 'Kings Crowned', 0, 'none'),
      act('multi_jumps', 'Prese Multiple', 'Multi-Jumps', 0, 'none')
    ],
    carte: [
      act('hands_won', 'Mano / Punto (+1)', 'Hand / Trick (+1)', 1, 'self'),
      act('bonuses', 'Bonus / Scopa (+5)', 'Bonus (+5)', 5, 'self'),
      act('penalties', 'Penalità (-1)', 'Penalty (-1)', -1, 'self')
    ],
    giochi_tavolo: [
      act('points_plus', 'Punto (+1)', 'Point (+1)', 1, 'self'),
      act('bonus_pts', 'Bonus Obiettivo (+3)', 'Objective Bonus (+3)', 3, 'self'),
      act('penalties', 'Penalità (-1)', 'Penalty (-1)', -1, 'self')
    ],
    calcio_tavolo: [
      act('goals', 'Gol', 'Goal', 1, 'self'),
      act('shots_on', 'Tiri in Porta', 'Shots on Target', 0, 'none'),
      act('saves', 'Parate', 'Saves', 0, 'none'),
      act('fouls', 'Falli Schicchera', 'Flick Fouls', 0, 'none')
    ],

    esports_calcio: [
      act('goals_open', 'Gol Azione', 'Goal', 1, 'self'),
      act('goals_pen', 'Gol Rigore / Pun.', 'Penalty / FK', 1, 'self'),
      act('own_goals', 'Autogol', 'Own Goal', 1, 'opponent'),
      act('shots_on', 'Tiri in Porta', 'Shots on Target', 0, 'none'),
      act('saves', 'Parate', 'Saves', 0, 'none'),
      act('yellow_cards', 'Ammonizioni', 'Yellow Cards', 0, 'none')
    ],
    esports_racing: [
      act('race_win', 'Vittoria / Punto (+1)', 'Race Point (+1)', 1, 'self'),
      act('best_laps', 'Giro Veloce (+2)', 'Fastest Lap (+2)', 2, 'self'),
      act('penalties', 'Penalità Taglio (-1)', 'Track Penalty (-1)', -1, 'self'),
      act('overtakes', 'Sorpassi', 'Overtakes', 0, 'none')
    ],
    esports_fighting: [
      act('round_win', 'Round Vinto', 'Round Won', 1, 'self'),
      act('ko_finishes', 'KO Speciale (+1)', 'Special KO (+1)', 1, 'self'),
      act('perfects', 'Perfect Round', 'Perfect Rounds', 0, 'none'),
      act('combos', 'Super / Combo', 'Supers / Combos', 0, 'none')
    ],
    esports_fps: [
      act('round_win', 'Round Vinto', 'Round Won', 1, 'self'),
      act('kills', 'Kill', 'Kills', 0, 'none'),
      act('headshots', 'Headshot', 'Headshots', 0, 'none'),
      act('assists', 'Assist', 'Assists', 0, 'none'),
      act('deaths', 'Morti', 'Deaths', 0, 'none')
    ],

    custom: [
      act('actions', 'Punto Azione (+1)', 'Key Play (+1)', 1, 'self'),
      act('bonuses', 'Bonus (+2)', 'Bonus (+2)', 2, 'self'),
      act('errors', 'Errore / Fallo (+1 Avv.)', 'Error (+1 Opp.)', 1, 'opponent'),
      act('notes_stat', 'Evento / Stat', 'Match Event', 0, 'none')
    ]
  };

  // Legacy aliases
  SPORT_STAT_DEFS.subbuteo = SPORT_STAT_DEFS.calcio_tavolo;
  SPORT_STAT_DEFS.teqball = SPORT_STAT_DEFS.calcio_tavolo_curvo;

  // Free-point mode actions for Darts when countdown (501/301) is disabled
  var DARTS_FREE_DEFS = [
    act('point1', 'Punto (+1)', 'Point (+1)', 1, 'self'),
    act('bull50', 'Bullseye (+50)', 'Bullseye (+50)', 50, 'self'),
    act('t20_60', 'Triplo 20 (+60)', 'Treble 20 (+60)', 60, 'self'),
    act('t180', '180s', '180s', 0, 'none'),
    act('ton_plus', '100+ (Ton)', '100+ (Tons)', 0, 'none')
  ];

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

  function normalizeCustomAdvActions(list) {
    if (!Array.isArray(list)) return [];
    var seen = {};
    var out = [];
    list.forEach(function(item) {
      if (!item || typeof item !== 'object') return;
      var label = String(item.label || '').trim().slice(0, 32);
      if (!label) return;
      var rawKey = String(item.key || ('custom_' + label.toLowerCase().replace(/[^a-z0-9]+/g, '_'))).slice(0, 40);
      if (!rawKey || seen[rawKey]) return;
      seen[rawKey] = true;
      var tgt = item.target === 'opponent' ? 'opponent' : (item.target === 'none' ? 'none' : 'self');
      var delta = tgt === 'none' ? 0 : (parseInt(item.scoreDelta, 10) || 0);
      if (tgt !== 'none' && delta === 0) tgt = 'none';
      out.push(act(rawKey, label, item.labelEn || label, delta, tgt, { custom: true }));
    });
    return out;
  }

  function getStatsForSport(sportId, sportConfig) {
    var list;
    if (sportId === 'freccette' && sportConfig && sportConfig.dartsMode === 'free') {
      list = DARTS_FREE_DEFS;
    } else {
      list = SPORT_STAT_DEFS[sportId] || SPORT_STAT_DEFS.custom;
    }
    var out = list.map(function(s) {
      return {
        key: s.key,
        label: lbl(s),
        labelIt: s.label,
        labelEn: s.labelEn || s.label,
        scoreDelta: s.scoreDelta || 0,
        target: s.target || 'none',
        isScoring: !!s.isScoring,
        isFoul: !!s.isFoul,
        mode: s.mode || 'sum',
        custom: !!s.custom
      };
    });
    if (sportConfig && Array.isArray(sportConfig.customAdvActions)) {
      var seen = {};
      out.forEach(function(d) { seen[d.key] = true; });
      normalizeCustomAdvActions(sportConfig.customAdvActions).forEach(function(c) {
        if (!seen[c.key]) {
          seen[c.key] = true;
          out.push(c);
        }
      });
    }
    return out;
  }

  function getCombinedStatsForSport(sportId, sportConfig) {
    var all = getStatsForSport(sportId, sportConfig);
    return {
      scoring: all.filter(function(d) { return d.isScoring; }),
      events: all.filter(function(d) { return !d.isScoring; }),
      all: all
    };
  }

  function formatActionBadge(def) {
    if (!def || !def.isScoring || !def.scoreDelta) return '';
    var d = def.scoreDelta;
    if (def.target === 'opponent') {
      return '+' + Math.abs(d) + (isEn() ? ' opp.' : ' avv.');
    }
    return (d > 0 ? '+' : '') + d;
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
    if (!match) return { p1: {}, p2: {}, labels: {} };
    if (!match.advStats || typeof match.advStats !== 'object') {
      match.advStats = { p1: {}, p2: {} };
    }
    if (!match.advStats.p1 || typeof match.advStats.p1 !== 'object') match.advStats.p1 = {};
    if (!match.advStats.p2 || typeof match.advStats.p2 !== 'object') match.advStats.p2 = {};
    return match.advStats;
  }

  function adjustMatchStat(match, playerIndex, key, delta, label) {
    var st = ensureMatchStats(match);
    var side = playerIndex === 1 ? st.p1 : st.p2;
    var next = Math.max(0, (parseInt(side[key], 10) || 0) + delta);
    side[key] = next;
    if (label) {
      if (!st.labels || typeof st.labels !== 'object') st.labels = {};
      st.labels[key] = String(label);
    }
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

  function getMatchStatChips(match, sportConfig) {
    if (!match || !match.advStats) return [];
    var cfg = sportConfig || match.sportConfig || null;
    var defs = getStatsForSport(match.sport || 'custom', cfg);
    var seen = {};
    var defMap = {};
    defs.forEach(function(d) { defMap[d.key] = d; });
    var p1 = match.advStats.p1 || {};
    var p2 = match.advStats.p2 || {};
    var labelsMap = match.advStats.labels || {};
    var out = [];

    defs.forEach(function(d) {
      seen[d.key] = true;
      var v1 = parseInt(p1[d.key], 10) || 0;
      var v2 = parseInt(p2[d.key], 10) || 0;
      if (v1 > 0 || v2 > 0) {
        out.push({ key: d.key, label: d.label, v1: v1, v2: v2, mode: d.mode, isScoring: !!d.isScoring, scoreDelta: d.scoreDelta || 0, target: d.target || 'none' });
      }
    });

    // Include any custom keys recorded in this match even if sportConfig was altered later
    Object.keys(p1).concat(Object.keys(p2)).forEach(function(k) {
      if (seen[k]) return;
      seen[k] = true;
      var v1 = parseInt(p1[k], 10) || 0;
      var v2 = parseInt(p2[k], 10) || 0;
      if (v1 > 0 || v2 > 0) {
        var fallLbl = labelsMap[k] || String(k).replace(/^custom_/, '').replace(/_/g, ' ');
        out.push({ key: k, label: fallLbl, v1: v1, v2: v2, mode: 'sum', isScoring: false, scoreDelta: 0, target: 'none' });
      }
    });
    return out;
  }

  function aggregateAdvancedStats(matches, sportId, sportConfig) {
    var players = {};
    var defs = sportId && sportId !== 'all' ? getStatsForSport(sportId, sportConfig) : null;
    var defMap = {};
    if (defs) {
      defs.forEach(function(d) { defMap[d.key] = d; });
    }
    var usedKeys = {};

    (matches || []).forEach(function(m) {
      if (!m || !m.played || m.isByeAuto || !m.advStats) return;
      if (sportId && sportId !== 'all' && (m.sport || 'mini_tennis') !== sportId) return;
      var mDefs = getStatsForSport(m.sport || 'custom', m.sportConfig || sportConfig);
      var mDefMap = {};
      mDefs.forEach(function(d) { mDefMap[d.key] = d; });
      var labelsMap = m.advStats.labels || {};

      var t1 = (m.isAmericano && Array.isArray(m.team1)) ? m.team1 : [m.player1];
      var t2 = (m.isAmericano && Array.isArray(m.team2)) ? m.team2 : [m.player2];

      function mergeSide(names, bag) {
        if (!bag) return;
        Object.keys(bag).forEach(function(k) {
          var val = parseInt(bag[k], 10) || 0;
          if (val <= 0) return;
          var def = defMap[k] || mDefMap[k] || {
            key: k,
            label: labelsMap[k] || String(k).replace(/^custom_/, '').replace(/_/g, ' '),
            mode: 'sum',
            isScoring: false
          };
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
    getCombinedStatsForSport: getCombinedStatsForSport,
    normalizeCustomAdvActions: normalizeCustomAdvActions,
    formatActionBadge: formatActionBadge,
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

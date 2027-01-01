/* =============================================================================
 * TORNEI Multi-Sport — Symmetric Random Knockout Bracket Engine (4 / 8 / 16 / 32)
 * Balanced BYE placement, Fisher-Yates shuffle, 3rd/4th place support,
 * Symmetric Left <-> Center Final <-> Right visual renderer + High-Res PNG Export
 * ============================================================================= */
(function(global) {
  'use strict';

  function isEn() {
    return !!(global.TorneiI18n && global.TorneiI18n.getLang && global.TorneiI18n.getLang() === 'en');
  }

  function t(key, fb) {
    if (global.TorneiI18n && typeof global.TorneiI18n.t === 'function') return global.TorneiI18n.t(key);
    return fb || key;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffleArray(arr) {
    var out = (arr || []).slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function computeBracketSize(count) {
    if (count <= 2) return 2;
    if (count <= 4) return 4;
    if (count <= 8) return 8;
    if (count <= 16) return 16;
    return 32;
  }

  // Recursive standard tournament seed slot ordering:
  // Keeps BYEs evenly distributed across Left & Right halves and never pairs BYE vs BYE.
  function buildSeedSlotOrder(size) {
    var order = [0, 1];
    while (order.length < size) {
      var nextSize = order.length * 2;
      var expanded = [];
      for (var i = 0; i < order.length; i++) {
        expanded.push(order[i]);
        expanded.push(nextSize - 1 - order[i]);
      }
      order = expanded;
    }
    return order;
  }

  function getStageMeta(roundsFromFinal) {
    var en = isEn();
    if (roundsFromFinal === 0) return { code: 'F', label: en ? 'Final' : 'Finale' };
    if (roundsFromFinal === 1) return { code: 'SF', label: en ? 'Semifinals' : 'Semifinali' };
    if (roundsFromFinal === 2) return { code: 'QF', label: en ? 'Quarterfinals' : 'Quarti' };
    if (roundsFromFinal === 3) return { code: 'R16', label: en ? 'Round of 16' : 'Ottavi' };
    return { code: 'R32', label: en ? 'Round of 32' : 'Sedicesimi' };
  }

  function buildFirstRoundPreview(players) {
    var list = (players || []).slice(0, 32);
    var size = computeBracketSize(list.length);
    var seeds = list.slice();
    while (seeds.length < size) seeds.push('BYE');
    var slotOrder = buildSeedSlotOrder(size);
    var ordered = slotOrder.map(function(idx) { return seeds[idx]; });
    var pairs = [];
    for (var i = 0; i < ordered.length; i += 2) {
      pairs.push({
        p1: ordered[i],
        p2: ordered[i + 1],
        side: i < ordered.length / 2 ? 'L' : 'R'
      });
    }
    return { size: size, pairs: pairs };
  }

  function generateBracketMatches(players, createMatchFn, opts) {
    opts = opts || {};
    var startId = opts.startId || 1;
    var startRound = opts.startRound || 1;
    var randomOrder = !!opts.randomOrder;
    var includeThirdPlace = !!opts.thirdPlaceMatch;
    var preShuffled = Array.isArray(opts.preShuffled) ? opts.preShuffled : null;

    var baseList = preShuffled && preShuffled.length === players.length
      ? preShuffled.slice(0, 32)
      : (randomOrder ? shuffleArray(players.slice(0, 32)) : players.slice(0, 32));

    var size = computeBracketSize(baseList.length);
    var totalRounds = Math.round(Math.log(size) / Math.log(2));
    var seeds = baseList.slice();
    while (seeds.length < size) seeds.push('BYE');

    var slotOrder = buildSeedSlotOrder(size);
    var ordered = slotOrder.map(function(idx) { return seeds[idx]; });

    var id = startId;
    var roundMatchIds = [];
    for (var r = 0; r < totalRounds; r++) {
      var count = size / Math.pow(2, r + 1);
      var ids = [];
      for (var i = 0; i < count; i++) ids.push(id++);
      roundMatchIds.push(ids);
    }

    var thirdPlaceId = (includeThirdPlace && size >= 4 && totalRounds >= 2) ? id++ : null;
    var matches = [];

    for (var r2 = 0; r2 < totalRounds; r2++) {
      var ids2 = roundMatchIds[r2];
      var nextIds = roundMatchIds[r2 + 1] || null;
      var roundsFromFinal = totalRounds - 1 - r2;
      var meta = getStageMeta(roundsFromFinal);
      var isSemifinal = roundsFromFinal === 1;

      for (var j = 0; j < ids2.length; j++) {
        var p1 = r2 === 0 ? ordered[j * 2] : 'TBD';
        var p2 = r2 === 0 ? ordered[j * 2 + 1] : 'TBD';
        var nextMatchId = nextIds ? nextIds[Math.floor(j / 2)] : null;
        var nextSlot = nextIds ? ((j % 2 === 0) ? 1 : 2) : null;
        var side = roundsFromFinal === 0 ? 'C' : (j < ids2.length / 2 ? 'L' : 'R');

        var extra = {
          stage: meta.code,
          stageLabel: meta.label,
          isKnockout: true,
          nextMatchId: nextMatchId,
          nextSlot: nextSlot,
          bracketSize: size,
          bracketRound: r2,
          bracketPos: j,
          bracketSide: side
        };
        if (isSemifinal && thirdPlaceId != null) {
          extra.loserNextMatchId = thirdPlaceId;
          extra.loserNextSlot = j === 0 ? 1 : 2;
        }
        matches.push(createMatchFn(ids2[j], startRound + r2, p1, p2, extra));
      }
    }

    if (thirdPlaceId != null) {
      matches.push(createMatchFn(thirdPlaceId, startRound + totalRounds - 1, 'TBD', 'TBD', {
        stage: '3P',
        stageLabel: t('bracket_third_place', 'Finale 3°/4°'),
        isKnockout: true,
        isThirdPlace: true,
        nextMatchId: null,
        nextSlot: null,
        bracketSize: size,
        bracketRound: totalRounds - 1,
        bracketPos: 1,
        bracketSide: 'C'
      }));
    }

    // Auto-advance Round 1 BYE slots while keeping structural nodes intact for symmetric display
    matches.forEach(function(m) {
      if (m.bracketRound === 0 && (m.player1 === 'BYE' || m.player2 === 'BYE')) {
        var adv = m.player1 === 'BYE' ? m.player2 : m.player1;
        m.isByeAuto = true;
        m.played = true;
        m.score1 = m.player1 === 'BYE' ? 0 : 1;
        m.score2 = m.player2 === 'BYE' ? 0 : 1;
        if (m.nextMatchId && adv && adv !== 'BYE') {
          var nm = matches.find(function(x) { return x.id === m.nextMatchId; });
          if (nm) {
            if (m.nextSlot === 1) nm.player1 = adv;
            else nm.player2 = adv;
          }
        }
      }
    });

    return { matches: matches, roundByes: {}, bracketSize: size, drawOrder: baseList };
  }

  function propagateBracketOutcome(matches, match) {
    if (!match || !match.isKnockout || !Array.isArray(matches)) return;
    var winner = (match.played && !match.isByeAuto)
      ? (match.score1 > match.score2 ? match.player1 : match.player2)
      : (match.isByeAuto ? (match.player1 === 'BYE' ? match.player2 : match.player1) : 'TBD');
    var loser = (match.played && !match.isByeAuto)
      ? (match.score1 > match.score2 ? match.player2 : match.player1)
      : 'TBD';

    if (match.nextMatchId) {
      var nextM = matches.find(function(x) { return x.id === match.nextMatchId; });
      if (nextM && !nextM.played) {
        if (match.nextSlot === 1) nextM.player1 = winner;
        else nextM.player2 = winner;
      }
    }
    if (match.loserNextMatchId) {
      var thirdM = matches.find(function(x) { return x.id === match.loserNextMatchId; });
      if (thirdM && !thirdM.played) {
        if (match.loserNextSlot === 1) thirdM.player1 = loser;
        else thirdM.player2 = loser;
      }
    }
  }

  // ===== SYMMETRIC GEOMETRY LAYOUT ENGINE (LEFT <-> CENTER FINAL <-> RIGHT) =====
  function computeSymmetricLayout(koMatches) {
    var list = (koMatches || []).filter(function(m) { return m && m.isKnockout; });
    if (!list.length) return null;

    var finalMatch = list.find(function(m) { return m.stage === 'F' && !m.isThirdPlace; }) || list[list.length - 1];
    var thirdMatch = list.find(function(m) { return m.isThirdPlace || m.stage === '3P'; }) || null;
    var mainMatches = list.filter(function(m) { return !m.isThirdPlace && m.stage !== '3P'; });

    // Infer bracketRound / bracketSide cleanly even for legacy saved KO tournaments
    var minR = mainMatches.reduce(function(acc, m) {
      var r = m.bracketRound != null ? m.bracketRound : (m.round || 1);
      return Math.min(acc, r);
    }, 999);
    var maxR = mainMatches.reduce(function(acc, m) {
      var r = m.bracketRound != null ? m.bracketRound : (m.round || 1);
      return Math.max(acc, r);
    }, 0);

    var byRound = {};
    mainMatches.forEach(function(m) {
      var r = (m.bracketRound != null ? m.bracketRound : (m.round || 1)) - minR;
      if (!byRound[r]) byRound[r] = [];
      byRound[r].push(m);
    });

    var numWingRounds = maxR - minR; // 0 for direct Final, 1 for 4-bracket, 2 for 8, 3 for 16, 4 for 32
    var CARD_W = 148;
    var CARD_H = 54;
    var GAP_Y = 12;
    var COL_GAP = 24;
    var PAD_X = 16;
    var HEADER_H = 30;
    var PAD_BOTTOM = 22;

    var nodes = [];
    var nodeById = {};
    var headers = [];

    // Direct 2-player Final only
    if (numWingRounds <= 0) {
      var cw = CARD_W + 40;
      var totalW = cw + PAD_X * 2;
      var finalY = HEADER_H + 54;
      var totalH = finalY + CARD_H + 34;
      var nFinal = { m: finalMatch, x: PAD_X + 20, y: finalY, w: CARD_W, h: CARD_H, side: 'C' };
      nodes.push(nFinal);
      nodeById[finalMatch.id] = nFinal;
      headers.push({ x: nFinal.x, w: CARD_W, label: finalMatch.stageLabel || t('bracket_final', 'Finale') });
      return {
        width: totalW,
        height: totalH,
        nodes: nodes,
        lines: [],
        headers: headers,
        championBox: { x: nFinal.x, y: HEADER_H + 4, w: CARD_W, h: 38 },
        finalMatch: finalMatch,
        thirdMatch: null
      };
    }

    // Build Left & Right wing columns
    var leftCols = [];
    var rightCols = [];
    var r0List = (byRound[0] || []).slice().sort(function(a, b) {
      return (a.bracketPos != null ? a.bracketPos : a.id) - (b.bracketPos != null ? b.bracketPos : b.id);
    });

    var inferredSize = finalMatch.bracketSize || Math.pow(2, numWingRounds + 1);
    var r0Half = Math.max(1, Math.round(inferredSize / 4));

    for (var r = 0; r < numWingRounds; r++) {
      var rMatches = (byRound[r] || []).slice().sort(function(a, b) {
        return (a.bracketPos != null ? a.bracketPos : a.id) - (b.bracketPos != null ? b.bracketPos : b.id);
      });
      var lArr = [];
      var rArr = [];
      rMatches.forEach(function(m, idx) {
        var side = m.bracketSide;
        if (!side) side = idx < Math.ceil(rMatches.length / 2) ? 'L' : 'R';
        if (side === 'R') rArr.push(m);
        else lArr.push(m);
      });
      leftCols.push(lArr);
      rightCols.push(rArr);
    }

    var maxLeafSlots = Math.max(
      r0Half,
      leftCols[0] ? leftCols[0].length : 1,
      rightCols[0] ? rightCols[0].length : 1
    );
    var wingHeight = maxLeafSlots * CARD_H + Math.max(0, maxLeafSlots - 1) * GAP_Y;
    var centerX = PAD_X + numWingRounds * (CARD_W + COL_GAP);
    var totalWidth = PAD_X * 2 + (numWingRounds * 2 + 1) * CARD_W + (numWingRounds * 2) * COL_GAP;

    function yForSlot(roundIdx, localIdx) {
      var span = Math.pow(2, roundIdx);
      var firstLeaf = localIdx * span;
      var lastLeaf = firstLeaf + span - 1;
      var yTop = HEADER_H + firstLeaf * (CARD_H + GAP_Y);
      var yBot = HEADER_H + lastLeaf * (CARD_H + GAP_Y);
      return (yTop + yBot) / 2;
    }

    // Place Left Wing (r = 0..numWingRounds-1, left to right)
    for (var rl = 0; rl < numWingRounds; rl++) {
      var colX = PAD_X + rl * (CARD_W + COL_GAP);
      var stageMetaL = getStageMeta(numWingRounds - rl);
      headers.push({ x: colX, w: CARD_W, label: stageMetaL.label });
      var colCountL = Math.max(1, maxLeafSlots / Math.pow(2, rl));
      leftCols[rl].forEach(function(m, idx) {
        var localPos = (m.bracketPos != null && m.bracketPos < colCountL) ? m.bracketPos : idx;
        var node = { m: m, x: colX, y: yForSlot(rl, localPos), w: CARD_W, h: CARD_H, side: 'L' };
        nodes.push(node);
        nodeById[m.id] = node;
      });
    }

    // Place Right Wing (r = 0..numWingRounds-1, right to left)
    for (var rr = 0; rr < numWingRounds; rr++) {
      var colXR = centerX + (numWingRounds - rr) * (CARD_W + COL_GAP);
      var stageMetaR = getStageMeta(numWingRounds - rr);
      headers.push({ x: colXR, w: CARD_W, label: stageMetaR.label });
      var colCountR = Math.max(1, maxLeafSlots / Math.pow(2, rr));
      rightCols[rr].forEach(function(m, idx) {
        var localPos = (m.bracketPos != null && m.bracketPos >= colCountR) ? (m.bracketPos - colCountR) : idx;
        var node = { m: m, x: colXR, y: yForSlot(rr, localPos), w: CARD_W, h: CARD_H, side: 'R' };
        nodes.push(node);
        nodeById[m.id] = node;
      });
    }

    // Place Center Final + Champion Box + Optional 3rd Place Match
    headers.push({ x: centerX, w: CARD_W, label: finalMatch.stageLabel || t('bracket_final', 'Finale') });
    var finalYPos = Math.max(HEADER_H + 48, HEADER_H + (wingHeight - CARD_H) / 2);
    var centerNode = { m: finalMatch, x: centerX, y: finalYPos, w: CARD_W, h: CARD_H, side: 'C' };
    nodes.push(centerNode);
    nodeById[finalMatch.id] = centerNode;

    var champBox = { x: centerX, y: Math.max(HEADER_H + 2, finalYPos - 50), w: CARD_W, h: 38 };
    var totalHeight = HEADER_H + wingHeight + PAD_BOTTOM;

    if (thirdMatch) {
      var tpY = finalYPos + CARD_H + 24;
      var tpNode = { m: thirdMatch, x: centerX, y: tpY, w: CARD_W, h: CARD_H, side: 'C', isThirdPlace: true };
      nodes.push(tpNode);
      nodeById[thirdMatch.id] = tpNode;
      totalHeight = Math.max(totalHeight, tpY + CARD_H + PAD_BOTTOM);
    }

    // Compute orthogonal elbow SVG connector paths
    var lines = [];
    nodes.forEach(function(nd) {
      var m = nd.m;
      if (!m || !m.nextMatchId || m.isThirdPlace) return;
      var target = nodeById[m.nextMatchId];
      if (!target) return;
      var active = !!m.played;
      var x1, y1, x2, y2, midX;
      y1 = nd.y + nd.h / 2;
      y2 = target.y + target.h / 2;

      if (nd.side === 'L') {
        x1 = nd.x + nd.w;
        x2 = target.x;
        midX = (x1 + x2) / 2;
      } else if (nd.side === 'R') {
        x1 = nd.x;
        x2 = target.x + target.w;
        midX = (x1 + x2) / 2;
      } else {
        return;
      }
      lines.push({
        d: 'M ' + x1 + ' ' + y1 + ' H ' + midX + ' V ' + y2 + ' H ' + x2,
        x1: x1, y1: y1, midX: midX, x2: x2, y2: y2,
        active: active
      });
    });

    return {
      width: totalWidth,
      height: totalHeight,
      nodes: nodes,
      lines: lines,
      headers: headers,
      championBox: champBox,
      finalMatch: finalMatch,
      thirdMatch: thirdMatch
    };
  }

  function renderSymmetricBracketHtml(koMatches, opts) {
    opts = opts || {};
    var layout = computeSymmetricLayout(koMatches);
    if (!layout) return '';

    var scopeId = opts.scopeId || 'main';
    var zoom = Number(opts.zoom || 1);
    var interactive = opts.interactive !== false;
    var showToolbar = opts.showToolbar !== false;
    var historyId = opts.historyId != null ? opts.historyId : null;
    var isFs = !!opts.fullscreen;
    var pct = Math.round(zoom * 100);

    var finalM = layout.finalMatch;
    var champName = (finalM && finalM.played && !finalM.isByeAuto)
      ? (finalM.score1 > finalM.score2 ? finalM.player1 : finalM.player2)
      : null;

    var svgPaths = layout.lines.map(function(ln) {
      return '<path d="' + ln.d + '" class="brk-line ' + (ln.active ? 'brk-line-active' : '') + '" />';
    }).join('');

    var headersHtml = layout.headers.map(function(h) {
      return '<div class="brk-col-title" style="left:' + h.x + 'px;width:' + h.w + 'px;">' + esc(h.label) + '</div>';
    }).join('');

    var champHtml = '<div class="brk-champ-box ' + (champName ? 'has-champ' : '') + '" style="left:' + layout.championBox.x + 'px;top:' + layout.championBox.y + 'px;width:' + layout.championBox.w + 'px;height:' + layout.championBox.h + 'px;">'
      + '<span class="brk-champ-lbl">' + esc(t('bracket_champion', 'Campione')) + '</span>'
      + '<strong class="brk-champ-name">' + esc(champName || '—') + '</strong>'
      + '</div>';

    var nodesHtml = layout.nodes.map(function(nd) {
      var m = nd.m;
      var isBye = !!m.isByeAuto;
      var isFinal = m.stage === 'F' && !m.isThirdPlace;
      var is3P = !!nd.isThirdPlace;
      var clickable = interactive && !isBye && m.player1 !== 'TBD' && m.player2 !== 'TBD';
      var w1 = m.played && ((isBye && m.player1 !== 'BYE') || (!isBye && m.score1 > m.score2));
      var w2 = m.played && ((isBye && m.player2 !== 'BYE') || (!isBye && m.score2 > m.score1));
      var s1Txt = isBye ? (m.player1 === 'BYE' ? '' : '✓') : (m.played ? String(m.score1) : '-');
      var s2Txt = isBye ? (m.player2 === 'BYE' ? '' : '✓') : (m.played ? String(m.score2) : '-');
      var cls = 'brk-node'
        + (m.played && !isBye ? ' is-done' : '')
        + (isBye ? ' is-bye' : '')
        + (isFinal ? ' is-final' : '')
        + (is3P ? ' is-third' : '')
        + (clickable ? ' is-clickable' : '');
      var clickAttr = clickable ? ' onclick="app.openBracketMatch(' + m.id + ')" role="button" tabindex="0"' : '';
      var tagTop = is3P ? '<div class="brk-mini-badge">' + esc(t('bracket_third_place', 'Finale 3°/4°')) + '</div>' : '';

      return '<div class="' + cls + '" style="left:' + nd.x + 'px;top:' + nd.y + 'px;width:' + nd.w + 'px;height:' + nd.h + 'px;"' + clickAttr + '>'
        + tagTop
        + '<div class="brk-slot ' + (w1 ? 'is-win' : '') + (m.player1 === 'BYE' || m.player1 === 'TBD' ? ' is-muted' : '') + '">'
        + '<span class="brk-p-name">' + esc(m.player1) + '</span>'
        + '<span class="brk-p-score">' + esc(s1Txt) + '</span>'
        + '</div>'
        + '<div class="brk-slot ' + (w2 ? 'is-win' : '') + (m.player2 === 'BYE' || m.player2 === 'TBD' ? ' is-muted' : '') + '">'
        + '<span class="brk-p-name">' + esc(m.player2) + '</span>'
        + '<span class="brk-p-score">' + esc(s2Txt) + '</span>'
        + '</div>'
        + '</div>';
    }).join('');

    var scaledW = Math.round(layout.width * zoom);
    var scaledH = Math.round(layout.height * zoom);
    var hArg = historyId != null ? String(historyId) : 'null';

    var toolbarHtml = showToolbar
      ? '<div class="brk-toolbar">'
        + '<div class="brk-zoom-group">'
        + '<button type="button" class="btn-secondary brk-tb-btn" onclick="app.zoomBracket(\'' + esc(scopeId) + '\',-0.15)" aria-label="Zoom out">&minus;</button>'
        + '<span class="brk-zoom-val" id="brkZoomVal_' + esc(scopeId) + '">' + pct + '%</span>'
        + '<button type="button" class="btn-secondary brk-tb-btn" onclick="app.zoomBracket(\'' + esc(scopeId) + '\',0.15)" aria-label="Zoom in">+</button>'
        + '<button type="button" class="btn-secondary brk-tb-btn" onclick="app.fitBracket(\'' + esc(scopeId) + '\',' + layout.width + ')">' + esc(t('bracket_fit', 'Adatta')) + '</button>'
        + '</div>'
        + '<div class="brk-action-group">'
        + '<button type="button" class="btn-secondary brk-tb-btn" onclick="app.shareBracketCard(' + hArg + ')">PNG</button>'
        + (!isFs ? '<button type="button" class="btn-secondary brk-tb-btn" onclick="app.openBracketFullscreen(' + hArg + ')">' + esc(t('bracket_fullscreen', 'Schermo Intero')) + '</button>' : '')
        + '</div>'
        + '</div>'
      : '';

    return toolbarHtml
      + '<div class="brk-viewport ' + (isFs ? 'brk-viewport-fs' : '') + '" id="brkViewport_' + esc(scopeId) + '" data-nat-w="' + layout.width + '" data-nat-h="' + layout.height + '">'
      + '<div class="brk-sizer" id="brkSizer_' + esc(scopeId) + '" style="width:' + scaledW + 'px;height:' + scaledH + 'px;">'
      + '<div class="brk-stage" id="brkStage_' + esc(scopeId) + '" style="width:' + layout.width + 'px;height:' + layout.height + 'px;transform:scale(' + zoom + ');">'
      + '<svg class="brk-svg" width="' + layout.width + '" height="' + layout.height + '" viewBox="0 0 ' + layout.width + ' ' + layout.height + '">' + svgPaths + '</svg>'
      + headersHtml
      + champHtml
      + nodesHtml
      + '</div></div></div>';
  }

  function renderBracketToCanvas(koMatches, opts) {
    opts = opts || {};
    var layout = computeSymmetricLayout(koMatches);
    if (!layout || typeof document === 'undefined') return null;

    var scale = 2;
    var headerBand = 96;
    var canvas = document.createElement('canvas');
    canvas.width = Math.max(900, Math.round(layout.width * scale));
    canvas.height = Math.round((layout.height + headerBand + 32) * scale);
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;

    var isSole = !!opts.highContrast;
    var isLight = opts.theme === 'light';
    var accent = isSole ? '#000000' : (opts.accent || '#C8FF00');
    var bg = isSole ? '#FFFFFF' : (isLight ? '#F3F5F9' : '#090B0F');
    var cardBg = isSole ? '#FFFFFF' : (isLight ? '#FFFFFF' : '#141923');
    var lineMuted = isSole ? '#555555' : (isLight ? '#CBD5E1' : '#334155');
    var textMain = (isSole || isLight) ? '#0F172A' : '#F8FAFC';
    var textSub = (isSole || isLight) ? '#475569' : '#94A3B8';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header band
    ctx.fillStyle = isSole ? '#000000' : '#0F141E';
    ctx.fillRect(0, 0, canvas.width, headerBand * scale);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, canvas.width, 8);
    ctx.fillStyle = isSole ? '#FFFFFF' : accent;
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('TABELLONE UFFICIALE', 36, 56);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText(String(opts.title || 'TORNEI').toUpperCase().slice(0, 32), 36, 118);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(String(opts.subtitle || ''), 36, 160);

    var ox = Math.max(0, (canvas.width - layout.width * scale) / 2);
    var oy = headerBand * scale + 16;

    // Lines
    layout.lines.forEach(function(ln) {
      ctx.strokeStyle = ln.active ? accent : lineMuted;
      ctx.lineWidth = ln.active ? 3.5 : 2;
      ctx.beginPath();
      ctx.moveTo(ox + ln.x1 * scale, oy + ln.y1 * scale);
      ctx.lineTo(ox + ln.midX * scale, oy + ln.y1 * scale);
      ctx.lineTo(ox + ln.midX * scale, oy + ln.y2 * scale);
      ctx.lineTo(ox + ln.x2 * scale, oy + ln.y2 * scale);
      ctx.stroke();
    });

    // Headers
    ctx.fillStyle = textSub;
    ctx.font = 'bold 19px sans-serif';
    layout.headers.forEach(function(h) {
      ctx.fillText(h.label.toUpperCase(), ox + (h.x + 4) * scale, oy + 18 * scale);
    });

    // Champion Box
    var finalM = layout.finalMatch;
    var champ = (finalM && finalM.played && !finalM.isByeAuto)
      ? (finalM.score1 > finalM.score2 ? finalM.player1 : finalM.player2)
      : '—';
    var cb = layout.championBox;
    ctx.fillStyle = cardBg;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.fillRect(ox + cb.x * scale, oy + cb.y * scale, cb.w * scale, cb.h * scale);
    ctx.strokeRect(ox + cb.x * scale, oy + cb.y * scale, cb.w * scale, cb.h * scale);
    ctx.fillStyle = textSub;
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(t('bracket_champion', 'CAMPIONE').toUpperCase(), ox + (cb.x + 8) * scale, oy + (cb.y + 14) * scale);
    ctx.fillStyle = isLight ? '#0F172A' : accent;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(String(champ).slice(0, 18), ox + (cb.x + 8) * scale, oy + (cb.y + 31) * scale);

    // Match Nodes
    layout.nodes.forEach(function(nd) {
      var m = nd.m;
      var x = ox + nd.x * scale;
      var y = oy + nd.y * scale;
      var w = nd.w * scale;
      var h = nd.h * scale;
      ctx.fillStyle = cardBg;
      ctx.strokeStyle = (m.stage === 'F' && !m.isThirdPlace) ? accent : (m.played && !m.isByeAuto ? '#22C55E' : lineMuted);
      ctx.lineWidth = (m.stage === 'F' && !m.isThirdPlace) ? 3.5 : 2;
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);

      ctx.strokeStyle = lineMuted;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y + h / 2);
      ctx.lineTo(x + w, y + h / 2);
      ctx.stroke();

      var w1 = m.played && ((m.isByeAuto && m.player1 !== 'BYE') || (!m.isByeAuto && m.score1 > m.score2));
      var w2 = m.played && ((m.isByeAuto && m.player2 !== 'BYE') || (!m.isByeAuto && m.score2 > m.score1));
      ctx.font = (w1 ? 'bold ' : '') + '21px sans-serif';
      ctx.fillStyle = w1 ? (isLight ? '#0F172A' : accent) : textMain;
      ctx.fillText(String(m.player1).slice(0, 14), x + 12, y + 36);
      ctx.fillText(m.isByeAuto ? (m.player1 === 'BYE' ? '' : '✓') : (m.played ? String(m.score1) : '-'), x + w - 34, y + 36);

      ctx.font = (w2 ? 'bold ' : '') + '21px sans-serif';
      ctx.fillStyle = w2 ? (isLight ? '#0F172A' : accent) : textMain;
      ctx.fillText(String(m.player2).slice(0, 14), x + 12, y + h - 18);
      ctx.fillText(m.isByeAuto ? (m.player2 === 'BYE' ? '' : '✓') : (m.played ? String(m.score2) : '-'), x + w - 34, y + h - 18);
    });

    return canvas;
  }

  global.TorneiBracket = {
    shuffleArray: shuffleArray,
    computeBracketSize: computeBracketSize,
    buildSeedSlotOrder: buildSeedSlotOrder,
    buildFirstRoundPreview: buildFirstRoundPreview,
    generateBracketMatches: generateBracketMatches,
    propagateBracketOutcome: propagateBracketOutcome,
    computeSymmetricLayout: computeSymmetricLayout,
    renderSymmetricBracketHtml: renderSymmetricBracketHtml,
    renderBracketToCanvas: renderBracketToCanvas
  };
})(typeof window !== 'undefined' ? window : globalThis);

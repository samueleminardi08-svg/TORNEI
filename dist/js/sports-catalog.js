/* =============================================================================
 * TORNEI Multi-Sport — Modular Sports Catalog (36 Sports + Custom)
 * 100% EU & US Trademark-Safe Labels, IT/EN Localized, Original Offline SVGs
 * ============================================================================= */
(function(global) {
  'use strict';

  var SPORTS_CATEGORIES = [
    { id: 'all', label: 'Tutti', labelEn: 'All' },
    { id: 'recent', label: 'Recenti', labelEn: 'Recent' },
    { id: 'racchetta', label: 'Racchetta', labelEn: 'Racket' },
    { id: 'squadra', label: 'Squadra', labelEn: 'Team Sports' },
    { id: 'rete_spiaggia', label: 'Spiaggia & Rete', labelEn: 'Beach & Net' },
    { id: 'bar_precisione', label: 'Bar & Precisione', labelEn: 'Pub & Precision' },
    { id: 'tavolo_carte', label: 'Tavolo & Carte', labelEn: 'Board & Cards' },
    { id: 'esports', label: 'eSports', labelEn: 'eSports' }
  ];

  // Crisp 24x24 original inline SVG icon bodies (zero external CDNs, offline-ready)
  var SPORT_SVG_ICONS = {
    tennis: '<circle cx="12" cy="12" r="9" fill="#C8FF00" stroke="#090B0F" stroke-width="1.4"/><path d="M5.6 5.6c3.8 3.2 3.8 9.6 0 12.8M18.4 5.6c-3.8 3.2-3.8 9.6 0 12.8" fill="none" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round"/>',
    tennis_pro: '<circle cx="12" cy="12" r="9" fill="#A3E635" stroke="#090B0F" stroke-width="1.4"/><path d="M6.2 5.2c3.5 3.6 3.5 10 0 13.6M17.8 5.2c-3.5 3.6-3.5 10 0 13.6" fill="none" stroke="#090B0F" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="12" r="2.2" fill="none" stroke="#FFFFFF" stroke-width="1.1" opacity="0.6"/>',
    padel: '<ellipse cx="11.5" cy="9.5" rx="6.5" ry="7.2" fill="#38BDF8" stroke="#090B0F" stroke-width="1.4"/><rect x="10" y="16.2" width="3" height="5.3" rx="1.3" fill="#E2E8F0" stroke="#090B0F" stroke-width="1.1"/><circle cx="9.2" cy="7.5" r="1" fill="#090B0F"/><circle cx="13.8" cy="7.5" r="1" fill="#090B0F"/><circle cx="9.2" cy="11.2" r="1" fill="#090B0F"/><circle cx="13.8" cy="11.2" r="1" fill="#090B0F"/><circle cx="11.5" cy="9.4" r="1" fill="#090B0F"/><circle cx="19" cy="15.5" r="2.6" fill="#C8FF00" stroke="#090B0F" stroke-width="1.1"/>',
    ping_pong: '<circle cx="10.8" cy="10.2" r="6.4" fill="#00D4FF" stroke="#090B0F" stroke-width="1.4"/><rect x="14.2" y="14.2" width="3.4" height="7" rx="1.5" transform="rotate(-38 14.2 14.2)" fill="#F8FAFC" stroke="#090B0F" stroke-width="1.2"/><circle cx="19" cy="6.4" r="2.6" fill="#FFFFFF" stroke="#090B0F" stroke-width="1.2"/>',
    beach_tennis: '<path d="M3 13a9 9 0 0 1 18 0z" fill="#FF6B35" stroke="#090B0F" stroke-width="1.3"/><path d="M12 4v15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M3 20c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0" fill="none" stroke="#00E5CC" stroke-width="2.1" stroke-linecap="round"/>',
    badminton: '<path d="M12 16l-6.5-10 3.2-1.8L12 12l3.3-7.8 3.2 1.8z" fill="#F8FAFC" stroke="#090B0F" stroke-width="1.3" stroke-linejoin="round"/><path d="M9.5 14.5h5" stroke="#22D3EE" stroke-width="1.8"/><circle cx="12" cy="18.2" r="3" fill="#22D3EE" stroke="#090B0F" stroke-width="1.3"/>',
    squash: '<ellipse cx="10.5" cy="9" rx="5.5" ry="6.5" fill="none" stroke="#FACC15" stroke-width="2.1"/><path d="M10.5 15.5v6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="18.2" cy="16.5" r="3.2" fill="#1E293B" stroke="#FACC15" stroke-width="1.2"/><circle cx="17.3" cy="15.8" r="0.7" fill="#FACC15"/><circle cx="19.1" cy="15.8" r="0.7" fill="#FACC15"/>',
    pickleball: '<rect x="5.2" y="3.5" width="10.6" height="12.2" rx="3.4" fill="#34D399" stroke="#090B0F" stroke-width="1.3"/><rect x="9.1" y="15.7" width="2.8" height="5.5" rx="1.2" fill="#F8FAFC" stroke="#090B0F" stroke-width="1.1"/><circle cx="18.6" cy="14.5" r="3.3" fill="#FDE047" stroke="#090B0F" stroke-width="1.2"/><circle cx="17.8" cy="13.8" r="0.7" fill="#090B0F"/><circle cx="19.5" cy="15.2" r="0.7" fill="#090B0F"/>',

    soccer: '<circle cx="12" cy="12" r="9" fill="#F8FAFC" stroke="#090B0F" stroke-width="1.5"/><polygon points="12,7.8 15.5,10.4 14.2,14.5 9.8,14.5 8.5,10.4" fill="#090B0F"/><path d="M12 3v4.8M15.5 10.4l4.8-1.5M14.2 14.5l2.8 4.4M9.8 14.5L7 18.9M8.5 10.4L3.7 8.9" stroke="#090B0F" stroke-width="1.3"/>',
    soccer_7: '<circle cx="12" cy="12" r="9" fill="#22C55E" stroke="#090B0F" stroke-width="1.5"/><polygon points="12,8 15.3,10.5 14,14.4 10,14.4 8.7,10.5" fill="#F8FAFC" stroke="#090B0F" stroke-width="1.1"/><path d="M12 3v5M15.3 10.5l4.9-1.4M14 14.4l2.9 4.5M10 14.4l-2.9 4.5M8.7 10.5L3.8 9.1" stroke="#090B0F" stroke-width="1.2"/>',
    soccer_11: '<rect x="2.8" y="5" width="18.4" height="14" rx="2" fill="#16A34A" stroke="#090B0F" stroke-width="1.4"/><line x1="12" y1="5" x2="12" y2="19" stroke="#FFFFFF" stroke-width="1.4"/><circle cx="12" cy="12" r="3" fill="none" stroke="#FFFFFF" stroke-width="1.4"/><rect x="2.8" y="8.5" width="3.2" height="7" fill="none" stroke="#FFFFFF" stroke-width="1.2"/><rect x="18" y="8.5" width="3.2" height="7" fill="none" stroke="#FFFFFF" stroke-width="1.2"/>',
    basket: '<circle cx="12" cy="12" r="9" fill="#FB923C" stroke="#090B0F" stroke-width="1.4"/><path d="M3 12h18M12 3v18M5.6 5.6c3.8 3.2 3.8 9.6 0 12.8M18.4 5.6c-3.8 3.2-3.8 9.6 0 12.8" fill="none" stroke="#090B0F" stroke-width="1.4"/>',
    basket_3v3: '<circle cx="12" cy="12" r="9" fill="#F97316" stroke="#090B0F" stroke-width="1.4"/><path d="M3 12h18M12 3v18" stroke="#FDE047" stroke-width="1.5"/><path d="M5.6 5.6c3.6 3.2 3.6 9.6 0 12.8M18.4 5.6c-3.6 3.2-3.6 9.6 0 12.8" fill="none" stroke="#090B0F" stroke-width="1.3"/>',
    handball: '<circle cx="12" cy="12" r="8.8" fill="#3B82F6" stroke="#090B0F" stroke-width="1.4"/><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="#F8FAFC" stroke-width="1.5" opacity="0.85"/><circle cx="12" cy="12" r="3.4" fill="#FACC15" stroke="#090B0F" stroke-width="1.2"/>',
    rugby: '<ellipse cx="12" cy="12" rx="9.2" ry="5.8" transform="rotate(-35 12 12)" fill="#D97706" stroke="#090B0F" stroke-width="1.4"/><path d="M8.5 15.5l7-7M10.2 11.4l2.4 2.4M11.6 10l2.4 2.4" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>',

    volleyball: '<circle cx="12" cy="12" r="9" fill="#F8FAFC" stroke="#090B0F" stroke-width="1.4"/><path d="M12 3c2 4.5 2 9 0 9s-6.5-1.5-8.6-3M12 12c-4.5 2-7.5 5-6.5 6.5M12 12c4.5 2 7.5 5 6.5 6.5" fill="none" stroke="#0EA5E9" stroke-width="1.6"/><path d="M6 5c3.5 1.5 7 1.5 12 0" fill="none" stroke="#FACC15" stroke-width="1.6"/>',
    beach_volley: '<circle cx="12" cy="12" r="9" fill="#FDE047" stroke="#090B0F" stroke-width="1.4"/><path d="M12 3a9 9 0 0 1 7.8 4.5c-3.5 1-6.5 2.5-7.8 4.5z" fill="#FF6B35"/><path d="M12 12c-3.5 1.5-6.5 4.2-7.8 4.5A9 9 0 0 1 4.2 7.5C7 9 9.5 10.5 12 12z" fill="#06B6D4"/><circle cx="12" cy="12" r="9" fill="none" stroke="#090B0F" stroke-width="1.4"/>',
    footvolley: '<circle cx="12" cy="10.5" r="7" fill="#FB7185" stroke="#090B0F" stroke-width="1.3"/><polygon points="12,7.2 14.8,9.2 13.7,12.5 10.3,12.5 9.2,9.2" fill="#FFFFFF"/><path d="M3 20c2.2-1.6 4.4-1.6 6.6 0s4.4 1.6 6.6 0 4.4-1.6 4.8-0.3" fill="none" stroke="#FACC15" stroke-width="2" stroke-linecap="round"/>',
    curved_table_football: '<path d="M3 16c4-4 14-4 18 0" fill="none" stroke="#F97316" stroke-width="2.6" stroke-linecap="round"/><line x1="12" y1="10.5" x2="12" y2="19.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="6.5" r="3" fill="#F8FAFC" stroke="#090B0F" stroke-width="1.2"/>',
    racchettoni: '<circle cx="10.5" cy="9.5" r="6.2" fill="#F59E0B" stroke="#090B0F" stroke-width="1.4"/><rect x="13.8" y="13.8" width="3.2" height="6.8" rx="1.4" transform="rotate(-38 13.8 13.8)" fill="#FEF3C7" stroke="#090B0F" stroke-width="1.2"/><circle cx="18.8" cy="6.8" r="2.7" fill="#EF4444" stroke="#090B0F" stroke-width="1.1"/>',

    foosball: '<rect x="3" y="5" width="18" height="14" rx="2.2" fill="#10B981" stroke="#090B0F" stroke-width="1.4"/><line x1="8" y1="2.5" x2="8" y2="21.5" stroke="#E2E8F0" stroke-width="1.8"/><line x1="16" y1="2.5" x2="16" y2="21.5" stroke="#E2E8F0" stroke-width="1.8"/><circle cx="8" cy="9.5" r="2" fill="#EF4444" stroke="#090B0F" stroke-width="1"/><circle cx="8" cy="14.5" r="2" fill="#EF4444" stroke="#090B0F" stroke-width="1"/><circle cx="16" cy="9.5" r="2" fill="#3B82F6" stroke="#090B0F" stroke-width="1"/><circle cx="16" cy="14.5" r="2" fill="#3B82F6" stroke="#090B0F" stroke-width="1"/>',
    darts: '<circle cx="12" cy="12" r="9" fill="#EF4444" stroke="#090B0F" stroke-width="1.4"/><circle cx="12" cy="12" r="6" fill="#F8FAFC"/><circle cx="12" cy="12" r="3.2" fill="#EF4444"/><circle cx="12" cy="12" r="1.2" fill="#090B0F"/><path d="M12 12l7.5-7.5M17 4.5h2.5V7" stroke="#FACC15" stroke-width="1.8" stroke-linecap="round"/>',
    billiards: '<circle cx="12" cy="12" r="9" fill="#1E293B" stroke="#94A3B8" stroke-width="1.3"/><circle cx="12" cy="12" r="4.3" fill="#FFFFFF"/><text x="12" y="14.4" text-anchor="middle" font-size="6.8" font-weight="900" fill="#090B0F" font-family="sans-serif">8</text>',
    bocce: '<circle cx="9.2" cy="13.2" r="5.5" fill="#94A3B8" stroke="#090B0F" stroke-width="1.4"/><path d="M6.4 10.6c2 2 4 3.5 5.6 5.2" stroke="#E2E8F0" stroke-width="1.3"/><circle cx="17.8" cy="8.5" r="3" fill="#FACC15" stroke="#090B0F" stroke-width="1.3"/>',
    bowling: '<circle cx="12" cy="12" r="9" fill="#EC4899" stroke="#090B0F" stroke-width="1.4"/><circle cx="10.2" cy="8.8" r="1.3" fill="#090B0F"/><circle cx="13.8" cy="8.8" r="1.3" fill="#090B0F"/><circle cx="12" cy="12.2" r="1.4" fill="#090B0F"/>',
    air_hockey: '<rect x="3" y="5" width="18" height="14" rx="3" fill="#0284C7" stroke="#090B0F" stroke-width="1.4"/><line x1="12" y1="5" x2="12" y2="19" stroke="#F8FAFC" stroke-width="1.3" stroke-dasharray="2 2"/><circle cx="7.8" cy="12" r="2.6" fill="#EF4444" stroke="#090B0F" stroke-width="1.1"/><circle cx="16.5" cy="10.5" r="2" fill="#FACC15" stroke="#090B0F" stroke-width="1.1"/>',
    cornhole: '<path d="M5 18l4-13h6l4 13z" fill="#A855F7" stroke="#090B0F" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2.3" fill="#090B0F"/><rect x="15.5" y="15" width="4.8" height="4.8" rx="1.2" fill="#FACC15" stroke="#090B0F" stroke-width="1.1"/>',

    chess: '<path d="M7 19h10l-1-2.5H8zM9 16.5c.4-2.5 1-4.8 1-6.5h4c0 1.7.6 4 1 6.5z" fill="#F8FAFC" stroke="#090B0F" stroke-width="1.3" stroke-linejoin="round"/><circle cx="12" cy="6.8" r="2.8" fill="#FACC15" stroke="#090B0F" stroke-width="1.3"/><path d="M8.5 10h7" stroke="#090B0F" stroke-width="1.5" stroke-linecap="round"/>',
    checkers: '<ellipse cx="12" cy="14.8" rx="7.5" ry="3.8" fill="#EF4444" stroke="#090B0F" stroke-width="1.3"/><ellipse cx="12" cy="10.4" rx="7.5" ry="3.8" fill="#F8FAFC" stroke="#090B0F" stroke-width="1.3"/><ellipse cx="12" cy="10.4" rx="4.2" ry="1.8" fill="none" stroke="#94A3B8" stroke-width="1.1"/>',
    cards: '<rect x="4" y="4.5" width="10.5" height="14.5" rx="2" fill="#F8FAFC" stroke="#090B0F" stroke-width="1.3"/><rect x="9.5" y="6" width="10.5" height="14.5" rx="2" fill="#FDE047" stroke="#090B0F" stroke-width="1.3"/><path d="M14.75 10.2l2.3 3-2.3 3-2.3-3z" fill="#EF4444"/>',
    board_game: '<rect x="4" y="4" width="16" height="16" rx="3.4" fill="#8B5CF6" stroke="#090B0F" stroke-width="1.4"/><circle cx="8.5" cy="8.5" r="1.4" fill="#FFFFFF"/><circle cx="15.5" cy="8.5" r="1.4" fill="#FFFFFF"/><circle cx="12" cy="12" r="1.4" fill="#FFFFFF"/><circle cx="8.5" cy="15.5" r="1.4" fill="#FFFFFF"/><circle cx="15.5" cy="15.5" r="1.4" fill="#FFFFFF"/>',
    table_football: '<ellipse cx="12" cy="17.5" rx="6.8" ry="3.2" fill="#10B981" stroke="#090B0F" stroke-width="1.3"/><circle cx="12" cy="7.5" r="2.6" fill="#FDE68A" stroke="#090B0F" stroke-width="1.2"/><path d="M9.2 15.5l1.2-5.4h3.2l1.2 5.4z" fill="#3B82F6" stroke="#090B0F" stroke-width="1.2"/>',

    esports_soccer: '<rect x="2.8" y="6.8" width="18.4" height="10.6" rx="5.3" fill="#6366F1" stroke="#090B0F" stroke-width="1.4"/><path d="M7.5 10v4M5.5 12h4" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round"/><circle cx="15.5" cy="10.6" r="1.2" fill="#C8FF00"/><circle cx="17.6" cy="12.8" r="1.2" fill="#38BDF8"/>',
    esports_racing: '<path d="M5 4v16M5 5h12l-2.5 4 2.5 4H5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><rect x="5.5" y="5.5" width="3.5" height="3.5" fill="#F8FAFC"/><rect x="9" y="9" width="3.5" height="3.5" fill="#F8FAFC"/><rect x="12.5" y="5.5" width="3.5" height="3.5" fill="#EF4444"/>',
    esports_fighting: '<path d="M4.5 16.5l11-11 2.2 2.2-11 11z" fill="#F43F5E" stroke="#090B0F" stroke-width="1.3"/><path d="M19.5 16.5l-11-11-2.2 2.2 11 11z" fill="#38BDF8" stroke="#090B0F" stroke-width="1.3"/><circle cx="12" cy="12" r="2.2" fill="#FACC15" stroke="#090B0F" stroke-width="1.1"/>',
    esports_fps: '<circle cx="12" cy="12" r="7.5" fill="none" stroke="#14B8A6" stroke-width="2"/><circle cx="12" cy="12" r="2.2" fill="#EF4444"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',

    custom_sport: '<polygon points="12,3 14.8,8.8 21,9.6 16.5,14 17.6,20.2 12,17.2 6.4,20.2 7.5,14 3,9.6 9.2,8.8" fill="#A855F7" stroke="#090B0F" stroke-width="1.3" stroke-linejoin="round"/>'
  };

  // Complete 36-sport + custom catalog (100% EU & US trademark-safe)
  var SPORTS_CATALOG = [
    // ===== RACCHETTA / RACKET (8) =====
    {
      id: 'mini_tennis', label: 'Mini Tennis', labelEn: 'Mini Tennis',
      shortSub: 'Tie-break 7/10/15', shortSubEn: 'Tie-break 7/10/15', category: 'racchetta',
      icon: 'tennis', engine: 'points_race',
      accent: '#C8FF00', accentRgb: '200,255,0', accent2: '#F06438',
      lightAccent: '#5A8000', lightAccentRgb: '90,128,0', lightAccent2: '#D9532A',
      defaults: { target: 10, targetOptions: [7, 10, 15], winBy2: true, unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['mini tennis', 'minitennis', 'tie break', 'tiebreak', 'racchetta', 'racket', 'short tennis']
    },
    {
      id: 'tennis', label: 'Tennis', labelEn: 'Tennis',
      shortSub: 'Set, Game & TB', shortSubEn: 'Sets, Games & TB', category: 'racchetta',
      icon: 'tennis_pro', engine: 'tennis_sets',
      accent: '#B5FF2E', accentRgb: '181,255,46', accent2: '#EA580C',
      lightAccent: '#4D7C0F', lightAccentRgb: '77,124,15', lightAccent2: '#C2410C',
      defaults: { sets: 1, games: 6, noAd: false },
      keywords: ['tennis', 'clay', 'terra rossa', 'singles', 'doubles', 'set', 'game', 'tiebreak', 'racchetta', 'racket']
    },
    {
      id: 'padel', label: 'Padel', labelEn: 'Padel',
      shortSub: 'Set & Punto d\'Oro', shortSubEn: 'Sets & Golden Point', category: 'racchetta',
      icon: 'padel', engine: 'tennis_sets',
      accent: '#38BDF8', accentRgb: '56,189,248', accent2: '#C8FF00',
      lightAccent: '#0284C7', lightAccentRgb: '2,132,199', lightAccent2: '#4D7C0F',
      defaults: { sets: 1, games: 6, noAd: true },
      keywords: ['padel', 'paddle', 'punto de oro', 'golden point', 'americano', 'racchetta', 'racket']
    },
    {
      id: 'beach_tennis', label: 'Beach Tennis', labelEn: 'Beach Tennis',
      shortSub: 'Set, Game & TB', shortSubEn: 'Sets, Games & TB', category: 'racchetta',
      icon: 'beach_tennis', engine: 'tennis_sets',
      accent: '#FF6B35', accentRgb: '255,107,53', accent2: '#00E5CC',
      lightAccent: '#D94B1A', lightAccentRgb: '217,75,26', lightAccent2: '#008A7E',
      defaults: { sets: 1, games: 6, noAd: true },
      keywords: ['beach tennis', 'beachtennis', 'spiaggia', 'sand', 'racchetta', 'no-ad']
    },
    {
      id: 'ping_pong', label: 'Tennistavolo', labelEn: 'Table Tennis',
      shortSub: '11 o 21 · Servizio', shortSubEn: '11 or 21 · Serve', category: 'racchetta',
      icon: 'ping_pong', engine: 'points_race',
      accent: '#00D4FF', accentRgb: '0,212,255', accent2: '#3B82F6',
      lightAccent: '#0077B6', lightAccentRgb: '0,119,182', lightAccent2: '#2563EB',
      defaults: { target: 11, targetOptions: [11, 21], winBy2: true, serveRotation: true, unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['tennistavolo', 'tennis tavolo', 'table tennis', 'racchetta', 'paddle', 'tavolo']
    },
    {
      id: 'badminton', label: 'Badminton', labelEn: 'Badminton',
      shortSub: 'Set ai 21 punti', shortSubEn: 'Sets to 21 pts', category: 'racchetta',
      icon: 'badminton', engine: 'rally_sets',
      accent: '#22D3EE', accentRgb: '34,211,238', accent2: '#A855F7',
      lightAccent: '#0891B2', lightAccentRgb: '8,145,178', lightAccent2: '#7E22CE',
      defaults: { sets: 3, pointsPerSet: 21, decisivePoints: 21, pointsOptions: [11, 15, 21], winBy2: true },
      keywords: ['badminton', 'volano', 'shuttlecock', 'racchetta', 'racket']
    },
    {
      id: 'squash', label: 'Squash', labelEn: 'Squash',
      shortSub: 'Set agli 11 punti', shortSubEn: 'Sets to 11 pts', category: 'racchetta',
      icon: 'squash', engine: 'rally_sets',
      accent: '#FACC15', accentRgb: '250,204,21', accent2: '#F97316',
      lightAccent: '#A16207', lightAccentRgb: '161,98,7', lightAccent2: '#C2410C',
      defaults: { sets: 3, pointsPerSet: 11, decisivePoints: 11, pointsOptions: [9, 11, 15], winBy2: true },
      keywords: ['squash', 'muro', 'wall', 'racchetta', 'racket']
    },
    {
      id: 'pickleball', label: 'Pickleball', labelEn: 'Pickleball',
      shortSub: 'Set agli 11 punti', shortSubEn: 'Sets to 11 pts', category: 'racchetta',
      icon: 'pickleball', engine: 'rally_sets',
      accent: '#34D399', accentRgb: '52,211,153', accent2: '#FDE047',
      lightAccent: '#047857', lightAccentRgb: '4,120,87', lightAccent2: '#A16207',
      defaults: { sets: 3, pointsPerSet: 11, decisivePoints: 11, pointsOptions: [11, 15, 21], winBy2: true },
      keywords: ['pickleball', 'pickle', 'racchetta', 'paddle', 'americano']
    },

    // ===== SQUADRA / TEAM SPORTS (7) =====
    {
      id: 'calcio_5', label: 'Calcio a 5', labelEn: '5-a-Side Soccer',
      shortSub: 'Calcetto · Gol & Par.', shortSubEn: 'Futsal · Goals & Draws', category: 'squadra',
      icon: 'soccer', engine: 'score_free',
      accent: '#22C55E', accentRgb: '34,197,94', accent2: '#10B981',
      lightAccent: '#15803D', lightAccentRgb: '21,128,61', lightAccent2: '#047857',
      defaults: { allowDraws: true, quickSteps: [1], unitLabel: 'Gol', unitLabelEn: 'Goals' },
      keywords: ['calcio a 5', 'calcetto', 'futsal', 'soccer', 'football', '5v5', 'gol', 'goals', 'squadra']
    },
    {
      id: 'calcio_7', label: 'Calcio a 7 / 8', labelEn: '7-a-Side Soccer',
      shortSub: 'Calciotto · Gol & Par.', shortSubEn: '7v7 / 8v8 · Goals & Draws', category: 'squadra',
      icon: 'soccer_7', engine: 'score_free',
      accent: '#10B981', accentRgb: '16,185,129', accent2: '#34D399',
      lightAccent: '#047857', lightAccentRgb: '4,120,87', lightAccent2: '#059669',
      defaults: { allowDraws: true, quickSteps: [1], unitLabel: 'Gol', unitLabelEn: 'Goals' },
      keywords: ['calcio a 7', 'calcio a 8', 'calciotto', 'calcio', 'soccer', '7v7', '8v8', 'gol', 'squadra']
    },
    {
      id: 'calcio_11', label: 'Calcio a 11', labelEn: 'Soccer (11v11)',
      shortSub: 'Gol & Classifica 3-1-0', shortSubEn: 'Goals & 3-1-0 Table', category: 'squadra',
      icon: 'soccer_11', engine: 'score_free',
      accent: '#4ADE80', accentRgb: '74,222,128', accent2: '#16A34A',
      lightAccent: '#166534', lightAccentRgb: '22,101,52', lightAccent2: '#15803D',
      defaults: { allowDraws: true, quickSteps: [1], unitLabel: 'Gol', unitLabelEn: 'Goals' },
      keywords: ['calcio a 11', 'calcio', 'football', 'soccer', '11v11', 'league', 'gol', 'squadra']
    },
    {
      id: 'basket', label: 'Basket', labelEn: 'Basketball',
      shortSub: 'Canestri +1 / +2 / +3', shortSubEn: 'Hoops +1 / +2 / +3', category: 'squadra',
      icon: 'basket', engine: 'score_free',
      accent: '#FB923C', accentRgb: '251,146,60', accent2: '#EF4444',
      lightAccent: '#C2410C', lightAccentRgb: '194,65,12', lightAccent2: '#DC2626',
      defaults: { allowDraws: false, quickSteps: [1, 2, 3], unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['basket', 'basketball', 'pallacanestro', 'canestri', 'hoops', 'squadra']
    },
    {
      id: 'basket_3v3', label: 'Basket 3v3', labelEn: 'Basketball 3v3',
      shortSub: 'Streetball +1 / +2', shortSubEn: 'Streetball +1 / +2', category: 'squadra',
      icon: 'basket_3v3', engine: 'score_free',
      accent: '#F97316', accentRgb: '249,115,22', accent2: '#FACC15',
      lightAccent: '#C2410C', lightAccentRgb: '194,65,12', lightAccent2: '#B45309',
      defaults: { allowDraws: false, quickSteps: [1, 2], unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['basket 3v3', '3x3', 'streetball', 'playground', 'pallacanestro', 'basketball']
    },
    {
      id: 'pallamano', label: 'Pallamano', labelEn: 'Handball',
      shortSub: 'Gol & Pareggi', shortSubEn: 'Goals & Draws', category: 'squadra',
      icon: 'handball', engine: 'score_free',
      accent: '#3B82F6', accentRgb: '59,130,246', accent2: '#FACC15',
      lightAccent: '#1D4ED8', lightAccentRgb: '29,78,216', lightAccent2: '#B45309',
      defaults: { allowDraws: true, quickSteps: [1], unitLabel: 'Gol', unitLabelEn: 'Goals' },
      keywords: ['pallamano', 'handball', 'squadra', 'gol', 'goals']
    },
    {
      id: 'rugby', label: 'Rugby', labelEn: 'Rugby',
      shortSub: 'Mete & Punti +2/+3/+5', shortSubEn: 'Tries & Pts +2/+3/+5', category: 'squadra',
      icon: 'rugby', engine: 'score_free',
      accent: '#F59E0B', accentRgb: '245,158,11', accent2: '#B45309',
      lightAccent: '#B45309', lightAccentRgb: '180,83,9', lightAccent2: '#92400E',
      defaults: { allowDraws: true, quickSteps: [2, 3, 5], unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['rugby', 'meta', 'try', 'touch rugby', 'oval', 'squadra']
    },

    // ===== SPIAGGIA & RETE / BEACH & NET (5) =====
    {
      id: 'pallavolo', label: 'Pallavolo', labelEn: 'Volleyball',
      shortSub: 'Set 25 pt · TB 15', shortSubEn: '25-pt Sets · TB 15', category: 'rete_spiaggia',
      icon: 'volleyball', engine: 'rally_sets',
      accent: '#38BDF8', accentRgb: '56,189,248', accent2: '#FACC15',
      lightAccent: '#0369A1', lightAccentRgb: '3,105,161', lightAccent2: '#B45309',
      defaults: { sets: 3, pointsPerSet: 25, decisivePoints: 15, pointsOptions: [15, 21, 25], winBy2: true },
      keywords: ['pallavolo', 'volley', 'volleyball', 'rete', 'net', 'set']
    },
    {
      id: 'beach_volley', label: 'Beach Volley', labelEn: 'Beach Volleyball',
      shortSub: 'Set 21 pt · TB 15', shortSubEn: '21-pt Sets · TB 15', category: 'rete_spiaggia',
      icon: 'beach_volley', engine: 'rally_sets',
      accent: '#FACC15', accentRgb: '250,204,21', accent2: '#FF6B35',
      lightAccent: '#B45309', lightAccentRgb: '180,83,9', lightAccent2: '#C2410C',
      defaults: { sets: 3, pointsPerSet: 21, decisivePoints: 15, pointsOptions: [15, 21], winBy2: true },
      keywords: ['beach volley', 'beachvolley', 'beach volleyball', 'sand', 'sabbia', 'net']
    },
    {
      id: 'footvolley', label: 'Footvolley', labelEn: 'Footvolley',
      shortSub: 'Set 18 pt · Spiaggia', shortSubEn: '18-pt Sets · Beach', category: 'rete_spiaggia',
      icon: 'footvolley', engine: 'rally_sets',
      accent: '#FB7185', accentRgb: '251,113,133', accent2: '#FACC15',
      lightAccent: '#BE123C', lightAccentRgb: '190,18,60', lightAccent2: '#B45309',
      defaults: { sets: 3, pointsPerSet: 18, decisivePoints: 15, pointsOptions: [15, 18, 21], winBy2: true },
      keywords: ['footvolley', 'calcio tennis', 'calciotennis', 'spiaggia', 'beach']
    },
    {
      id: 'calcio_tavolo_curvo', label: 'Calcio-Tavolo Curvo', labelEn: 'Curved Table Football',
      shortSub: 'Set ai 12 punti', shortSubEn: 'Sets to 12 pts', category: 'rete_spiaggia',
      icon: 'curved_table_football', engine: 'rally_sets',
      accent: '#FB923C', accentRgb: '251,146,60', accent2: '#38BDF8',
      lightAccent: '#C2410C', lightAccentRgb: '194,65,12', lightAccent2: '#0284C7',
      defaults: { sets: 3, pointsPerSet: 12, decisivePoints: 12, pointsOptions: [12, 15, 20], winBy2: true },
      keywords: ['calcio tavolo curvo', 'tavolo curvo', 'futmesa', 'curved table football', 'soccer table']
    },
    {
      id: 'racchettoni', label: 'Racchettoni', labelEn: 'Beach Paddleball',
      shortSub: 'Punti 11 / 15 / 21', shortSubEn: '11 / 15 / 21 pts', category: 'rete_spiaggia',
      icon: 'racchettoni', engine: 'points_race',
      accent: '#F59E0B', accentRgb: '245,158,11', accent2: '#EF4444',
      lightAccent: '#B45309', lightAccentRgb: '180,83,9', lightAccent2: '#DC2626',
      defaults: { target: 15, targetOptions: [11, 15, 21], winBy2: true, unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['racchettoni', 'tamburello', 'beach paddle', 'frescobol', 'mare', 'spiaggia']
    },

    // ===== BAR / PUB & PRECISIONE (7) =====
    {
      id: 'calciobalilla', label: 'Calciobalilla', labelEn: 'Foosball',
      shortSub: 'Biliardino 5 / 7 / 10', shortSubEn: 'Table Soccer 5 / 7 / 10', category: 'bar_precisione',
      icon: 'foosball', engine: 'points_race',
      accent: '#10B981', accentRgb: '16,185,129', accent2: '#EF4444',
      lightAccent: '#047857', lightAccentRgb: '4,120,87', lightAccent2: '#DC2626',
      defaults: { target: 7, targetOptions: [5, 7, 10], winBy2: false, unitLabel: 'Gol', unitLabelEn: 'Goals' },
      keywords: ['calciobalilla', 'biliardino', 'calcio balilla', 'foosball', 'table soccer', 'bar', 'pub']
    },
    {
      id: 'freccette', label: 'Freccette', labelEn: 'Darts',
      shortSub: 'Leg 1 / 3 / 5', shortSubEn: 'Legs 1 / 3 / 5', category: 'bar_precisione',
      icon: 'darts', engine: 'points_race',
      accent: '#F43F5E', accentRgb: '244,63,94', accent2: '#FACC15',
      lightAccent: '#BE123C', lightAccentRgb: '190,18,60', lightAccent2: '#A16207',
      defaults: { target: 3, targetOptions: [1, 3, 5], winBy2: false, unitLabel: 'Leg', unitLabelEn: 'Legs' },
      keywords: ['freccette', 'darts', '501', '301', 'cricket', 'pub', 'bar', 'precision']
    },
    {
      id: 'biliardo', label: 'Biliardo / Pool', labelEn: 'Billiards / Pool',
      shortSub: 'Frame 1 / 3 / 5', shortSubEn: 'Frames 1 / 3 / 5', category: 'bar_precisione',
      icon: 'billiards', engine: 'points_race',
      accent: '#2DD4BF', accentRgb: '45,212,191', accent2: '#6366F1',
      lightAccent: '#0F766E', lightAccentRgb: '15,118,110', lightAccent2: '#4338CA',
      defaults: { target: 3, targetOptions: [1, 3, 5], winBy2: false, unitLabel: 'Frame', unitLabelEn: 'Frames' },
      keywords: ['biliardo', 'billiards', 'pool', '8-ball', 'palla 8', 'snooker', 'carambola', 'bar', 'pub']
    },
    {
      id: 'bocce', label: 'Bocce', labelEn: 'Bocce Ball',
      shortSub: 'Partita 11 / 12 / 15', shortSubEn: 'Race to 11 / 12 / 15', category: 'bar_precisione',
      icon: 'bocce', engine: 'points_race',
      accent: '#EAB308', accentRgb: '234,179,8', accent2: '#94A3B8',
      lightAccent: '#A16207', lightAccentRgb: '161,98,7', lightAccent2: '#475569',
      defaults: { target: 12, targetOptions: [11, 12, 15], winBy2: false, unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['bocce', 'petanque', 'pallino', 'lawn bowls', 'precision']
    },
    {
      id: 'bowling', label: 'Bowling', labelEn: 'Bowling',
      shortSub: 'Punteggio libero', shortSubEn: 'Open Score', category: 'bar_precisione',
      icon: 'bowling', engine: 'score_free',
      accent: '#EC4899', accentRgb: '236,72,153', accent2: '#8B5CF6',
      lightAccent: '#BE185D', lightAccentRgb: '190,24,93', lightAccent2: '#6D28D9',
      defaults: { allowDraws: true, quickSteps: [1, 5, 10], unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['bowling', 'strike', 'pins', 'birilli', 'alley']
    },
    {
      id: 'air_hockey', label: 'Air Hockey', labelEn: 'Air Hockey',
      shortSub: 'Gol 5 / 7 / 9', shortSubEn: 'Goals 5 / 7 / 9', category: 'bar_precisione',
      icon: 'air_hockey', engine: 'points_race',
      accent: '#0EA5E9', accentRgb: '14,165,233', accent2: '#F43F5E',
      lightAccent: '#0369A1', lightAccentRgb: '3,105,161', lightAccent2: '#BE123C',
      defaults: { target: 7, targetOptions: [5, 7, 9], winBy2: false, unitLabel: 'Gol', unitLabelEn: 'Goals' },
      keywords: ['air hockey', 'airhockey', 'arcade', 'table hockey', 'bar']
    },
    {
      id: 'cornhole', label: 'Cornhole', labelEn: 'Cornhole',
      shortSub: 'Corsa ai 21 punti', shortSubEn: 'Race to 21 pts', category: 'bar_precisione',
      icon: 'cornhole', engine: 'points_race',
      accent: '#A855F7', accentRgb: '168,85,247', accent2: '#FACC15',
      lightAccent: '#7E22CE', lightAccentRgb: '126,34,206', lightAccent2: '#A16207',
      defaults: { target: 21, targetOptions: [11, 15, 21], winBy2: false, quickSteps: [1, 3], unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['cornhole', 'bean bag', 'bags', 'backyard', 'tailgate', 'pub']
    },

    // ===== TAVOLO & CARTE / BOARD & CARDS (5) =====
    {
      id: 'scacchi', label: 'Scacchi', labelEn: 'Chess',
      shortSub: 'Vittoria o Patta', shortSubEn: 'Win or Draw', category: 'tavolo_carte',
      icon: 'chess', engine: 'score_free',
      accent: '#F59E0B', accentRgb: '245,158,11', accent2: '#CBD5E1',
      lightAccent: '#92400E', lightAccentRgb: '146,64,14', lightAccent2: '#475569',
      defaults: { allowDraws: true, quickSteps: [1], unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['scacchi', 'chess', 'checkmate', 'patta', 'blitz', 'board']
    },
    {
      id: 'dama', label: 'Dama', labelEn: 'Checkers',
      shortSub: 'Partita & Pareggio', shortSubEn: 'Match & Draw', category: 'tavolo_carte',
      icon: 'checkers', engine: 'score_free',
      accent: '#EF4444', accentRgb: '239,68,68', accent2: '#F8FAFC',
      lightAccent: '#B91C1C', lightAccentRgb: '185,28,28', lightAccent2: '#475569',
      defaults: { allowDraws: true, quickSteps: [1], unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['dama', 'checkers', 'draughts', 'board']
    },
    {
      id: 'carte', label: 'Giochi di Carte', labelEn: 'Card Games',
      shortSub: 'Briscola · Burraco · Scopa', shortSubEn: 'Rummy · Hearts · Tricks', category: 'tavolo_carte',
      icon: 'cards', engine: 'score_free',
      accent: '#FDE047', accentRgb: '253,224,71', accent2: '#EF4444',
      lightAccent: '#A16207', lightAccentRgb: '161,98,7', lightAccent2: '#DC2626',
      defaults: { allowDraws: true, quickSteps: [1, 5, 10], unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['carte', 'cards', 'card games', 'briscola', 'burraco', 'scopa', 'scopone', 'tressette', 'scala 40', 'rummy', 'hearts', 'spades']
    },
    {
      id: 'giochi_tavolo', label: 'Giochi da Tavolo', labelEn: 'Board Games',
      shortSub: 'Punteggio libero', shortSubEn: 'Open Score', category: 'tavolo_carte',
      icon: 'board_game', engine: 'score_free',
      accent: '#8B5CF6', accentRgb: '139,92,246', accent2: '#38BDF8',
      lightAccent: '#6D28D9', lightAccentRgb: '109,40,217', lightAccent2: '#0284C7',
      defaults: { allowDraws: true, quickSteps: [1, 5], unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['giochi da tavolo', 'board game', 'board games', 'dice', 'dadi', 'game night']
    },
    {
      id: 'calcio_tavolo', label: 'Calcio da Tavolo', labelEn: 'Table Football',
      shortSub: 'Calcio in miniatura · Gol', shortSubEn: 'Miniature Soccer · Goals', category: 'tavolo_carte',
      icon: 'table_football', engine: 'score_free',
      accent: '#34D399', accentRgb: '52,211,153', accent2: '#3B82F6',
      lightAccent: '#047857', lightAccentRgb: '4,120,87', lightAccent2: '#1D4ED8',
      defaults: { allowDraws: true, quickSteps: [1], unitLabel: 'Gol', unitLabelEn: 'Goals' },
      keywords: ['calcio da tavolo', 'calcio in miniatura', 'table football', 'flick soccer', 'tavolo']
    },

    // ===== ESPORTS (4 — 100% EU & US trademark-safe) =====
    {
      id: 'esports_calcio', label: 'Calcio eSports', labelEn: 'Soccer eSports',
      shortSub: 'Console · Gol & Par.', shortSubEn: 'Console · Goals & Draws', category: 'esports',
      icon: 'esports_soccer', engine: 'score_free',
      accent: '#818CF8', accentRgb: '129,140,248', accent2: '#C8FF00',
      lightAccent: '#4338CA', lightAccentRgb: '67,56,202', lightAccent2: '#4D7C0F',
      defaults: { allowDraws: true, quickSteps: [1], unitLabel: 'Gol', unitLabelEn: 'Goals' },
      keywords: ['esports', 'calcio virtuale', 'virtual soccer', 'console', 'videogiochi', 'gaming', 'controller']
    },
    {
      id: 'esports_racing', label: 'Racing / Kart', labelEn: 'Racing / Kart',
      shortSub: 'Gare & Punti', shortSubEn: 'Races & Points', category: 'esports',
      icon: 'esports_racing', engine: 'score_free',
      accent: '#F43F5E', accentRgb: '244,63,94', accent2: '#38BDF8',
      lightAccent: '#BE123C', lightAccentRgb: '190,18,60', lightAccent2: '#0284C7',
      defaults: { allowDraws: false, quickSteps: [1, 3, 5], unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: ['racing', 'kart', 'corse', 'motorsport', 'sim racing', 'esports', 'gaming']
    },
    {
      id: 'esports_fighting', label: 'Picchiaduro', labelEn: 'Fighting Games',
      shortSub: 'Round 2 / 3 / 5', shortSubEn: 'Rounds 2 / 3 / 5', category: 'esports',
      icon: 'esports_fighting', engine: 'points_race',
      accent: '#FB7185', accentRgb: '251,113,133', accent2: '#38BDF8',
      lightAccent: '#BE123C', lightAccentRgb: '190,18,60', lightAccent2: '#0284C7',
      defaults: { target: 3, targetOptions: [2, 3, 5], winBy2: false, unitLabel: 'Round', unitLabelEn: 'Rounds' },
      keywords: ['picchiaduro', 'fighting', 'fighter', 'arena', 'round', 'esports', 'gaming']
    },
    {
      id: 'esports_fps', label: 'FPS / Arena', labelEn: 'FPS / Arena',
      shortSub: 'Round & Punteggio', shortSubEn: 'Rounds & Score', category: 'esports',
      icon: 'esports_fps', engine: 'score_free',
      accent: '#14B8A6', accentRgb: '20,184,166', accent2: '#F43F5E',
      lightAccent: '#0F766E', lightAccentRgb: '15,118,110', lightAccent2: '#BE123C',
      defaults: { allowDraws: true, quickSteps: [1], unitLabel: 'Round', unitLabelEn: 'Rounds' },
      keywords: ['fps', 'sparatutto', 'arena', 'shooter', 'esports', 'gaming', 'videogiochi']
    },

    // ===== PERSONALIZZATO / CUSTOM (1) =====
    {
      id: 'custom', label: 'Sport Personalizzato', labelEn: 'Custom Sport',
      shortSub: 'Nome & regole libere', shortSubEn: 'Custom name & rules', category: 'custom',
      icon: 'custom_sport', engine: 'score_free',
      accent: '#C084FC', accentRgb: '192,132,252', accent2: '#38BDF8',
      lightAccent: '#7E22CE', lightAccentRgb: '126,34,206', lightAccent2: '#0284C7',
      defaults: { allowDraws: true, quickSteps: [1], unitLabel: 'Punti', unitLabelEn: 'Points', customEngine: 'score_free' },
      keywords: ['altro', 'other', 'personalizzato', 'custom', 'nuovo sport', 'new sport', 'libero', 'generic']
    }
  ];

  var SPORTS_MAP = {};
  SPORTS_CATALOG.forEach(function(s) { SPORTS_MAP[s.id] = s; });
  // Legacy slug backward-compatibility aliases (never shown in catalog UI)
  SPORTS_MAP['subbuteo'] = SPORTS_MAP['calcio_tavolo'];
  SPORTS_MAP['teqball'] = SPORTS_MAP['calcio_tavolo_curvo'];

  function isEnglish() {
    return !!(global.TorneiI18n && global.TorneiI18n.getLang && global.TorneiI18n.getLang() === 'en');
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  function getSportMeta(sportId) {
    if (!sportId) return null;
    if (SPORTS_MAP[sportId]) return SPORTS_MAP[sportId];
    return {
      id: sportId,
      label: String(sportId).replace(/_/g, ' ').replace(/\b\w/g, function(c) { return c.toUpperCase(); }),
      labelEn: String(sportId).replace(/_/g, ' ').replace(/\b\w/g, function(c) { return c.toUpperCase(); }),
      shortSub: 'Punteggio libero',
      shortSubEn: 'Open score',
      category: 'custom',
      icon: 'custom_sport',
      engine: 'score_free',
      accent: '#C084FC',
      accentRgb: '192,132,252',
      accent2: '#38BDF8',
      lightAccent: '#7E22CE',
      lightAccentRgb: '126,34,206',
      lightAccent2: '#0284C7',
      defaults: { allowDraws: true, quickSteps: [1], unitLabel: 'Punti', unitLabelEn: 'Points' },
      keywords: []
    };
  }

  function getEffectiveEngine(sportId, sportConfig) {
    if (sportId === 'custom' && sportConfig && sportConfig.customEngine) {
      return sportConfig.customEngine;
    }
    var meta = getSportMeta(sportId);
    return meta ? meta.engine : 'points_race';
  }

  function getSportDisplayName(sportId, sportConfig) {
    if (sportId === 'custom' && sportConfig && sportConfig.customName && String(sportConfig.customName).trim()) {
      return String(sportConfig.customName).trim();
    }
    var meta = getSportMeta(sportId);
    if (!meta) return 'Sport';
    return isEnglish() ? (meta.labelEn || meta.label) : meta.label;
  }

  function getSportShortSub(sportObj) {
    if (!sportObj) return '';
    return isEnglish() ? (sportObj.shortSubEn || sportObj.shortSub || '') : (sportObj.shortSub || '');
  }

  function getCategoryLabel(catObj) {
    if (!catObj) return '';
    return isEnglish() ? (catObj.labelEn || catObj.label) : catObj.label;
  }

  function searchSports(query, category, recentIds) {
    var q = normalizeText(query);
    var cat = category || 'all';
    var recents = Array.isArray(recentIds) ? recentIds : [];

    return SPORTS_CATALOG.filter(function(s) {
      if (q) {
        var hay = normalizeText(
          s.label + ' ' + (s.labelEn || '') + ' ' + s.shortSub + ' ' + (s.shortSubEn || '') + ' ' + s.category + ' ' + (s.keywords || []).join(' ')
        );
        return hay.indexOf(q) !== -1;
      }
      if (cat === 'all') return true;
      if (cat === 'recent') return recents.indexOf(s.id) !== -1;
      return s.category === cat || s.id === 'custom';
    }).sort(function(a, b) {
      if (cat === 'recent' && !q) {
        return recents.indexOf(a.id) - recents.indexOf(b.id);
      }
      if (a.id === 'custom' && b.id !== 'custom') return 1;
      if (b.id === 'custom' && a.id !== 'custom') return -1;
      return 0;
    });
  }

  global.SPORTS_CATEGORIES = SPORTS_CATEGORIES;
  global.SPORTS_CATALOG = SPORTS_CATALOG;
  global.SPORTS_MAP = SPORTS_MAP;
  global.SPORT_SVG_ICONS = SPORT_SVG_ICONS;
  global.TorneiSports = {
    categories: SPORTS_CATEGORIES,
    catalog: SPORTS_CATALOG,
    map: SPORTS_MAP,
    icons: SPORT_SVG_ICONS,
    getMeta: getSportMeta,
    getEffectiveEngine: getEffectiveEngine,
    getDisplayName: getSportDisplayName,
    getShortSub: getSportShortSub,
    getCategoryLabel: getCategoryLabel,
    search: searchSports,
    normalizeText: normalizeText
  };
})(typeof window !== 'undefined' ? window : globalThis);

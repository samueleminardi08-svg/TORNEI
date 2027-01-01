/* =============================================================================
 * TORNEI Multi-Sport — Official Sports Rules & Smart Search Engine
 * 100% Offline-Ready, IT/EN Localized, Official Regulations for 36 Sports + Custom
 * ============================================================================= */
(function(global) {
  'use strict';

  function isEn() {
    return !!(global.TorneiI18n && global.TorneiI18n.getLang && global.TorneiI18n.getLang() === 'en');
  }

  function norm(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  var SEARCH_ALIASES = {
    calcetto: ['calcio_5', 'futsal'],
    calciotto: ['calcio_7'],
    'ping pong': ['ping_pong', 'tennistavolo'],
    'punto d\'oro': ['padel', 'beach_tennis', 'no-ad'],
    'punto de oro': ['padel', 'beach_tennis'],
    'golden point': ['padel', 'beach_tennis'],
    'no ad': ['padel', 'beach_tennis'],
    tiebreak: ['tennis', 'padel', 'beach_tennis', 'pallavolo', 'beach_volley'],
    'tie-break': ['tennis', 'padel', 'beach_tennis', 'pallavolo', 'beach_volley'],
    fuorigioco: ['calcio_11', 'esports_calcio', 'offside'],
    offside: ['calcio_11', 'esports_calcio'],
    kitchen: ['pickleball', 'non-volley'],
    '501': ['freccette', 'darts'],
    '301': ['freccette', 'darts'],
    checkout: ['freccette', 'double'],
    bust: ['freccette'],
    'palla 8': ['biliardo', '8-ball'],
    buca: ['biliardo', 'cornhole'],
    arrocco: ['scacchi'],
    'en passant': ['scacchi'],
    meta: ['rugby'],
    volano: ['badminton'],
    pallino: ['bocce'],
    strike: ['bowling'],
    spare: ['bowling'],
    girello: ['calciobalilla'],
    bandeja: ['padel'],
    airmail: ['cornhole']
  };

  function makeRule(it, en) {
    return { it: it, en: en };
  }

  var RULES_DB = {
    mini_tennis: makeRule({
      body: 'ITF / FITP Mini Tennis (Tie-Break Format)',
      summary: 'Versione agile del tennis basata su tie-break secchi ai 7, 10 o 15 punti, ideale per tornei rapidi singolare o doppio.',
      court: 'Campo ridotto o standard con rete bassa (80–91 cm) e palline depressurizzate (Red/Orange/Green) o standard.',
      scoring: 'Ogni scambio assegna 1 punto. Vince chi raggiunge il target (7, 10 o 15 punti) con almeno 2 punti di vantaggio (es. 10-8, altrimenti si continua a oltranza ai vantaggi).',
      fouls: 'Servizio fuori dal rettangolo diagonale dopo il secondo tentativo (doppio fallo), tocco della rete in gioco, doppio rimbalzo della palla.',
      keyRules: [
        'Primo servizio deciso a sorteggio: il primo giocatore serve 1 punto, poi ci si alterna ogni 2 punti.',
        'Cambio campo ogni 6 punti totali sommati.',
        'Il fallo volontario o doppio fallo assegna il punto all\'avversario.'
      ],
      glossary: [
        { term: 'Tie-Break ai 10 (Super TB)', def: 'Formula standard FITP/ITF usata spesso anche nei tornei amatoriali al posto del 3° set.' },
        { term: 'Mini-Break', def: 'Punto vinto dal giocatore che risponde al servizio avversario.' }
      ]
    }, {
      body: 'ITF Mini Tennis / Match Tie-Break',
      summary: 'Fast-paced tennis format played as direct tie-breaks to 7, 10, or 15 points.',
      court: 'Compact or standard court with lowered net and stage balls (Red/Orange/Green) or regular balls.',
      scoring: 'Rally scoring: 1 point per rally. First to target (7, 10, or 15) wins with a 2-point lead.',
      fouls: 'Double fault, touching the net during a live point, ball bouncing twice.',
      keyRules: [
        'First server serves 1 point, then serve rotates every 2 points.',
        'Players switch ends every 6 total points played.',
        'Every point must be won by a 2-point margin once tied near the target.'
      ],
      glossary: [
        { term: 'Mini-Break', def: 'Point won on the opponent\'s serve.' },
        { term: 'Deuce / Two Clear', def: 'Rule requiring a 2-point lead to close the tie-break.' }
      ]
    }),

    tennis: makeRule({
      body: 'ITF (International Tennis Federation) / FITP',
      summary: 'Sport di racchetta su campo diviso da rete; si gioca al meglio dei 3 o 5 set (nei tornei sociali spesso 1 set ai 6 o 9 game).',
      court: '23,77 m x 8,23 m (singolare) o 10,97 m (doppio). Altezza rete: 0,914 m al centro, 1,07 m ai pali.',
      scoring: 'Game: 0 → 15 → 30 → 40 → Game. Sul 40-40: Vantaggi (o Punto d\'Oro se No-Ad). Set: vince chi arriva a 6 game con 2 di scarto; sul 6-6 si gioca il Tie-Break ai 7 punti (scarto 2).',
      fouls: 'Doppio fallo al servizio, invasione di piede sulla riga di fondo (piede di fallo), tocco rete con corpo o racchetta, palla colpita prima che superi la rete.',
      keyRules: [
        'Servizio alternato ad ogni game; due tentativi di battuta per punto (Let se tocca il nastro ed entra nel box).',
        'Cambio campo alla fine di tutti i game dispari (1°, 3°, 5°...) e ogni 6 punti nel tie-break.',
        'Una palla che tocca anche minimamente la linea perimetrale è sempre buona (IN).'
      ],
      glossary: [
        { term: 'Ace', def: 'Servizio regolare che entra nel box senza che l\'avversario riesca a toccare la palla.' },
        { term: 'Break', def: 'Game vinto dal giocatore in risposta sul servizio dell\'avversario.' },
        { term: 'Let', def: 'Servizio che sfiora il nastro e cade nel rettangolo valido: la battuta si ripete senza penalità.' }
      ]
    }, {
      body: 'ITF (International Tennis Federation)',
      summary: 'Classic racket sport played in games and sets, usually best of 3 sets or 1 pro set.',
      court: '23.77m x 8.23m (singles) or 10.97m (doubles). Net height 0.914m at center.',
      scoring: 'Game points: 0, 15, 30, 40, Game (advantage or Golden Point at 40-40). Set won at 6 games (margin 2), 7-pt tie-break at 6-6.',
      fouls: 'Double fault, foot fault on baseline, touching net during point, double bounce.',
      keyRules: [
        'Serve alternates each game; two serve attempts per point.',
        'Change ends after odd-numbered games and every 6 points in a tie-break.',
        'Balls touching any part of the line are in.'
      ],
      glossary: [
        { term: 'Ace', def: 'Legal serve untouched by the receiver.' },
        { term: 'Let', def: 'Serve clipping the net cord and landing in; replayed.' }
      ]
    }),

    padel: makeRule({
      body: 'FIP (International Padel Federation) / FITP',
      summary: 'Sport di racchetta in gabbia chiusa con pareti in vetro e griglia metallica, giocato prevalentemente in doppio (o 1v1 in campo dedicato).',
      court: '20 m x 10 m recintato da pareti in vetro (fondo 4 m) e rete metallica. Rete centrale alta 0,88 m.',
      scoring: 'Identico al tennis (15-30-40-Game, set ai 6 game con tie-break ai 7 sul 6-6). Regola FIP ufficiale: Punto d\'Oro (No-Ad) sul 40-40 (chi risponde sceglie il lato del servizio).',
      fouls: 'Servizio colpito sopra l\'altezza della cintura, palla diretta contro la griglia avversaria prima del rimbalzo a terra, doppio rimbalzo, tocco rete.',
      keyRules: [
        'Il servizio si esegue dal basso (sotto la cintura) dopo un rimbalzo dietro la linea.',
        'Al servizio, se la palla dopo il rimbalzo nel box colpisce la griglia metallica è fallo (se tocca il vetro è valida).',
        'In gioco aperto è consentito far rimbalzare la palla sul proprio vetro per rimandarla dall\'altra parte.'
      ],
      glossary: [
        { term: 'Punto d\'Oro (No-Ad)', def: 'Sul 40-40 il punto secco decide il game; la coppia in risposta sceglie da che lato ricevere.' },
        { term: 'Bandeja / Vibora', def: 'Colpi aerei difensivi/offensivi tipici del padel per mantenere la posizione a rete.' }
      ]
    }, {
      body: 'FIP (International Padel Federation)',
      summary: 'Enclosed glass-and-mesh court sport combining tennis scoring with wall rebounds.',
      court: '20m x 10m enclosed court with glass walls and wire mesh; 0.88m center net.',
      scoring: '15-30-40-Game, sets to 6 games (7-pt tie-break at 6-6). Official FIP Golden Point at 40-40.',
      fouls: 'Underhand serve struck above waist height, ball hitting wire fence before bouncing, double bounce.',
      keyRules: [
        'Serve must bounce once behind the service line and be struck at or below waist height.',
        'After bouncing in the service box, hitting the glass is good, hitting the wire fence is a fault.',
        'Players may rebound balls off their own glass walls after a bounce.'
      ],
      glossary: [
        { term: 'Golden Point', def: 'Deciding point at 40-40; receivers choose the receiving box.' },
        { term: 'Bandeja', def: 'Controlled overhead slice used to keep net position.' }
      ]
    }),

    beach_tennis: makeRule({
      body: 'ITF Beach Tennis / FITP',
      summary: 'Sport su sabbia senza rimbalzo a terra: ogni scambio si gioca interamente al volo sopra una rete alta.',
      court: '16 m x 8 m (doppio) o 16 m x 4,5 m (singolare). Altezza rete: 1,70 m (femminile/misto) o 1,85 m (maschile pro).',
      scoring: 'Punteggio tennis 15-30-40-Game con Punto d\'Oro (No-Ad) sul 40-40. Set ai 6 game (o 4 game), tie-break ai 7 punti. Eventuale 3° set sostituito da Super Tie-Break ai 10 punti.',
      fouls: 'La palla tocca la sabbia nel proprio campo, servizio singolo fallito (non esiste secondo servizio!), invasione oltre la rete.',
      keyRules: [
        'Un SOLO servizio per punto e non si ripete il Let: se tocca il nastro ed entra è valido.',
        'Nel doppio misto ITF gli uomini devono servire dal basso (underhand).',
        'Non è ammesso far rimbalzare la palla: tutti i colpi sono al volo.'
      ],
      glossary: [
        { term: 'Let Non Valido (Play On)', def: 'Se la battuta tocca il nastro ed entra nel campo avversario il punto continua normalmente.' },
        { term: 'Super Tie-Break (STB)', def: 'Tie-break ai 10 punti (con 2 di scarto) al posto del terzo set.' }
      ]
    }, {
      body: 'ITF Beach Tennis',
      summary: 'Fast volley-only sand court game with no ground bounces and a single serve.',
      court: '16m x 8m (doubles) or 16m x 4.5m (singles) on sand. Net height 1.70m–1.85m.',
      scoring: '15-30-40-Game with No-Ad Golden Point at 40-40. Sets to 6 games + 7-pt tie-break; Match Tie-Break to 10.',
      fouls: 'Ball touching sand inside court, single serve fault, net touch.',
      keyRules: [
        'Only ONE serve per point — no second serve.',
        'No serve let: if the ball clips the net and lands in, play continues.',
        'All shots are played in the air (no bounce allowed).'
      ],
      glossary: [
        { term: 'Golden Point', def: 'Deciding point at 40-40 (receivers cannot change side).' },
        { term: 'Match Tie-Break', def: 'First to 10 points (by 2) deciding the final set.' }
      ]
    }),

    ping_pong: makeRule({
      body: 'ITTF (International Table Tennis Federation)',
      summary: 'Sport di precisione su tavolo con pallina ultraleggera; scambi rapidissimi a effetto e rotazione.',
      court: 'Tavolo lungo 2,74 m, largo 1,525 m, alto 76 cm; rete alta 15,25 cm. Pallina 40 mm.',
      scoring: 'Set agli 11 punti (o 21 in formule tradizionali) con almeno 2 punti di scarto (ai vantaggi dal 10-10). Incontri al meglio dei 3, 5 o 7 set.',
      fouls: 'Servizio coperto dal corpo/braccio, palla non lanciata verticalmente di almeno 16 cm, appoggio della mano libera sul tavolo, doppio rimbalzo.',
      keyRules: [
        'Il servizio cambia ogni 2 punti (ogni 5 nella formula ai 21); sul 10-10 (deuce) alterna a ogni punto.',
        'Al servizio la pallina deve prima rimbalzare sul proprio campo e poi su quello avversario.',
        'Durante lo scambio la pallina va colpita dopo esatta 1 volta di rimbalzo (niente colpi al volo sul tavolo!).'
      ],
      glossary: [
        { term: 'Let al Servizio', def: 'Battuta che sfiora la rete e cade nel campo avversario: si ripete sempre senza limite.' },
        { term: 'Spigolo / Edge', def: 'Palla che colpisce il bordo superiore del tavolo è valida; la parete laterale verticale è fuori.' }
      ]
    }, {
      body: 'ITTF (International Table Tennis Federation)',
      summary: 'High-speed racket sport played on a table divided by a low net.',
      court: 'Table 2.74m x 1.525m x 0.76m high; net 15.25cm high; 40mm ball.',
      scoring: 'Games to 11 points (must win by 2). Matches are best of 3, 5, or 7 games.',
      fouls: 'Hiding ball on serve, toss under 16cm, touching table with free hand, volleying over the table.',
      keyRules: [
        'Serve switches every 2 points, or every 1 point from 10-10 deuce.',
        'Service must bounce on your side first, then cross to opponent\'s side.',
        'Hitting the top edge of the table is in; hitting the vertical side is out.'
      ],
      glossary: [
        { term: 'Edge Ball', def: 'Shot clipping the top horizontal edge counts as in.' },
        { term: 'Topspin', def: 'Forward spin creating a sharp dip onto the opponent\'s side.' }
      ]
    }),

    badminton: makeRule({
      body: 'BWF (Badminton World Federation)',
      summary: 'Sport con volano giocato interamente al volo; lo scambio richiede riflessi e grande agilità.',
      court: '13,40 m x 5,18 m (singolare) o 6,10 m (doppio). Altezza rete: 1,55 m ai pali, 1,524 m al centro.',
      scoring: 'Al meglio dei 3 set ai 21 punti con scarto di 2 (sul 29-29 vince chi arriva per primo a 30!). Rally-point: ogni scambio assegna 1 punto.',
      fouls: 'Servizio colpito sopra la vite inferiore/1,15 m dal suolo, invasione sotto o sopra la rete, doppio tocco, contatto con il volano prima che attraversi la rete.',
      keyRules: [
        'Chi vince lo scambio conquista il punto e il turno di servizio.',
        'Il servizio si batte in diagonale; punteggio pari da destra, dispari da sinistra.',
        'Il volano che tocca il nastro e prosegue nell\'area valida (servizio o scambio) è sempre valido.'
      ],
      glossary: [
        { term: 'Clear / Lob', def: 'Colpo alto verso il fondo campo avversario per respingere l\'attacco.' },
        { term: 'Drop / Smorzata', def: 'Colpo morbido che fa cadere il volano subito oltre la rete.' }
      ]
    }, {
      body: 'BWF (Badminton World Federation)',
      summary: 'Fastest racket sport using a feathered shuttlecock played entirely on the volley.',
      court: '13.4m x 5.18m (singles) or 6.1m (doubles); net 1.524m center height.',
      scoring: 'Best of 3 games to 21 points (rally scoring, 2-point lead, golden cap at 30).',
      fouls: 'Serve contact above 1.15m waist limit, touching net, double hit, reaching over net.',
      keyRules: [
        'Rally winner scores a point and serves next.',
        'Serve diagonally from the right box on even scores, left box on odd scores.',
        'If the shuttle clips the net and lands in, play continues.'
      ],
      glossary: [
        { term: 'Smash', def: 'Steep, high-velocity downward overhead attack.' },
        { term: 'Drop Shot', def: 'Soft shot falling closely behind the net.' }
      ]
    }),

    squash: makeRule({
      body: 'WSF (World Squash Federation)',
      summary: 'Sport indoor in campo chiuso su 4 pareti: i giocatori condividono lo spazio alternandosi a colpire la pallina verso il muro frontale.',
      court: '9,75 m x 6,40 m con parete frontale (linea alta OUT a 4,57 m e piastra bassa TIN a 0,48 m).',
      scoring: 'PAR (Point-a-Rally) agli 11 punti per set (al meglio dei 3 o 5 set), con scarto di 2 dal 10-10.',
      fouls: 'Colpire la piastra TIN, oltrepassare la linea OUT, doppio rimbalzo a terra, ostruire l\'avversario (Let / Stroke).',
      keyRules: [
        'Al servizio almeno un piede deve stare dentro il quadrato di battuta; la palla deve colpire il muro frontale sopra la linea di servizio e cadere nel quarto posteriore opposto.',
        'I muri laterali e posteriore possono essere usati liberamente prima o dopo il rimbalzo.',
        'Ogni giocatore deve lasciare spazio libero e linea di tiro all\'avversario (regola Let/Stroke).'
      ],
      glossary: [
        { term: 'Let', def: 'Interferenza involontaria: lo scambio viene ripetuto.' },
        { term: 'Stroke', def: 'Interferenza chiara su palla vincente o pericolo di colpo: punto assegnato direttamente.' },
        { term: 'Nick', def: 'Colpo perfetto nell\'angolo tra pavimento e parete laterale che muore senza rimbalzo.' }
      ]
    }, {
      body: 'WSF (World Squash Federation)',
      summary: 'Closed 4-wall indoor racket sport where players alternate hitting the ball to the front wall.',
      court: '9.75m x 6.40m court with front wall out line (4.57m) and bottom tin (0.48m).',
      scoring: 'Best of 3 or 5 games using PAR (Point-a-Rally) to 11 points (win by 2 at 10-10).',
      fouls: 'Hitting the tin, ball above out line, double bounce, blocking opponent access.',
      keyRules: [
        'Serve must hit front wall above service line and land in the opposite back quarter.',
        'Side and back walls are in play unless hitting the out line.',
        'Players must clear the ball to avoid Let or Stroke calls.'
      ],
      glossary: [
        { term: 'Let / Stroke', def: 'Interference rulings: Let replays the point; Stroke awards the point.' },
        { term: 'Tin', def: 'Lower metal strip on the front wall; hitting it loses the rally.' }
      ]
    }),

    pickleball: makeRule({
      body: 'USAP / IFP (International Federation of Pickleball)',
      summary: 'Sport di racchetta su campo compatto che unisce elementi di tennis, ping pong e badminton con racchette piene e palla forata.',
      court: '13,41 m x 6,10 m con rete alta 86 cm al centro e fascia "Non-Volley Zone" (Kitchen) larga 2,13 m per lato.',
      scoring: 'Set agli 11 punti (o 15/21 in torneo), scarto di 2. Tradizionalmente i punti si marcano su battuta o con formula Rally Scoring di torneo.',
      fouls: 'Colpire al volo con piedi nella Kitchen (o sulla sua linea), violazione regola del doppio rimbalzo iniziale, servizio sopra la cintura.',
      keyRules: [
        'Regola dei Due Rimbalzi: dopo il servizio (1° rimbalzo) e la risposta (2° rimbalzo), si può iniziare a colpire al volo.',
        'Divieto assoluto di schiacciare o colpire al volo dentro la Kitchen (Non-Volley Zone).',
        'Servizio dal basso verso l\'alto sotto il livello della vita, oltre la Kitchen avversaria.'
      ],
      glossary: [
        { term: 'Kitchen (NVZ)', def: 'Zona di 2,13 m sotto rete dove è vietato colpire al volo (si può entrare solo se la palla è prima rimbalzata).' },
        { term: 'Dink', def: 'Colpo morbido ad arco dentro la Kitchen avversaria per impedire lo smash.' }
      ]
    }, {
      body: 'USA Pickleball / Global Pickleball Rules',
      summary: 'Compact paddle sport played with perforated plastic ball and a 7-foot No-Volley Zone.',
      court: '20ft x 44ft (6.10m x 13.41m), center net 34in, 7ft Non-Volley Zone (Kitchen).',
      scoring: 'Games to 11 (win by 2), or 15/21 in tournament play.',
      fouls: 'Volleying inside the Kitchen, breaking the double-bounce rule, overhead serve.',
      keyRules: [
        'Two-Bounce Rule: serve must bounce, return must bounce, then volleys are allowed.',
        'No volleying while standing in or stepping on the Kitchen line.',
        'Underhand serve must clear the opposing Kitchen.'
      ],
      glossary: [
        { term: 'The Kitchen', def: '7ft Non-Volley Zone near the net.' },
        { term: 'Dink', def: 'Soft arc shot dropped into the opponent\'s Kitchen.' }
      ]
    }),

    calcio_5: makeRule({
      body: 'FIFA Futsal / FIGC Divisione Calcio a 5',
      summary: 'Calcio indoor/outdoor 5 contro 5 con pallone a rimbalzo controllato, ritmi alti e sostituzioni volanti illimitate.',
      court: '38–42 m x 20–25 m (amatoriale ~36x18 m). Porte 3 m x 2 m. Squadre da 5 giocatori (4 + portiere).',
      scoring: '1 punto per ogni gol segnato. Classifica: 3 pt Vittoria, 1 pt Pareggio, 0 pt Sconfitta. Due tempi da 20 min effettivi (o 25-30 amatoriali).',
      fouls: 'Falli cumulativi: al 6° fallo di squadra in un tempo si batte tiro libero diretto dai 10 metri senza barriera! Espulsione = 2 min in inferiorità numerica.',
      keyRules: [
        'Rimesse laterali e angoli si battono con i PIEDI sulla linea (entro 4 secondi).',
        'Retropassaggio al portiere vietato se ha già toccato palla nella stessa azione nella propria metà campo (limite 4 sec).',
        'Sostituzioni illimitate nella zona cambi senza fermare il gioco.'
      ],
      glossary: [
        { term: 'Tiro Libero dai 10m', def: 'Punizione senza barriera assegnata automaticamente dal 6° fallo cumulativo per tempo.' },
        { term: 'Regola dei 4 Secondi', def: 'Tempo massimo per rimessa laterale, angolo, punizione o possesso del portiere nella propria metà.' }
      ]
    }, {
      body: 'FIFA Futsal Rules',
      summary: 'Fast-paced 5v5 indoor/court soccer played with a low-bounce ball and unlimited flying subs.',
      court: '38–42m x 20–25m; goals 3m x 2m. 5 players per side.',
      scoring: '1 point per goal. 2 halves of 20 min stop-clock (or 25–30 min running).',
      fouls: 'Accumulated fouls: from the 6th team foul per half, opponent shoots a 10m penalty without wall.',
      keyRules: [
        'Kick-ins replace throw-ins (4-second limit).',
        'Red card removes player permanently; team plays 1 down for 2 minutes or until conceding.',
        'Back-pass to goalkeeper restricted to one touch per possession in own half.'
      ],
      glossary: [
        { term: '10m Second Penalty', def: 'Direct shot without wall awarded on 6th+ accumulated foul per half.' },
        { term: '4-Second Rule', def: 'Restart countdown for kick-ins, corners, and goalkeeper control.' }
      ]
    }),

    calcio_7: makeRule({
      body: 'FIGC / Regolamento Calcio a 7 e 8 Amatoriale',
      summary: 'Formula intermedia tra calcetto e calcio a 11, senza fuorigioco ma con porte più ampie e ritmo dinamico.',
      court: '50–65 m x 30–40 m. Porte 5–6 m x 2 m. Squadre da 7 o 8 giocatori incluso portiere.',
      scoring: '1 punto a gol. Classifica: 3 Vittoria / 1 Pareggio / 0 Sconfitta. Due tempi da 25–30 minuti.',
      fouls: 'Calci di punizione diretti e indiretti, rigori dall\'area ridotta, ammonizioni ed espulsioni (in molti tornei espulsione definitiva con cambio dopo 5–10 min o senza).',
      keyRules: [
        'NON esiste la regola del fuorigioco.',
        'Rimesse laterali effettuate con le MANI (stile calcio a 11) o con i piedi secondo regolamento locale.',
        'Sostituzioni volanti consentite con consenso arbitrale a gioco fermo.'
      ],
      glossary: [
        { term: 'Sostituzioni Volanti', def: 'Cambi illimitati che permettono ai giocatori sostituiti di rientrare.' },
        { term: 'Retropassaggio', def: 'Il portiere non può prendere con le mani un passaggio volontario di piede del compagno.' }
      ]
    }, {
      body: '7-a-Side / 8-a-Side Amateur Soccer',
      summary: 'Mid-sized soccer format with larger goals, fast pace, and no offside rule.',
      court: '50–65m x 30–40m; goals ~5–6m x 2m. 7 or 8 players per side.',
      scoring: '1 point per goal. Standard 3-1-0 league points.',
      fouls: 'Direct/indirect free kicks, penalties, yellow/red cards.',
      keyRules: [
        'No offside rule.',
        'Rolling substitutions are permitted at stoppages.',
        'Back-pass with the foot cannot be handled by the goalkeeper.'
      ],
      glossary: [
        { term: 'Rolling Subs', def: 'Substituted players may re-enter later in the match.' }
      ]
    }),

    calcio_11: makeRule({
      body: 'IFAB / FIFA Laws of the Game',
      summary: 'Il gioco ufficiale del calcio a 11 giocatori con regola del fuorigioco e due tempi da 45 minuti.',
      court: '90–120 m x 45–90 m. Porte 7,32 m x 2,44 m. Area di rigore 16,5 m, dischetto rigore a 11 m.',
      scoring: '1 punto a gol. Vittoria 3 punti, Pareggio 1, Sconfitta 0. Eventuali tempi supplementari (2x15\') + rigori in eliminazione diretta.',
      fouls: 'Falli diretti (sanzionabili anche con rigore in area), indiretti, cartellino giallo (ammonizione, doppio giallo = rosso) e cartellino rosso (espulsione immediata).',
      keyRules: [
        'Fuorigioco (Regola 11): un attaccante è in posizione irregolare se si trova più vicino alla porta rispetto al pallone e al penultimo avversario al momento del passaggio.',
        'Fallo di mano volontario o braccio che aumenta innaturalmente il volume corporeo viene punito.',
        'Rimesse laterali con entrambe le mani da dietro la testa senza staccare i piedi da terra.'
      ],
      glossary: [
        { term: 'Fuorigioco (Offside)', def: 'Posizione oltre penultimo difensore e linea palla quando un compagno gioca il pallone in avanti.' },
        { term: 'Calcio di Rigore', def: 'Tiro dagli 11 metri per fallo diretto commesso dal difendente nella propria area.' }
      ]
    }, {
      body: 'IFAB / FIFA Laws of the Game',
      summary: 'Official 11v11 association football with offside law and 90-minute match duration.',
      court: '90–120m x 45–90m; goals 7.32m x 2.44m. Penalty spot at 11m.',
      scoring: '1 point per goal; 3-1-0 table points. Knockout ties may go to extra time (2x15m) + penalties.',
      fouls: 'Direct/indirect free kicks, penalty kicks, yellow cards (2 = red) and straight red cards.',
      keyRules: [
        'Offside Law 11 applies in the opponent\'s half.',
        'Throw-ins must use two hands overhead with both feet on the ground.',
        'Handball is penalized on deliberate touch or unnatural arm extension.'
      ],
      glossary: [
        { term: 'Offside', def: 'Attacker ahead of ball and second-last defender when ball is played.' },
        { term: 'Clean Sheet', def: 'Match completed without conceding a goal.' }
      ]
    }),

    basket: makeRule({
      body: 'FIBA / FIP (5 contro 5)',
      summary: 'Pallacanestro classica a 4 quarti: due squadre di 5 giocatori cercano il canestro avversario sotto la pressione dei 24 secondi.',
      court: '28 m x 15 m, canestro alto 3,05 m, arco dei 3 punti a 6,75 m (FIBA) / 7,24 m (pro USA).',
      scoring: 'Tiro Libero = +1 pt, Canestro dentro l\'arco = +2 pt, Canestro oltre l\'arco = +3 pt. 4 quarti da 10 minuti FIBA (no pareggi: OT da 5 min).',
      fouls: 'Massimo 5 falli personali a giocatore (6 in NBA). Bonus di squadra dal 5° fallo per quarto = 2 tiri liberi automatici su ogni fallo subito.',
      keyRules: [
        'Cronometro azioni: 24 secondi per concludere a canestro (14s dopo rimbalzo offensivo), 8s per superare la metà campo.',
        'Infrazioni chiave: Passi (più di due passi senza palleggiare), Doppio Palleggio, 3 secondi in area avversaria, Campo (tornare indietro).',
        'Non esistono pareggi: parità a fine Q4 porta ai tempi supplementari (OT).'
      ],
      glossary: [
        { term: 'And-One (Gioco da 3/4 pt)', def: 'Canestro realizzato nonostante il fallo subito + tiro libero supplementare.' },
        { term: 'Bonus Tiri Liberi', def: 'Dal 5° fallo di squadra in un quarto ogni fallo manda l\'avversario in lunetta.' }
      ]
    }, {
      body: 'FIBA Official Basketball Rules',
      summary: 'Classic 5v5 basketball played over four quarters with no ties allowed.',
      court: '28m x 15m court, 3.05m rim, 6.75m 3-point arc.',
      scoring: 'Free Throw = +1, Field Goal inside arc = +2, Three-Pointer = +3. 4x10m quarters + 5m OTs.',
      fouls: '5 personal fouls foul out; team penalty after 4 team fouls per quarter (2 FTs).',
      keyRules: [
        '24-second shot clock; 8 seconds to advance past half-court.',
        'Key violations: Traveling, Double Dribble, 3-second key violation, Backcourt.',
        'Tied games continue into 5-minute overtime periods until a winner emerges.'
      ],
      glossary: [
        { term: 'Bonus / Penalty', def: 'Automatic free throws on non-shooting fouls after 4 team fouls in a quarter.' },
        { term: 'And-One', def: 'Made basket with a foul plus 1 bonus free throw.' }
      ]
    }),

    basket_3v3: makeRule({
      body: 'FIBA 3x3 Official Rules',
      summary: 'Pallacanestro a metà campo veloce e intensa 3 contro 3 su un solo canestro: vince chi raggiunge 21 punti o guida dopo 10 minuti.',
      court: 'Metà campo regolare (15 m x 11 m), 1 solo canestro, arco da 2 punti.',
      scoring: 'Canestro dentro l\'arco = +1 pt (equivalente a 2 nel 5v5), Tiro oltre l\'arco = +2 pt! Vittoria anticipata a 21 punti oppure ai 10 minuti (+ OT al primo che fa 2 pt).',
      fouls: 'Nessun limite di falli personali, ma al 7° fallo di squadra = 2 tiri liberi; dal 10° = 2 tiri liberi + possesso!',
      keyRules: [
        'Check ball obbligatorio a inizio possesso dietro l\'arco.',
        'Su rimbalzo difensivo o recupero bisogna "pulire" portando entrambi i piedi fuori dall\'arco dei 2 punti prima di poter tirare.',
        'Possesso massimo 12 secondi! Dopo un canestro subito il gioco riparte subito senza rimessa dal fondo.'
      ],
      glossary: [
        { term: 'Pulire / Clear the Ball', def: 'Uscire con palla ed entrambi i piedi oltre l\'arco dopo aver riconquistato la palla.' },
        { term: 'Shot Clock 12s', def: 'Tempo massimo ridotto per ogni azione offensiva.' }
      ]
    }, {
      body: 'FIBA 3x3 Official Rules',
      summary: 'Half-court streetball 3v3 format: first to 21 points or leader after 10 minutes wins.',
      court: '15m x 11m half-court, single hoop, 12-second shot clock.',
      scoring: 'Inside arc = +1 pt, Outside arc = +2 pts. OT won by first team to score 2 points.',
      fouls: 'Team fouls: 7th–9th = 2 FTs; 10th+ = 2 FTs + ball possession.',
      keyRules: [
        'Clear the ball behind the 2-point arc on defensive rebounds or steals.',
        'No check-ball after made baskets — opponent simply dribbles out from under the hoop.',
        'Overtime: first team to score 2 points wins.'
      ],
      glossary: [
        { term: 'Clear the Ball', def: 'Take both feet and ball behind the 2pt arc after a change of possession.' }
      ]
    }),

    pallamano: makeRule({
      body: 'IHF (International Handball Federation)',
      summary: 'Sport di squadra rapido con palla da lanciare nella porta avversaria senza mai calpestare l\'area del portiere.',
      court: '40 m x 20 m; porte 3 m x 2 m protette da area semicircolare dei 6 metri.',
      scoring: '1 punto a gol. Classifica 3-1-0 (o 2-1-0 IHF). Due tempi da 30 minuti (ridotti nei tornei amatoriali).',
      fouls: 'Trattenute e spinte punite con punizione dei 9m o rigore dei 7m; ammonizione (giallo), esclusione temporanea di 2 minuti, squalifica (rosso).',
      keyRules: [
        'Massimo 3 passi senza palleggiare e massimo 3 secondi da fermo con palla in mano.',
        'Solo il portiere può stare nell\'area dei 6 m (attaccanti possono saltarci dentro tirando prima di atterrare).',
        'Non è permesso toccare la palla con piedi o gambe sotto al ginocchio (tranne parata del portiere).'
      ],
      glossary: [
        { term: 'Tiro dai 7 metri', def: 'Calcio/tiro di rigore assegnato quando viene interrotta una chiara occasione da gol.' },
        { term: 'Esclusione 2 Minuti', def: 'La squadra gioca con un giocatore in meno per 2 minuti dopo un fallo grave.' }
      ]
    }, {
      body: 'IHF (International Handball Federation)',
      summary: 'Fast indoor court sport where 7 players pass and shoot the ball past the 6m goalkeeper arc.',
      court: '40m x 20m court, 3m x 2m goals, 6m crease.',
      scoring: '1 point per goal. Two 30-minute halves.',
      fouls: 'Free throw at 9m, 7m penalty throw on clear scoring chance, 2-minute suspension, red card.',
      keyRules: [
        'Max 3 steps without dribbling and 3 seconds holding still.',
        'Court players cannot land inside the 6m crease while touching the ball.',
        'No touching the ball below the knee.'
      ],
      glossary: [
        { term: '7-Meter Throw', def: 'Penalty shot awarded when a clear goal chance is illegally stopped.' }
      ]
    }),

    rugby: makeRule({
      body: 'World Rugby (Union / Touch / Sevens)',
      summary: 'Sport di squadra in cui si avanza portando la palla ovale in mano e passando SOLO all\'indietro per schiacciare oltre la linea di meta.',
      court: 'Campo 100 m x 70 m con aree di meta e pali ad H (traversa a 3 m).',
      scoring: 'Meta (Try) = +5 pt, Trasformazione (Conversion) = +2 pt, Punizione piazzata o Drop Goal = +3 pt.',
      fouls: 'Passaggio in avanti (In-avanti), fuorigioco rispetto al portatore/ruck, placcaggio alto sopra la linea delle spalle, placcaggio in aria.',
      keyRules: [
        'La palla NON può mai essere passata con le mani in avanti: solo di lato o indietro.',
        'Si può calciare in avanti, ma i compagni davanti al calciatore sono in fuorigioco fino al ritorno/superamento.',
        'Un giocatore placcato a terra deve rilasciare immediatamente il pallone.'
      ],
      glossary: [
        { term: 'Meta (Try)', def: 'Schiacciare la palla a terra con pressione controllata nell\'area di meta avversaria (+5 punti).' },
        { term: 'Drop Goal', def: 'Calcio di rimbalzo in gioco aperto che centra i pali sopra la traversa (+3 punti).' }
      ]
    }, {
      body: 'World Rugby Official Laws',
      summary: 'Invasion game where teams pass backwards and kick to ground the oval ball in the try zone.',
      court: '100m x 70m pitch with in-goal try zones and H-shaped goal posts.',
      scoring: 'Try = +5 pts, Conversion = +2 pts, Penalty Goal / Drop Goal = +3 pts.',
      fouls: 'Forward pass, knock-on, offside, high tackle above the shoulder line.',
      keyRules: [
        'Hand passes must strictly go sideways or backwards.',
        'Tackled players must release the ball immediately.',
        'Yellow card = 10 minutes sin-bin (2m in 7s); Red card = permanent.'
      ],
      glossary: [
        { term: 'Try', def: 'Grounding the ball in the opponent\'s in-goal area for 5 points.' },
        { term: 'Drop Goal', def: 'Drop-kicking the ball between the posts during open play for 3 points.' }
      ]
    }),

    pallavolo: makeRule({
      body: 'FIVB / FIPAV',
      summary: 'Sport di squadra su rete alta senza contatto: massimo 3 tocchi per mandare la palla nel campo opposto prima che tocchi terra.',
      court: '18 m x 9 m divisi dalla rete (alta 2,43 m uomini / 2,24 m donne) e linea d\'attacco a 3 m.',
      scoring: 'Al meglio dei 3 o 5 set ai 25 punti (Rally-Point System, scarto di 2). Eventuale set decisivo (Tie-Break) ai 15 punti (scarto 2).',
      fouls: 'Invasione di rete o di piede oltre linea centrale, doppio tocco individuale (tranne 1° tocco di ricezione/muro), fallo di posizione/rotazione, palla accompagnata.',
      keyRules: [
        'Massimo 3 tocchi di squadra (il tocco di muro NON conta nei 3 tocchi).',
        'A ogni cambio palla si ruota di una posizione in senso orario.',
        'Il Libero gioca solo in seconda linea, non può schiacciare sopra il bordo superiore né murare.'
      ],
      glossary: [
        { term: 'Muro (Block)', def: 'Azione di intercettazione sopra il bordo superiore della rete; non conta come tocco dei 3.' },
        { term: 'Libero', def: 'Specialista difensivo con maglia di colore diverso, limitato alla seconda linea.' }
      ]
    }, {
      body: 'FIVB Official Volleyball Rules',
      summary: '6v6 net sport allowing up to 3 team hits per side to return the ball over the net.',
      court: '18m x 9m divided by net (2.43m men / 2.24m women) with 3m attack line.',
      scoring: 'Best of 3 or 5 rally-point sets to 25 (win by 2); deciding 5th/3rd set to 15.',
      fouls: 'Four hits, double contact, lift/catch, net touch, center-line foot fault, rotation error.',
      keyRules: [
        'Block touches do not count toward the 3-hit limit.',
        'Team rotates clockwise whenever winning serve back.',
        'Back-row players cannot jump-attack inside the 3m zone above net height.'
      ],
      glossary: [
        { term: 'Libero', def: 'Back-row defensive specialist wearing a contrasting jersey.' }
      ]
    }),

    beach_volley: makeRule({
      body: 'FIVB Beach Volleyball Rules',
      summary: 'Sfida 2 contro 2 su sabbia con regole più severe sul palleggio e nessun tocco conteggiato al muro come extra.',
      court: '16 m x 8 m su sabbia (niente linea dei 3 m). Rete: 2,43 m uomini / 2,24 m donne.',
      scoring: 'Al meglio dei 3 set ai 21 punti (scarto 2); eventuale 3° set Tie-Break ai 15 punti (scarto 2).',
      fouls: 'Muro conta come 1° tocco! Palleggio in attacco vietato se la traiettoria non è perpendicolare alle spalle (pallonetto aperto sanzionato: si usano solo nocche/pokey o colpi netti).',
      keyRules: [
        'ATTENZIONE: Nel Beach Volley il tocco di MURO CONTA come primo dei 3 tocchi di squadra!',
        'Cambio campo ogni 7 punti totali nei set ai 21 e ogni 5 punti nel tie-break ai 15.',
        'È vietato il pallonetto morbido con i polpastrelli ("dink"): si deve usare o il palleggio netto o le nocche chiuse (pokey).'
      ],
      glossary: [
        { term: 'Pokey / Nocche', def: 'Tocco d\'attacco con nocche o dita rigide unite, consentito al posto del pallonetto aperto.' },
        { term: 'Muro = 1° Tocco', def: 'Differenza chiave rispetto all\'indoor: dopo il muro restano solo 2 tocchi.' }
      ]
    }, {
      body: 'FIVB Beach Volleyball Rules',
      summary: '2v2 sand volleyball with strict hand-setting rules and where a block counts as the first team hit.',
      court: '16m x 8m sand court; no 3m attack line.',
      scoring: 'Best of 3 sets to 21 pts (win by 2); 3rd set to 15 pts.',
      fouls: 'Open-hand tips/dinks, double hits, touching net, 4 hits (since block counts as #1).',
      keyRules: [
        'Block counts as 1 of the 3 allowed team contacts.',
        'Switch sides every 7 points (every 5 in the 15-pt tie-break).',
        'No open-hand dinks allowed; use closed knuckles (pokey) or clean hits.'
      ],
      glossary: [
        { term: 'Pokey', def: 'Knuckle shot used legally to place the ball over the net.' }
      ]
    }),

    footvolley: makeRule({
      body: 'FIFv (International Footvolley Federation)',
      summary: 'Unisce le regole del beach volley alla tecnica calcistica: si gioca sulla sabbia senza mai usare mani o braccia.',
      court: '18 m x 9 m (o 16 m x 8 m) su sabbia, rete alta 2,20 m (uomini) / 2,00 m (donne).',
      scoring: 'Set ai 18 punti (o 15/21) con almeno 2 punti di scarto, al meglio dei 3 set.',
      fouls: 'Qualsiasi tocco con mano/braccio, doppio tocco consecutivo dello stesso giocatore, tocco di rete.',
      keyRules: [
        'Consentiti massimo 3 tocchi di squadra con piedi, testa, petto o spalle (mai mani/braccia).',
        'Il giocatore non può toccare due volte di fila il pallone.',
        'Cambio campo ogni 6 punti totali sommati.'
      ],
      glossary: [
        { term: 'Shark Attack', def: 'Schiacciata spettacolare di piede sopra la rete tenendo la gamba in alto.' }
      ]
    }, {
      body: 'FIFv Footvolley Rules',
      summary: 'Beach volleyball played using soccer skills — feet, chest, and head only, zero hands/arms.',
      court: 'Sand court 18m x 9m (or 16m x 8m), net height 2.20m.',
      scoring: 'Best of 3 sets to 18 points (win by 2).',
      fouls: 'Hand/arm contact, consecutive hits by same player, net touch.',
      keyRules: [
        'Up to 3 team touches without using hands or arms.',
        'Serve is kicked from behind the baseline over a mound of sand.',
        'Switch ends every 6 points.'
      ],
      glossary: [
        { term: 'Shark Attack', def: 'Acrobatic overhead foot spike across the net.' }
      ]
    }),

    calcio_tavolo_curvo: makeRule({
      body: 'FITEQ / Regolamento Calcio-Tavolo Curvo',
      summary: 'Sfida di precisione con pallone su tavolo curvo diviso da pannello centrale rigido: tocchi tecnici e controllo perfetto senza mani.',
      court: 'Tavolo curvo 3 m x 1,5 m con rete centrale rigida in policarbonato.',
      scoring: 'Al meglio dei 3 set ai 12 punti (o 15). Nel set decisivo si richiede lo scarto di 2 punti.',
      fouls: 'Tocco con mani/braccia, due tocchi consecutivi con la stessa parte del corpo, appoggiarsi o toccare il tavolo.',
      keyRules: [
        'Massimo 3 tocchi prima di rimandare la palla al di là della rete.',
        'Non si può colpire la palla due volte consecutive con lo stesso lato/parte del corpo.',
        'Se la palla colpisce lo spigolo ("Edgeball") e cambia traiettoria il punto si ripete!'
      ],
      glossary: [
        { term: 'Edgeball', def: 'Rimbalzo sullo spigolo del tavolo che devia il pallone: fa ripetere lo scambio.' }
      ]
    }, {
      body: 'Curved Table Football Rules',
      summary: 'Technical ball-control game played across a curved table without using hands or touching the table.',
      court: '3m x 1.5m curved table with solid center divider.',
      scoring: 'Best of 3 sets to 12 points (win by 2 in deciding set).',
      fouls: 'Hand touch, touching table, hitting twice consecutively with same body part.',
      keyRules: [
        'Maximum 3 touches per return.',
        'Cannot use the exact same body part twice in a row.',
        'Edgeball deflection replays the rally.'
      ],
      glossary: [
        { term: 'Edgeball', def: 'Shot grazing the table edge and bouncing away; replayed.' }
      ]
    }),

    racchettoni: makeRule({
      body: 'Tornei Italiani Racchettoni / Spiaggia',
      summary: 'Sfida classica da spiaggia con racchettoni in legno: vince chi forza l\'errore avversario o conclude gli scambi rapidi al volo.',
      court: 'Campo libero o tracciato su sabbia (~14 m x 6 m) con rete bassa ~1,50–1,70 m.',
      scoring: 'Corsa a 11, 15 o 21 punti con scarto di 2 ai vantaggi.',
      fouls: 'Palla fuori dai limiti, doppia battuta fallita, palla che cade sulla sabbia.',
      keyRules: [
        'In battuta si ha generalmente 1 o 2 servizi a seconda dell\'accordo del torneo.',
        'Tutti i colpi si giocano al volo senza far rimbalzare la pallina a terra.'
      ],
      glossary: [
        { term: 'Schiacciata', def: 'Colpo veloce dall\'alto per chiudere lo scambio.' }
      ]
    }, {
      body: 'Beach Paddleball Rules',
      summary: 'Classic seaside wooden-paddle match played on sand.',
      court: 'Sand court (~14m x 6m) with mid-height net.',
      scoring: 'Race to 11, 15, or 21 points (win by 2).',
      fouls: 'Ball hitting sand, shot out of bounds.',
      keyRules: [
        'All shots are played as volleys without bounces.',
        'Serve rotates every 2 or 5 points as agreed.'
      ],
      glossary: [
        { term: 'Rally Point', def: 'Every rally awards 1 point regardless of server.' }
      ]
    }),

    calciobalilla: makeRule({
      body: 'ITSF (International Table Soccer Federation) / FICB',
      summary: 'Biliardino da competizione su stecche: vietato far ruotare liberamente le manopole ("girelli"), gol validi solo con controllo di gioco.',
      court: 'Tavolo regolamentare ITSF con 8 stecche (1-2-5-3 omini per squadra).',
      scoring: 'Partite ai 5, 7 o 10 gol (o al meglio dei 3/5 set ai 5 gol).',
      fouls: 'Girello (rotazione oltre 360° prima o dopo il tiro), sbattere le aste contro la sponda (jarring), alzare o scuotere il tavolo, distrazione.',
      keyRules: [
        'NO GIRELLO: la stecca non può ruotare per più di 360° né prima né dopo il colpo.',
        'In gioco amatoriale vale il gol che entra e rimane dentro oppure "esce" dal fondo (secondo tavolo).',
        'Dopo un gol si riparte dal centrocampo (stecca dei 5 omini); possesso palla max 10–15s per stecca.'
      ],
      glossary: [
        { term: 'Girello (Spinning)', def: 'Rotazione superiore a 360° della stecca: fallo immediato e gol annullato.' },
        { term: 'Gancio / Pin Shot', def: 'Tiro tecnico bloccando prima la pallina sotto l\'omino centrale.' }
      ]
    }, {
      body: 'ITSF Table Soccer Rules',
      summary: 'Competitive foosball prohibiting rod spinning and rewarding controlled passing and shots.',
      court: 'Standard 8-rod foosball table (1-2-5-3 formation).',
      scoring: 'Race to 5, 7, or 10 goals (or best of 3/5 games to 5).',
      fouls: 'Spinning rods (>360°), jarring/banging walls, reaching into playing field.',
      keyRules: [
        'No spinning: rod rotation exceeding 360° before/after contact is a foul.',
        'Dead balls in corners go to nearest defense/corner restart.',
        'Max 10s on 5-bar and 15s on 2/3-bars.'
      ],
      glossary: [
        { term: 'Spinning', def: 'Illegal >360° rod rotation; invalidates any resulting goal.' }
      ]
    }),

    freccette: makeRule({
      body: 'WDF / PDC / FIGF (501 & 301 Double-Out)',
      summary: 'Partendo da 501 (o 301) punti, vince il Leg chi arriva esattamente a ZERO con l\'ultima freccetta valida.',
      court: 'Bersaglio a 1,73 m d\'altezza (centro Bullseye); linea di tiro (Oche) a 2,37 m di distanza.',
      scoring: '3 freccette per mano (massimo 180 = tre Tripli 20). Bull esterno = 25, Bullseye rosso interno = 50. Anello esterno = Doppio (x2), interno = Triplo (x3).',
      fouls: 'Sballo (Bust): scendere sotto zero (o a 1 in modalità Double-Out) annulla l\'intera mano e riporta al punteggio precedente. Piede oltre la linea di tiro.',
      keyRules: [
        'Se una freccetta rimbalza e cade prima che il giocatore la tocchi vale 0.',
        'Double-Out (regola pro): l\'ultima freccetta che porta a 0 deve centrare un Doppio o il Bullseye da 50 (in modalità amatoriale può valere qualsiasi chiusura).',
        'Punteggio massimo per una singola mano da 3 frecce: 180.'
      ],
      glossary: [
        { term: 'Bust (Sballo)', def: 'Superare i punti rimanenti (es. servono 20 e segni 25): la mano vale zero.' },
        { term: 'Checkout', def: 'Chiusura perfetta che azzera esattamente il punteggio restante (max 170 in 3 frecce).' },
        { term: 'Ton / 180', def: 'Mano da 100+ punti ("Ton") fino al massimo assoluto di 180.' }
      ]
    }, {
      body: 'WDF / PDC Darts Rules',
      summary: 'Countdown from 501 or 301 down to exactly zero over three-dart visits.',
      court: 'Dartboard bullseye at 1.73m height; throwing line (oche) at 2.37m.',
      scoring: '3 darts per turn (max 180). Outer ring = x2, inner ring = x3, outer bull = 25, inner bull = 50.',
      fouls: 'Stepping past the oche, going below zero (Bust).',
      keyRules: [
        'Going below 0 (or to 1 in Double-Out) causes a Bust: score resets to before the visit.',
        'Bounced-out darts score 0.',
        'Highest possible 3-dart checkout is 170 (T20-T20-Bull).'
      ],
      glossary: [
        { term: 'Bust', def: 'Overshooting 0 cancels all points from that visit.' },
        { term: 'Checkout', def: 'Exact finishing score reducing remaining points to zero.' }
      ]
    }),

    biliardo: makeRule({
      body: 'WPA / FIBiS (Pool Palla 8 & Biliardo)',
      summary: 'Pool Palla 8: ciascun giocatore deve imbucare tutte le proprie bilie (piene 1–7 o spezzate 9–15) e infine la nera 8 nella buca dichiarata.',
      court: 'Tavolo rettangolare 2:1 (7, 8 o 9 piedi) con 6 buche e 15 bilie numerate + battente bianca.',
      scoring: 'Vince il Frame chi imbuca regolarmente la bilia 8 dopo aver completato il proprio gruppo.',
      fouls: 'Imbucare la bianca (Fallo = palla in mano ovunque), non toccare per prima una propria bilia, nessuna bilia a sponda dopo contatto, palla 8 imbucata prematuramente (Sconfitta immediata del Frame!).',
      keyRules: [
        'La scelta pieni/spezzati si assegna al primo tiro regolare dopo lo spacco (lo spacco non assegna gruppo!).',
        'Dichiarazione obbligatoria della buca per la bilia 8 (e dei tiri non ovvi).',
        'Imbucare la 8 insieme a un fallo (es. bianca in buca) comporta la perdita istantanea del Frame.'
      ],
      glossary: [
        { term: 'Palla in Mano', def: 'Dopo fallo avversario puoi piazzare la bianca ovunque sul tavolo.' },
        { term: 'Run-Out / Chiusura', def: 'Imbucare tutte le bilie del proprio gruppo e la 8 in una sola serie senza errori.' }
      ]
    }, {
      body: 'WPA World Standardized 8-Ball Rules',
      summary: 'Pocket all balls of your assigned group (solids 1–7 or stripes 9–15), then legally pocket the 8-ball.',
      court: 'Standard 6-pocket pool table with 15 object balls and cue ball.',
      scoring: 'First player to legally pot the 8-ball wins the frame/rack.',
      fouls: 'Scratch (cue ball potted), failing to hit own group first, no rail after contact, ball off table.',
      keyRules: [
        'Break shot leaves table open even if balls are pocketed.',
        'Call pocket for the 8-ball; potting 8-ball early or scratching on the 8 loses the frame.',
        'Foul gives opponent ball-in-hand anywhere on the table.'
      ],
      glossary: [
        { term: 'Ball-in-Hand', def: 'Place the cue ball anywhere on the bed after an opponent foul.' },
        { term: 'Run-Out', def: 'Clearing your group and the 8-ball in one visit.' }
      ]
    }),

    bocce: makeRule({
      body: 'FIB / CBI (Raffa, Volo & Pétanque)',
      summary: 'Vince la mano chi piazza le proprie bocce più vicino al pallino rispetto all\'avversario (1 punto per ogni boccia più vicina).',
      court: 'Corsia livellata 26,5 m x 4–4,5 m (Raffa/Volo) o terreno libero (Pétanque). 4 bocce per giocatore.',
      scoring: 'Partita ai 12 o 15 punti. A fine mano la squadra con la boccia più vicina al pallino guadagna 1 punto per OGNI propria boccia più vicina della migliore avversaria.',
      fouls: 'Calpestare la riga di lancio, bocciata fuori bersaglio senza dichiarare (nella Raffa si dichiara prima il bersaglio!), spostare irregolarmente le bocce.',
      keyRules: [
        'Accosto: far rotolare la boccia per piazzarla a punto vicino al pallino.',
        'Bocciata (Raffa/Volo): tiro teso per colpire e allontanare una boccia avversaria o il pallino.',
        'Gioca sempre chi al momento NON detiene il punto più vicino al pallino.'
      ],
      glossary: [
        { term: 'Pallino', def: 'La sfera piccola gialla/bianca di riferimento attorno a cui si calcolano i punti.' },
        { term: 'Accosto / Punto', def: 'Lancio di precisione per fermarsi il più vicino possibile al pallino.' }
      ]
    }, {
      body: 'FIB / Pétanque Official Rules',
      summary: 'Score 1 point for each of your boules closer to the target jack (pallino) than the opponent\'s nearest boule.',
      court: 'Flat lane (26.5m x 4m) or open terrain.',
      scoring: 'Race to 12 or 15 points; every ended round awards points to only one team.',
      fouls: 'Foot fault past throwing line, illegal movement of stationary boules.',
      keyRules: [
        'Team furthest from the pallino throws next until taking the point or running out of boules.',
        'Pointing places the boule near the jack; shooting knocks opponent boules away.'
      ],
      glossary: [
        { term: 'Pallino / Jack', def: 'Small target ball that determines point proximity.' }
      ]
    }),

    bowling: makeRule({
      body: 'World Bowling / FISB',
      summary: '10 frame per abbattere il maggior numero possibile di birilli: Strike e Spare moltiplicano il valore dei tiri successivi.',
      court: 'Pista lunga 18,29 m con 10 birilli disposti a triangolo.',
      scoring: 'Max 300 pt (12 Strike di fila). Strike (X) = 10 + i due tiri successivi. Spare (/) = 10 + il tiro successivo. Nel 10° frame uno Strike o Spare concede fino a 3 tiri.',
      fouls: 'Superare con il piede la linea di fallo annullla i birilli abbattuti in quel lancio (0 punti sul tiro).',
      keyRules: [
        'Ogni frame prevede max 2 tiri (tranne Strike al 1° tiro o bonus al 10° frame).',
        'Palla nel canale laterale (Gutter) = 0 birilli, ma il 2° tiro può comunque realizzare uno Spare (/).'
      ],
      glossary: [
        { term: 'Strike (X)', def: 'Tutti e 10 i birilli abbattuti con il primo tiro del frame.' },
        { term: 'Spare (/)', def: 'Tutti e 10 i birilli abbattuti usando entrambi i tiri del frame.' },
        { term: 'Turkey', def: 'Tre Strike consecutivi.' }
      ]
    }, {
      body: 'World Bowling Rules',
      summary: '10-frame match scoring pins knocked down, with bonus multipliers for Strikes and Spares.',
      court: '60ft (18.29m) lane with 10 pins in triangular setup.',
      scoring: 'Max 300 points. Strike = 10 + next 2 balls; Spare = 10 + next 1 ball.',
      fouls: 'Crossing the foul line voids pins knocked on that delivery.',
      keyRules: [
        'Up to 2 rolls per frame (Strike completes frames 1–9 immediately).',
        'A mark (X or /) in frame 10 awards a 3rd bonus ball.'
      ],
      glossary: [
        { term: 'Strike / Spare', def: 'Clearing all 10 pins in 1 roll (Strike) or 2 rolls (Spare).' }
      ]
    }),

    air_hockey: makeRule({
      body: 'USAA (Air Hockey Rules)',
      summary: 'Sfida arcade ad altissima velocità su tavolo a cuscino d\'aria: prima a 7 gol vince.',
      court: 'Tavolo Air Hockey con getti d\'aria, due fessure porta e due manopole (mallet).',
      scoring: '1 punto per ogni disco che entra completamente nella porta avversaria (partite ai 5, 7 o 9 gol).',
      fouls: 'Oltrepassare la linea centrale con la manopola, bloccare il disco con mano/dita, schiacciare il disco dall\'alto ("topping").',
      keyRules: [
        'Il disco può essere colpito entro 7 secondi nella propria metà campo.',
        'La manopola NON può superare la linea di metà campo per colpire il disco.'
      ],
      glossary: [
        { term: 'Bank Shot', def: 'Tiro angolato facendolo rimbalzare sulla sponda laterale verso la porta.' }
      ]
    }, {
      body: 'USAA Air Hockey Rules',
      summary: 'High-speed air-cushioned table game won by the first player to 7 goals.',
      court: 'Air-table with center line, end goal slots, and handheld mallets.',
      scoring: 'First to 5, 7, or 9 goals (puck fully drops through goal slot).',
      fouls: 'Crossing center line with mallet, topping the puck, touching puck with hands.',
      keyRules: [
        'Player has 7 seconds to hit the puck across center line.',
        'Never cross center line with your mallet.'
      ],
      glossary: [
        { term: 'Bank Shot', def: 'Shot angled off the side rails into the goal.' }
      ]
    }),

    cornhole: makeRule({
      body: 'ACO / ACL (American Cornhole League)',
      summary: 'Lancio di 4 sacchetti a turno verso la tavola inclinata opposta: punteggio a cancellazione fino a 21 punti.',
      court: 'Due tavole inclinate (120 x 60 cm con buca Ø 15 cm) distanti 8,23 m da bordo anteriore a bordo anteriore.',
      scoring: 'Sacchetto in buca = 3 pt, Sacchetto fermo sulla tavola = 1 pt. Regola Cancellazione: solo chi totalizza di più nella manche segna la DIFFERENZA (es. 7 vs 4 → +3 pt). Vince chi arriva a 21!',
      fouls: 'Superare con il piede il bordo frontale della propria tavola al lancio, sacchetto che tocca terra prima di salire sulla tavola (va rimosso subito).',
      keyRules: [
        '4 sacchetti a testa alternando i lanci.',
        'Se un proprio lancio spinge un sacchetto già fermo sulla tavola dentro la buca, quello vale 3 punti!',
        'Un sacchetto che tocca terra non può restare sulla tavola né dare punti.'
      ],
      glossary: [
        { term: 'Airmail', def: 'Sacchetto lanciato direttamente in buca senza nemmeno sfiorare la tavola (+3 punti).' },
        { term: 'Cancellation Scoring', def: 'I punti dei due giocatori in una manche si sottraggono e solo la differenza va a referto.' }
      ]
    }, {
      body: 'ACL (American Cornhole League)',
      summary: 'Alternate throwing 4 bean bags onto a raised board 27ft away; cancellation scoring to 21 points.',
      court: 'Two 4ft x 2ft angled boards with 6in hole, 27ft front-to-front.',
      scoring: 'In the hole = 3 pts, On the board = 1 pt. Cancellation scoring: net difference awarded each round. First to 21 wins.',
      fouls: 'Foot fault past front of board, bag bouncing off the ground onto the board.',
      keyRules: [
        'Alternate 4-bag throws per inning.',
        'Ground-bounced bags must be removed immediately before play continues.',
        'Knocking another bag into the hole updates its value to 3 points.'
      ],
      glossary: [
        { term: 'Airmail', def: 'Bag thrown cleanly straight into the hole without touching the board.' }
      ]
    }),

    scacchi: makeRule({
      body: 'FIDE Laws of Chess',
      summary: 'Gioco strategico su scacchiera 8x8: l\'obiettivo è dare Scacco Matto al Re avversario o ottenere vantaggio decisivo.',
      court: 'Scacchiera 8x8 (casa chiara a destra), 16 pezzi bianchi contro 16 neri.',
      scoring: 'Vittoria = 1 pt, Patta (Pareggio) = 0,5 pt (in tornei TORNEI 3-1-0 o 1-0,5-0).',
      fouls: 'Mossa illegale che lascia il proprio Re sotto scacco, toccare un pezzo senza muoverlo ("pezzo toccato, pezzo giocato").',
      keyRules: [
        'Arrocco: unico movimento doppio (Re + Torre) consentito se nessuno dei due ha mai mosso e le case intermedie sono libere e non attaccate.',
        'En Passant: presa speciale di un pedone che avanza di 2 case affiancandosi al pedone avversario.',
        'Stallo: se un giocatore senza re sotto scacco non ha alcuna mossa legale, la partita finisce in PATTA!'
      ],
      glossary: [
        { term: 'Arrocco', def: 'Mossa speciale di protezione del Re insieme alla Torre (corto o lungo).' },
        { term: 'Stallo (Stalemate)', def: 'Zero mosse legali senza scacco al Re → risultato automatico di Patta.' }
      ]
    }, {
      body: 'FIDE Laws of Chess',
      summary: 'Classical 8x8 board game won by checkmate, resignation, or clock flag.',
      court: '8x8 grid with light square in bottom-right corner; 16 pieces per side.',
      scoring: 'Win = 1 (or 3 pts), Draw = 0.5 (or 1 pt), Loss = 0.',
      fouls: 'Illegal move leaving King in check, touch-move violation.',
      keyRules: [
        'Castling is legal only if neither King nor Rook has moved and squares are unattacked.',
        'En Passant must be played immediately on the very next turn.',
        'Stalemate (no legal moves and not in check) is an immediate Draw.'
      ],
      glossary: [
        { term: 'Stalemate', def: 'Draw when the player to move has no legal moves and is not in check.' },
        { term: 'En Passant', def: 'Special pawn capture right after an opponent pawn advances two squares.' }
      ]
    }),

    dama: makeRule({
      body: 'FID (Federazione Italiana Dama) / FMJD',
      summary: 'Pedine si muovono in diagonale sulle caselle scure per catturare tutte le pedine avversarie o bloccarle.',
      court: 'Damiera 8x8 (Dama Italiana, 12 pedine) o 10x10 (Internazionale, 20 pedine).',
      scoring: 'Vittoria su cattura totale o blocco legale; Patta per accordo o ripetizione.',
      fouls: 'Mancata presa obbligatoria (nella Dama Italiana la presa è sempre obbligatoria e vige l\'obbligo di prendere il maggior numero di pezzi/qualità).',
      keyRules: [
        'Presa obbligatoria: se puoi mangiare una pedina o dama avversaria DEVI farlo.',
        'Nella Dama Italiana le pedine semplici NON possono mangiare la Dama.',
        'Raggiunta l\'ultima riga opposta, la pedina viene promossa a Dama (può muovere anche all\'indietro).'
      ],
      glossary: [
        { term: 'Dama', def: 'Pedina promossa arrivando sull\'ultima riga; si muove e cattura sia avanti che indietro.' },
        { term: 'Presa Multipla', def: 'Catena di salti consecutivi nella stessa mossa.' }
      ]
    }, {
      body: 'FID / FMJD Checkers Rules',
      summary: 'Diagonal capture board game where pieces promote to Kings upon reaching the far edge.',
      court: '8x8 (12 pieces per side) or 10x10 international board.',
      scoring: 'Win by capturing or immobilizing all opponent pieces; Draw on repetition.',
      fouls: 'Missing a mandatory jump capture.',
      keyRules: [
        'Captures are mandatory when available.',
        'Multiple sequential jumps in one turn are compulsory when possible.',
        'Reaching the opponent\'s back rank promotes a piece to King.'
      ],
      glossary: [
        { term: 'King', def: 'Promoted piece able to move and capture backwards as well as forwards.' }
      ]
    }),

    carte: makeRule({
      body: 'Regolamento Tradizionale Carte (Briscola, Scopa, Burraco)',
      summary: 'Gestione punteggi per giochi di carte italiani e internazionali a manche o a somma punti.',
      court: 'Mazzo da 40 carte (Briscola/Scopa/Tressette) o 2 mazzi da 54 con jolly (Burraco/Scala 40).',
      scoring: 'Briscola: 120 pt totali (vince chi supera 60 pt: Asso 11, 3=10, Re=4, Cavallo=3, Fante=2). Scopa: vince chi raggiunge 11/21 pt (Carte, Denari, Settebello, Primiera, Scope).',
      fouls: 'Carte scoperte per errore, risposta errata al seme (dove obbligatoria come nel Tressette/Burraco), pesca fuori turno.',
      keyRules: [
        'Briscola: non c\'è obbligo di rispondere al seme.',
        'Scopa: presa esatta con somma carte sul tavolo; lasciando il tavolo vuoto è Scopa (+1 pt).',
        'Burraco: chiusura valida solo dopo aver preso il Pozzetto e fatto almeno un Burraco (scala o tris da 7+ carte).'
      ],
      glossary: [
        { term: 'Settebello', def: 'Il 7 di Denari nella Scopa: vale automaticamente 1 punto fisso.' },
        { term: 'Burraco Pulito', def: 'Combinazione di almeno 7 carte senza l\'uso di pinelle o jolly.' }
      ]
    }, {
      body: 'Card Games Official Summary',
      summary: 'Flexible scoring guide covering classic trick-taking and rummy card games.',
      court: '40-card Italian deck or 52/54-card French decks.',
      scoring: 'Points tracked per hand or race to target points (11, 21, 101, 2005).',
      fouls: 'Playing out of turn, revoking suit when following suit is mandatory.',
      keyRules: [
        'Clearly agree target score and tie-breakers before dealing.',
        'Track tricks/bonuses and penalties directly in Advanced Score mode.'
      ],
      glossary: [
        { term: 'Trick / Sweep', def: 'Won card round or clearing all table cards.' }
      ]
    }),

    giochi_tavolo: makeRule({
      body: 'Regolamento Generale Board Games',
      summary: 'Supporto universale per giochi da tavolo competitivi, gestionali, party game o sfide a obiettivi.',
      court: 'Tavolo da gioco, dadi, plance o tessere secondo regolamento del titolo scelto.',
      scoring: 'Punteggio libero a punti vittoria (VP), obiettivi completati e penalità.',
      fouls: 'Irregolarità nel tiro dadi, pesca carte non autorizzata o mancato rispetto dei turni.',
      keyRules: [
        'Usa la Modalità Avanzata per registrare bonus di fine partita, obiettivi e penalità in tempo reale.',
        'Gli scontri possono chiudersi anche in pareggio se il gioco prevede spareggi condivisi.'
      ],
      glossary: [
        { term: 'Victory Points (VP)', def: 'Punti finali cumulativi che decretano la classifica.' }
      ]
    }, {
      body: 'Board Games General Format',
      summary: 'Universal tournament scorekeeper for competitive tabletop and strategy board games.',
      court: 'Any tabletop board, cards, or dice game.',
      scoring: 'Open Victory Points (VP) tracking with bonus/objective actions.',
      fouls: 'House rules apply for illegal moves or dice rerolls.',
      keyRules: [
        'Use custom advanced actions to score game-specific bonuses directly.'
      ],
      glossary: [
        { term: 'Victory Points', def: 'Cumulative points determining final rankings.' }
      ]
    }),

    calcio_tavolo: makeRule({
      body: 'FISTF / FISCT (Calcio da Tavolo)',
      summary: 'Calcio in miniatura su panno verde: le miniature vengono spinte a punta di dito ("schicchera") per calciare il pallone.',
      court: 'Campo 110 x 70 cm circa con porte metalliche, pallina in resina e 10 miniature + portiere su asticella.',
      scoring: '1 punto a gol. Due tempi da 10–15 minuti; pareggi ammessi nei gironi (3-1-0).',
      fouls: 'Tocco con il dito oltre 3 colpi consecutivi sulla stessa miniatura, fallo contro miniatura avversaria prima di toccare palla, tiro da posizione irregolare (fuori dall\'area di tiro).',
      keyRules: [
        'La stessa miniatura può effettuare al massimo 3 schicchere consecutive.',
        'Il tiro in porta è valido solo se la pallina si trova interamente dentro la metà campo d\'attacco (oltre la linea di tiro).',
        'A ogni tocco irregolare o mancato contatto spetta calcio di punizione/possesso all\'avversario.'
      ],
      glossary: [
        { term: 'Linea di Tiro', def: 'Linea nella metà campo offensiva da superare per poter tirare regolarmente in porta.' },
        { term: 'Posizione Forced', def: 'Richiesta di piazzamento difensivo prima dell\'esecuzione di un tiro fermo.' }
      ]
    }, {
      body: 'FISTF Table Football Rules',
      summary: 'Flick-soccer tabletop sport using finger-flicked bases to pass and shoot the miniature ball.',
      court: '110cm x 70cm baize pitch with shooting zones and miniature goals.',
      scoring: '1 point per goal; two 10–15 minute halves.',
      fouls: '4th consecutive flick with same figure, hitting opposing figure before ball, shooting outside zone.',
      keyRules: [
        'Max 3 consecutive flicks with the same figure.',
        'Ball must be completely inside the attacking shooting zone to score.'
      ],
      glossary: [
        { term: 'Shooting Line', def: 'Boundary marking where shots on goal become legal.' }
      ]
    }),

    esports_calcio: makeRule({
      body: 'Regolamento Tornei Calcio Virtuale / Console',
      summary: 'Partite competitive su simulazioni calcistiche su console/PC con tempi standardizzati e regole FAIR.',
      court: 'Console / PC, controller personali, durata 4–6 minuti per tempo.',
      scoring: '1 punto a gol. Classifica 3-1-0; supplementari + rigori in eliminazione diretta.',
      fouls: 'Pausa di gioco consentita SOLO con possesso palla fermo, divieto di perdite di tempo prolungate nella propria area ("melina").',
      keyRules: [
        'Massimo 3 pause tattiche a partita (a palla ferma o in possesso).',
        'In caso di disconnessione accidentale si rigiocano solo i minuti mancanti mantenendo il punteggio.'
      ],
      glossary: [
        { term: 'Melina Eccessiva', def: 'Passaggi difensivi ripetuti per far scadere il tempo senza intenzione di attaccare.' }
      ]
    }, {
      body: 'Competitive Console Soccer Rules',
      summary: 'Standard tournament format for virtual 1v1 or 2v2 soccer matches.',
      court: 'Console / PC, 4–6 minute halves.',
      scoring: '1 point per goal; 3-1-0 table or KO + extra time/penalties.',
      fouls: 'Pausing mid-attack, stalling in own half.',
      keyRules: [
        'Max 3 pauses per match while in possession or during stoppages.'
      ],
      glossary: [
        { term: 'Golden Goal', def: 'Optional sudden-death tie-breaker rule if agreed before kickoff.' }
      ]
    }),

    esports_racing: makeRule({
      body: 'Regolamento Tornei Sim Racing / Kart',
      summary: 'Sfide su pista o tracciati arcade a punti gara o testa a testa sul traguardo.',
      court: 'Circuito / GP da 3–5 giri o gara a punteggio posizione.',
      scoring: 'Assegnazione punti per vittoria di manche, giri veloci, sorpassi e penalità di taglio pista.',
      fouls: 'Taglio di chicane, sportellate intenzionali in staccata, blocco irregolare in rettilineo.',
      keyRules: [
        'Chi causa un incidente tagliando o urtando in curva cede la posizione o subisce penalità punti.',
        'Valgono i tempi sul giro ufficiali registrati a fine corsa.'
      ],
      glossary: [
        { term: 'Giro Veloce (Best Lap)', def: 'Miglior tempo su singolo giro in gara, spesso premiato con punto bonus.' }
      ]
    }, {
      body: 'Racing / Kart Tournament Rules',
      summary: 'Head-to-head race heats and championship points scoring.',
      court: 'Virtual track circuits, 3–5 laps per heat.',
      scoring: 'Points per win, fastest laps, and overtakes minus track-cut penalties.',
      fouls: 'Corner cutting, intentional ramming.',
      keyRules: [
        'Clean racing etiquette: give back position after accidental contact.'
      ],
      glossary: [
        { term: 'Fastest Lap', def: 'Bonus metric for quickest legal lap in the heat.' }
      ]
    }),

    esports_fighting: makeRule({
      body: 'FGC Standard Rules (First to 2 / 3 Games)',
      summary: 'Duelli 1 contro 1 su arena: ogni partita si decide al meglio dei 3 Round e ogni sfida al meglio dei 3 o 5 incontri.',
      court: 'Stage neutro o selezionato casualmente.',
      scoring: '1 punto per ogni set/partita vinta (First to 2 = Bo3, First to 3 = Bo5).',
      fouls: 'Premere Start/Pause durante il round (comporta perdita immediata del round corrente!), personaggi/costumi vietati dal regolamento evento.',
      keyRules: [
        'Chi vince la partita deve mantenere il proprio personaggio; chi perde può cambiare personaggio o stage.',
        'Doppio KO simultaneo all\'ultimo round comporta replay dello spareggio.'
      ],
      glossary: [
        { term: 'FT2 / FT3 (First To)', def: 'Formato al primo a 2 partite (Bo3) o al primo a 3 (Bo5, tipico di finali).' },
        { term: 'Perfect', def: 'Round vinto subendo 0 danni.' }
      ]
    }, {
      body: 'FGC Fighting Game Tournament Rules',
      summary: '1v1 duels decided by First-to-2 or First-to-3 match sets.',
      court: 'Standard tournament legal stage.',
      scoring: '1 point per won match set (Bo3 / Bo5).',
      fouls: 'Pausing mid-round forfeits that round.',
      keyRules: [
        'Winner keeps character; loser may switch character.',
        '99-second standard round timer.'
      ],
      glossary: [
        { term: 'Perfect Round', def: 'Round won at 100% health.' }
      ]
    }),

    esports_fps: makeRule({
      body: 'Arena / Tactical FPS Rules',
      summary: 'Sfide tattiche a round o 1v1 Aim Arena fino al raggiungimento della soglia round stabilita.',
      court: 'Mappa torneo simmetrica o rotazione lato attacco/difesa.',
      scoring: '1 punto per round vinto (+ tracciamento Kill, Assist, Headshot e Morti).',
      fouls: 'Sfruttamento di bug/glitch mappa, armi/accessori limitati dal banset di torneo.',
      keyRules: [
        'Metà gara: cambio fazione a metà del punteggio totale.',
        'Overtime: in parità si giocano serie extra a scarto di 2 round.'
      ],
      glossary: [
        { term: 'Headshot (HS)', def: 'Eliminazione precisa alla testa.' },
        { term: 'Clutch', def: 'Vittoria del round in inferiorità numerica.' }
      ]
    }, {
      body: 'Competitive FPS / Arena Rules',
      summary: 'Round-based tactical duel or 1v1 arena match with half-time side swap.',
      court: 'Balanced tournament map.',
      scoring: '1 point per won round; track Kills, Assists, Headshots.',
      fouls: 'Map exploits, restricted loadouts.',
      keyRules: [
        'Side swap at halftime; overtime by 2 rounds if tied.'
      ],
      glossary: [
        { term: 'Clutch', def: 'Winning a round while outnumbered.' }
      ]
    }),

    custom: makeRule({
      body: 'Sport Personalizzato — Regole Libere',
      summary: 'Crea il tuo sport o format personalizzato scegliendo il sistema di punteggio preferito e aggiungendo punteggi avanzati su misura.',
      court: 'Qualsiasi campo, tavolo o regolamento definito dagli organizzatori del torneo.',
      scoring: 'Puoi usare corsa a punti, punteggio libero (anche con pareggi), set rally o set tennis, più voci personalizzate che sommano o sottraggono punti.',
      fouls: 'Definiti dal regolamento locale; puoi creare una voce personalizzata "Penalità / Fallo" da -1 pt o +1 avversario.',
      keyRules: [
        'Attiva la Modalità Punteggio Avanzato per avere pulsanti d\'azione su misura sul segnapunti.',
        'Usa la barra di ricerca qui sopra per consultare rapidamente le regole di uno dei 36 sport ufficiali!'
      ],
      glossary: [
        { term: 'Azioni Personalizzate', def: 'Voci di punteggio create da te per il torneo con valore reale (+N, -N o +avversario).' }
      ]
    }, {
      body: 'Custom Sport — Open Format',
      summary: 'Configure any custom game, scoring engine, and custom scoring buttons tailored to your group.',
      court: 'Any field, board, or format agreed by your players.',
      scoring: 'Supports points race, open score, rally sets, or tennis sets plus custom actions.',
      fouls: 'Add custom penalty or opponent-point buttons in Advanced Mode.',
      keyRules: [
        'Use the search bar above anytime to check official rules for all 36 included sports!'
      ],
      glossary: [
        { term: 'Custom Actions', def: 'Tournament-specific scoring buttons affecting real match totals.' }
      ]
    })
  };

  function getRuleForSport(sportId) {
    var entry = RULES_DB[sportId] || RULES_DB.custom;
    return isEn() ? entry.en : entry.it;
  }

  function getAllRuleSportIds() {
    return Object.keys(RULES_DB);
  }

  function highlightText(rawText, query) {
    var safe = escapeHtml(rawText || '');
    var q = norm(query);
    if (!q) return safe;
    var tokens = q.split(/\s+/).filter(function(t) { return t.length >= 2; });
    if (!tokens.length) return safe;
    var out = safe;
    tokens.forEach(function(tok) {
      var escTok = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      try {
        var re = new RegExp('(' + escTok + ')', 'gi');
        out = out.replace(re, '<mark class="rules-hl">$1</mark>');
      } catch (e) {}
    });
    return out;
  }

  function searchRules(query, preferredSportId) {
    var q = norm(query);
    if (!q) return [];
    var rawTokens = q.split(/\s+/).filter(Boolean);
    var boostedSports = {};
    Object.keys(SEARCH_ALIASES).forEach(function(alias) {
      var nAlias = norm(alias);
      if (q.indexOf(nAlias) !== -1 || nAlias.indexOf(q) !== -1) {
        SEARCH_ALIASES[alias].forEach(function(tag) { boostedSports[tag] = true; });
      }
    });

    var catalog = (global.SPORTS_CATALOG || []);
    var results = [];
    catalog.forEach(function(sp) {
      var r = getRuleForSport(sp.id);
      if (!r) return;
      var dispName = (global.TorneiSports && global.TorneiSports.getDisplayName)
        ? global.TorneiSports.getDisplayName(sp.id)
        : (isEn() ? (sp.labelEn || sp.label) : sp.label);
      var fields = [
        { section: isEn() ? 'Sport & Federation' : 'Sport & Federazione', text: dispName + ' ' + r.body + ' ' + (sp.keywords || []).join(' '), weight: 5 },
        { section: isEn() ? 'Scoring System' : 'Sistema di Punteggio', text: r.scoring, weight: 4 },
        { section: isEn() ? 'Key Rules' : 'Regole Chiave', text: (r.keyRules || []).join(' · '), weight: 3.5 },
        { section: isEn() ? 'Fouls & Violations' : 'Falli & Infrazioni', text: r.fouls, weight: 3 },
        { section: isEn() ? 'Summary & Court' : 'Panoramica & Campo', text: r.summary + ' ' + r.court, weight: 2.5 },
        { section: isEn() ? 'Glossary' : 'Glossario', text: (r.glossary || []).map(function(g) { return g.term + ': ' + g.def; }).join(' · '), weight: 3 }
      ];

      var bestScore = 0;
      var bestSection = fields[0].section;
      var bestSnippet = r.summary;

      if (boostedSports[sp.id]) {
        bestScore += 6;
      }
      if (norm(dispName).indexOf(q) !== -1) {
        bestScore += 10;
      }

      fields.forEach(function(f) {
        var nf = norm(f.text);
        var matchCnt = 0;
        if (nf.indexOf(q) !== -1) matchCnt += 2.5;
        rawTokens.forEach(function(tok) {
          if (tok.length >= 2 && nf.indexOf(tok) !== -1) matchCnt += 1;
        });
        if (matchCnt > 0) {
          var sc = matchCnt * f.weight;
          if (sc > bestScore) {
            bestScore = sc;
            bestSection = f.section;
            bestSnippet = f.text;
          }
        }
      });

      if (bestScore > 0) {
        if (preferredSportId && sp.id === preferredSportId) bestScore += 4;
        if (bestSnippet.length > 165) {
          var firstIdx = norm(bestSnippet).indexOf(rawTokens[0] || q);
          var start = firstIdx > 40 ? firstIdx - 35 : 0;
          bestSnippet = (start > 0 ? '...' : '') + bestSnippet.slice(start, start + 160) + (start + 160 < bestSnippet.length ? '...' : '');
        }
        results.push({
          sportId: sp.id,
          sportName: dispName,
          icon: sp.icon,
          governingBody: r.body,
          sectionTitle: bestSection,
          snippetHtml: highlightText(bestSnippet, query),
          score: bestScore
        });
      }
    });

    results.sort(function(a, b) {
      return b.score - a.score || a.sportName.localeCompare(b.sportName);
    });
    return results;
  }

  global.TorneiRules = {
    RULES_DB: RULES_DB,
    getRuleForSport: getRuleForSport,
    getAllRuleSportIds: getAllRuleSportIds,
    searchRules: searchRules,
    highlightText: highlightText
  };
})(typeof window !== 'undefined' ? window : globalThis);

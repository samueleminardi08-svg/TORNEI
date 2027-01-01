/* =============================================================================
 * TORNEI Multi-Sport — Complete IT / EN Internationalization (i18n) & Safety
 * Supports dynamic runtime switching in Settings + automatic locale detection
 * ============================================================================= */
(function(global) {
  'use strict';

  var LANG_KEY = 'tornei_lang';

  function safeGet(k) {
    try { return typeof localStorage !== 'undefined' ? localStorage.getItem(k) : null; } catch (e) { return null; }
  }
  function safeSet(k, v) {
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(k, v); } catch (e) {}
  }

  function detectInitialLang() {
    var saved = safeGet(LANG_KEY);
    if (saved === 'it' || saved === 'en') return saved;
    if (typeof navigator !== 'undefined' && navigator.language) {
      if (/^en\b/i.test(navigator.language)) return 'en';
    }
    return 'it';
  }

  var currentLang = detectInitialLang();

  var DICT = {
    it: {
      app_doc_title: 'TORNEI — Multi-Sport Arena',
      sw_new_version: 'Nuova versione disponibile!',
      sw_update: 'Aggiorna',
      pwa_install_prompt: 'Installa TORNEI sulla Home',
      pwa_install: 'Installa',
      close: 'Chiudi',
      cancel: 'Annulla',
      confirm: 'Conferma',
      save: 'Salva',
      edit: 'Modifica',
      delete: 'Elimina',
      open: 'Apri',
      copy: 'Copia',
      send: 'Invia',
      accept: 'Accetta',
      decline: 'Rifiuta',
      back: 'Indietro',
      personal_space: 'Personale',
      personal_space_full: 'Spazio Personale',
      personal_space_sub: 'Solo su questo account (privato)',
      local_guest_space: 'Solo Locale',
      local_guest_sub: 'Modalità ospite sul dispositivo (senza account)',
      sync_live: 'Sync Live',
      sync_saving: 'Salvataggio...',
      sync_connecting: 'Connessione...',
      sync_offline: 'Cache Offline',
      sync_local: 'Solo Locale',

      theme_dark: 'Scuro',
      theme_light: 'Chiaro',
      theme_sole: 'Sole',
      theme_title: 'Tema Display',
      lang_title: 'Lingua / Language',
      lang_it: 'Italiano',
      lang_en: 'English',

      nav_team: 'Team',
      nav_setup: 'Setup',
      nav_matches: 'Partite',
      nav_standings: 'Classifica',
      nav_history: 'Storico',
      nav_charts: 'Grafici',

      // Tools sheet
      tools_title: 'Strumenti & Aspetto',
      tools_courtside: 'Bordo Campo',
      tools_wake: 'Schermo Sempre Acceso',
      tools_voice: 'Annuncio Vocale Punteggio',
      tools_account_backup: 'Account & Backup',
      tools_profile: 'Profilo Personale & Foto',
      tools_blocked_users: 'Utenti Bloccati',
      tools_export: 'Esporta JSON o Codice Rapido',
      tools_import: 'Importa Backup / Unisci Storico',
      tools_reset_tour: 'Termina e Archivia Il Torneo',
      tools_legal_privacy: 'Legale & Privacy',
      tools_privacy: 'Informativa Privacy (GDPR)',
      tools_terms: 'Termini di Servizio & EULA',
      tools_delete_account: 'Elimina Account Definitivamente',
      tools_login_account: 'Accedi o Crea Account Cloud',

      // Workspace sheet
      ws_switch_title: 'Cambia TEAM',
      ws_create_team: '+ Crea TEAM',
      ws_join_code: 'Entra con Codice',
      ws_members_count: '{n} membri',

      // Auth Gate
      auth_subtitle: 'Accedi al tuo account per creare TEAM e sincronizzare tornei e statistiche live.',
      auth_tab_login: 'Accedi',
      auth_tab_signup: 'Registrati',
      auth_nickname: 'Nickname',
      auth_nickname_ph: 'Es. Marco, Giulia, Alex...',
      auth_email: 'Email',
      auth_email_ph: 'tu@esempio.it',
      auth_password: 'Password',
      auth_password_ph: 'Minimo 8 caratteri',
      auth_submit_login: 'Accedi',
      auth_submit_signup: 'Crea Account',
      auth_wait: 'Attendere...',
      auth_forgot: 'Password dimenticata?',
      auth_resend: 'Rinvia email',
      auth_guest_btn: 'Continua senza account (Solo Locale)',
      auth_guest_hint: 'Potrai usare tutti gli sport offline e accedere quando vorrai creare un TEAM.',
      auth_consent_html: 'Confermo di avere almeno <strong>14 anni</strong> (o il consenso genitoriale), accetto i <button type="button" class="legal-link-btn" onclick="app.openLegalModal(\'terms\')">Termini di Servizio</button> e dichiaro di aver letto l\'<button type="button" class="legal-link-btn" onclick="app.openLegalModal(\'privacy\')">Informativa Privacy</button>.',
      auth_consent_warn: 'Conferma età minima (14+), accetta i Termini di Servizio e prendi visione della Privacy Policy.',
      auth_password_short: 'La password deve avere almeno 8 caratteri.',
      auth_created_check_email: '<strong>Account creato!</strong> Controlla la tua email (<strong>{email}</strong>) e clicca il link di conferma, poi torna qui ad accedere.',
      auth_confirm_toast: 'Conferma la tua email per completare la registrazione.',
      auth_logged_in: 'Accesso effettuato!',
      auth_err_invalid: 'Email o password non corretti.',
      auth_err_unconfirmed: 'Email non ancora confermata. Controlla la casella di posta (anche Spam).',
      auth_err_exists: 'Questa email è già registrata. Prova ad accedere.',
      auth_err_generic: 'Errore di autenticazione.',
      auth_enter_email_first: 'Inserisci prima la tua email.',
      auth_enter_email_above: 'Inserisci prima la tua email nel campo sopra.',
      auth_confirm_resent: 'Email di conferma inviata di nuovo!',
      auth_reset_sent: 'Link di recupero password inviato a {email}',
      auth_reset_sent_detail: 'Email di recupero inviata a <strong>{email}</strong>! Controlla anche la cartella Spam. Se il link non si apre, usa il pulsante qui sotto per inserire il codice ricevuto.',
      auth_reset_rate_limit: 'Attendi qualche secondo prima di richiedere un\'altra email di recupero.',
      auth_recovery_expired: 'Il link di recupero è scaduto o già stato utilizzato. Richiedine uno nuovo oppure inserisci il codice di recupero ricevuto via email.',
      auth_recovery_code_btn: 'Hai già un codice?',
      auth_recovery_code_title: 'Recupero con Codice Email',
      auth_recovery_code_desc: 'Inserisci la tua email e il codice di verifica ricevuto nella mail di recupero password.',
      auth_recovery_code_label: 'Codice di Recupero',
      auth_recovery_code_verify: 'Verifica Codice',
      auth_recovery_code_invalid: 'Inserisci email e codice di recupero valido.',
      auth_signout_title: 'Esci dall\'Account',
      auth_signout_msg: 'Vuoi disconnetterti dal tuo account personale su questo dispositivo?',
      auth_signout_btn: 'Esci',
      auth_signed_out: 'Disconnesso',
      auth_new_pw_title: 'Imposta Nuova Password',
      auth_new_pw_desc: 'Inserisci la tua nuova password (minimo 8 caratteri) per completare il recupero.',
      auth_new_pw_label: 'Nuova Password',
      auth_new_pw_confirm: 'Conferma Password',
      auth_new_pw_mismatch: 'Le due password non coincidono.',
      auth_new_pw_saved: 'Password aggiornata con successo!',

      // Team View
      team_my_teams: 'I Tuoi TEAM',
      team_guest_title: 'Modalità Solo Locale',
      team_guest_desc: 'Stai usando TORNEI senza account sul tuo dispositivo. Accedi o registrati per creare TEAM personalizzati, invitare amici e sincronizzare classifiche e statistiche in tempo reale.',
      team_guest_cta: 'Accedi o Crea Account',
      team_pending_invites: 'Inviti Ricevuti',
      team_invited_by: 'Invitato da {name}',
      team_invite_code: 'Codice Invito TEAM',
      team_regenerate: 'Rigenera',
      team_invite_direct: 'Invita per Nickname o Email',
      team_invite_ph: 'Nickname o email amico...',
      team_invite_btn: 'Invita',
      team_members_label: 'Partecipanti del TEAM',
      team_role_admin: 'Admin',
      team_role_member: 'Membro',
      team_you: '(Tu)',
      team_make_admin: 'Fai Admin',
      team_remove_admin: 'Rimuovi Admin',
      team_member_actions: 'Azioni',
      team_member_manage: 'Gestisci',
      team_menu_group_manage: 'Gestione TEAM',
      team_menu_group_safety: 'Sicurezza',
      team_make_admin_desc: 'Può modificare il TEAM e i membri',
      team_remove_admin_desc: 'Torna membro standard',
      team_remove_member: 'Rimuovi dal TEAM',
      team_remove_member_desc: 'Toglie il partecipante dal gruppo',
      team_report_user_full: 'Segnala utente',
      team_report_user_desc: 'Invia segnalazione entro 24h',
      team_block_user_full: 'Blocca utente',
      team_block_user_desc: 'Nasconde nome, foto e inviti',
      team_leave: 'Esci dal TEAM',
      team_delete: 'Elimina TEAM',
      team_report_btn: 'Segnala TEAM o contenuto offensivo',
      team_none_yet: 'Non fai ancora parte di nessun TEAM. Creane uno o entra con un codice invito.',
      team_local_found: '<strong>{n} tornei locali</strong> trovati su questo dispositivo',
      team_import_here: 'Importa qui',
      team_blocked_user_label: 'Utente bloccato',
      team_block_btn: 'Blocca',
      team_report_user_btn: 'Segnala',
      team_unblock_btn: 'Sblocca',
      team_blocked_none: 'Non hai bloccato nessun utente.',
      team_blocked_title: 'Utenti Bloccati',
      team_blocked_desc: 'I nickname, gli avatar e gli inviti degli utenti bloccati vengono nascosti immediatamente.',
      team_block_confirm_title: 'Blocca Utente',
      team_block_confirm_msg: 'Vuoi bloccare {name}? Il suo nickname, la foto profilo e i suoi futuri inviti verranno nascosti immediatamente dal tuo account.',
      team_blocked_toast: '{name} bloccato. I suoi contenuti sono stati nascosti.',
      team_unblocked_toast: 'Utente sbloccato.',

      // Report & Delete Account
      report_title: 'Segnala Contenuto / Utente',
      report_desc: 'Stai segnalando <strong>{target}</strong>. Esaminiamo tutte le segnalazioni entro 24 ore.',
      report_reason: 'Motivo *',
      report_r_name: 'Nome o descrizione offensiva',
      report_r_avatar: 'Immagine profilo / avatar inappropriato',
      report_r_harassment: 'Molestie o comportamento abusivo',
      report_r_spam: 'Spam o contenuto non pertinente',
      report_r_other: 'Altro motivo',
      report_details: 'Dettagli (opzionale)',
      report_details_ph: 'Descrivi brevemente il problema...',
      report_submit: 'Invia Segnalazione',
      report_sending: 'Invio...',
      report_sent: 'Segnalazione inviata. Grazie per il contributo!',
      delete_acc_title: 'Elimina Account Definitivamente',
      delete_acc_desc: 'Questa operazione è <strong>irreversibile</strong>: verranno eliminati il tuo account, profilo, avatar (inclusi gli avatar dei TEAM di cui sei l\'unico membro) e lo spazio personale.',
      delete_acc_prompt: 'Scrivi ELIMINA per confermare',
      delete_acc_keyword: 'ELIMINA',
      delete_acc_btn: 'Elimina Definitivamente',
      delete_acc_working: 'Eliminazione...',
      delete_acc_done: 'Account e dati personali eliminati definitivamente.',
      delete_acc_warn: 'Digita esattamente ELIMINA per procedere.',
      profanity_blocked: 'Testo non consentito dalle linee guida della community.',

      // Setup View
      setup_title: 'Nuovo Torneo',
      setup_ready: 'Pronto',
      setup_in_progress: 'In Corso',
      setup_tour_name: 'Nome Torneo',
      setup_optional: 'Opzionale',
      setup_tour_name_ph: 'Es. Coppa Ferragosto, Sfida Circolo...',
      setup_step1: '1. Scegli lo Sport',
      setup_search_ph: 'Cerca sport (Padel, Calcetto, Carte...)',
      setup_no_sport_found: 'Nessuno sport trovato per "<strong>{q}</strong>".',
      setup_create_custom: '+ Crea "{q}" come Sport Personalizzato',
      setup_change_sport: 'Cambia sport',
      setup_step2: '2. Modalità & Struttura',
      setup_mode_singles: 'Singolo 1v1',
      setup_mode_doubles: 'Coppie 2v2',
      setup_mode_americano: 'Americano',
      setup_fmt_rr: 'Girone',
      setup_fmt_ko: 'Tabellone KO',
      setup_fmt_random_ko: 'Tabellone Casuale',
      setup_fmt_gp: 'Girone + Playoff',
      setup_third_place: 'Finale 3°/4° posto',
      setup_third_place_sub: 'Aggiunge la sfida tra i semifinalisti eliminati',
      setup_shuffle_btn: 'Rimescola Sorteggio',
      setup_bracket_preview: 'Anteprima Sorteggio Casuale',
      setup_step3: '3. Partecipanti',
      setup_add_hint: 'Aggiungi da 3 a 8 giocatori.',
      setup_add_hint_doubles: 'Aggiungi da 3 a 8 coppie o squadre.',
      setup_add_hint_am: 'Aggiungi da 4 a 8 giocatori (rotazione 2v2 automatica).',
      setup_add_hint_bracket: 'Aggiungi da 3 a 32 partecipanti (tabellone 4 / 8 / 16 / 32 con BYE automatici).',
      setup_player_ph: 'Nome giocatore...',
      setup_team_ph: 'Nome coppia / squadra...',
      setup_add_btn: 'Aggiungi',
      setup_double_round: 'Andata e Ritorno',
      setup_double_round_sub: 'Raddoppia il calendario con sfide incrociate',
      setup_generate_btn: 'Genera Calendario',

      // Matches, Standings, History
      matches_title: 'Partite',
      matches_view_single: 'Partita',
      matches_view_list: 'Calendario',
      matches_view_bracket: 'Tabellone',
      matches_progress: 'Progresso torneo',
      bracket_title: 'Tabellone Torneo',
      bracket_fullscreen: 'Schermo Intero',
      bracket_fit: 'Adatta',
      bracket_share_png: 'Tabellone PNG',
      bracket_champion: 'Campione',
      bracket_final: 'Finale',
      bracket_third_place: 'Finale 3°/4°',
      bracket_bye: 'BYE',
      adv_stats_title: 'Dati Avanzati Partita',
      adv_stats_hint: 'Statistiche interne opzionali',
      adv_global_title: 'Statistiche Avanzate · Dati Interni',
      adv_periods_title: 'Parziali Periodi',
      standings_title: 'Classifica',
      standings_share_text: 'Condividi Testo',
      standings_share_card: 'Card PNG',
      history_title: 'Storico & Stats',
      history_filter_sport: 'Filtra per Sport',
      history_all: 'Tutti',
      history_archive_label: 'Archivio Tornei',
      history_tap_details: 'Tocca per dettagli',
      history_memory_title: 'Gestione Memoria',
      history_memory_desc: 'Elimina definitivamente l\'intero archivio dei tornei e azzera lo spazio attivo (locale e cloud).',
      history_memory_btn: 'Azzera Memoria',
      memory_clear_admin_only_title: 'Permesso Admin Richiesto',
      memory_clear_admin_only_msg: 'Solo un Admin del TEAM può azzerare la memoria condivisa del TEAM. Puoi passare allo Spazio Personale dal selettore in alto per azzerare i tuoi dati privati.',
      memory_clear_team_warn: 'Sei sicuro di voler cancellare definitivamente TUTTI i tornei archiviati e il torneo attivo del TEAM <strong>{team}</strong> sul cloud per tutti i membri?\nL\'azione è irreversibile.',
      memory_clear_personal_warn: 'Sei sicuro di voler cancellare definitivamente tutti i tornei archiviati e i dati dello spazio attivo (locale e cloud)?\nL\'azione è irreversibile.',
      memory_clearing: 'Azzeramento...',
      memory_cleared_ok: 'Memoria azzerata definitivamente (locale e cloud)!',
      memory_clear_err: 'Impossibile completare l\'azzeramento sul cloud. Controlla la connessione e riprova.',
      auth_show_pw: 'Mostra password',
      auth_hide_pw: 'Nascondi password',
      end_archive_tournament: 'Termina e Archivia Il Torneo',
      end_archive_confirm_played: 'Vuoi terminare il torneo in corso e salvarlo nello storico permanente?',
      end_archive_confirm_empty: 'Nessuna partita è ancora stata completata. Vuoi terminare e chiudere il torneo in corso?',
      tour_controls_label: 'Gestione Torneo',
      discard_tour_btn: 'Elimina Torneo',
      discard_tour_title: 'Elimina Torneo in Corso',
      discard_tour_msg: 'Vuoi eliminare il torneo in corso senza salvarlo nello storico? Tutti i punteggi attuali andranno persi.',
      discard_tour_done: 'Torneo in corso eliminato.',
      adv_mode_switch_title: 'Punteggio Avanzato con Impatto Reale',
      adv_mode_switch_sub: 'I tasti azione aggiornano direttamente punteggio, set e statistiche avanzate',
      adv_actions_preview_lbl: 'Azioni sport',
      adv_mode_classic: 'Classica',
      adv_mode_advanced: 'Avanzata',
      adv_undo_btn: 'Annulla',
      adv_events_label: 'Eventi & Statistiche',
      adv_custom_add_btn: 'Aggiungi voce personalizzata',
      adv_custom_add_title: 'Nuova Azione Avanzata',
      adv_custom_add_desc: 'Aggiungi una voce specifica per questo torneo: può assegnare punti reali o registrare un evento statistico.',
      adv_custom_name_lbl: 'Nome Azione *',
      adv_custom_name_ph: 'Es. Schiacciata, Ace Vincente, Fallo Tecnico...',
      adv_custom_effect_lbl: 'Impatto sul Punteggio',
      adv_eff_self_pos: 'Assegna punti al giocatore (+)',
      adv_eff_opp_pos: 'Assegna punti all\'avversario (fallo/errore)',
      adv_eff_self_neg: 'Sottrai punti al giocatore (-)',
      adv_eff_stat_only: 'Solo statistica (0 punti)',
      adv_custom_pts_lbl: 'Valore Punti',
      rules_btn: 'Regolamento Ufficiale',
      rules_btn_short: 'Regole',
      rules_modal_title: 'Regolamento Ufficiale',
      rules_search_ph: 'Cerca regola, termine o sport (es. tie-break, fuorigioco, 180)...',
      rules_pick_sport: 'Seleziona sport',
      rules_no_results: 'Nessuna regola trovata per questa ricerca.',
      rules_sec_summary: 'Sintesi & Campo',
      rules_court_lbl: 'Area di gioco',
      rules_sec_scoring: 'Punteggio & Vittoria',
      rules_sec_fouls: 'Falli & Infrazioni',
      rules_sec_key: 'Regole Chiave',
      rules_sec_glossary: 'Glossario Rapido',
      history_guide_btn: 'Come funzionano ELO e Statistiche',
      history_guide_title: 'Guida a Ranking ELO & Storico',
      history_guide_elo_t: 'Cos\'è il Rating ELO?',
      history_guide_elo_d: 'Ogni giocatore parte da 1000 punti. Battendo avversari più forti guadagni più punti (K=24); perdendo contro chi ha ELO più alto ne perdi meno.',
      history_guide_wr_t: 'Win% (Percentuale Vittorie)',
      history_guide_wr_d: 'Rapporto tra partite vinte e partite giocate (escludendo i turni di riposo BYE).',
      history_guide_streak_t: 'Striscia Attuale & Striscia Record',
      history_guide_streak_d: 'Indica quante vittorie consecutive sono attive ora e la serie vincente più lunga mai raggiunta in questo filtro.',
      history_guide_rivalry_t: 'Sfida più giocata',
      history_guide_rivalry_d: 'Mostra la coppia di giocatori che si è affrontata più volte nei tornei selezionati.',
      history_guide_bye_t: 'BYE & Forfait (WO)',
      history_guide_bye_d: 'I BYE automatici non alterano ELO né Win%. I forfait (WO) assegnano vittoria a tavolino con esito registrato.',
      charts_title: 'Grafici',
      charts_sub_teams: 'Seleziona un TEAM per esplorare gli sport giocati',
      charts_sub_sports: 'Sport con dati salvati',
      charts_back_teams: 'Tutti i TEAM',
      charts_back_sports: 'Tutti gli Sport',
      charts_no_data: 'Nessun dato salvato ancora in questo spazio.',
      charts_no_sports: 'Nessuno sport giocato con dati salvati.',
      charts_tab_overview: 'Panoramica',
      charts_tab_player: 'Giocatore',
      charts_tab_h2h: 'Testa a Testa',
      charts_tab_matches: 'Partite',
      charts_adv_section: 'Dati Avanzati',
      privacy_short: 'Privacy',
      terms_short: 'Termini',
      delete_acc_short: 'Elimina Account',
      lang_switched: 'Lingua impostata su Italiano'
    },
    en: {
      app_doc_title: 'TORNEI — Multi-Sport Arena',
      sw_new_version: 'New version available!',
      sw_update: 'Update',
      pwa_install_prompt: 'Install TORNEI on Home Screen',
      pwa_install: 'Install',
      close: 'Close',
      cancel: 'Cancel',
      confirm: 'Confirm',
      save: 'Save',
      edit: 'Edit',
      delete: 'Delete',
      open: 'Open',
      copy: 'Copy',
      send: 'Share',
      accept: 'Accept',
      decline: 'Decline',
      back: 'Back',
      personal_space: 'Personal',
      personal_space_full: 'Personal Space',
      personal_space_sub: 'Private to your account only',
      local_guest_space: 'Local Only',
      local_guest_sub: 'Guest mode on this device (no account)',
      sync_live: 'Live Sync',
      sync_saving: 'Saving...',
      sync_connecting: 'Connecting...',
      sync_offline: 'Offline Cache',
      sync_local: 'Local Only',

      theme_dark: 'Dark',
      theme_light: 'Light',
      theme_sole: 'Sun',
      theme_title: 'Display Theme',
      lang_title: 'Language / Lingua',
      lang_it: 'Italiano',
      lang_en: 'English',

      nav_team: 'Team',
      nav_setup: 'Setup',
      nav_matches: 'Matches',
      nav_standings: 'Standings',
      nav_history: 'History',
      nav_charts: 'Charts',

      // Tools sheet
      tools_title: 'Tools & Settings',
      tools_courtside: 'Courtside',
      tools_wake: 'Keep Screen Awake',
      tools_voice: 'Voice Score Callouts',
      tools_account_backup: 'Account & Backup',
      tools_profile: 'Personal Profile & Photo',
      tools_blocked_users: 'Blocked Users',
      tools_export: 'Export JSON or Quick Code',
      tools_import: 'Import Backup / Merge History',
      tools_reset_tour: 'End & Archive Tournament',
      tools_legal_privacy: 'Legal & Privacy',
      tools_privacy: 'Privacy Policy (GDPR)',
      tools_terms: 'Terms of Service & EULA',
      tools_delete_account: 'Permanently Delete Account',
      tools_login_account: 'Sign In or Create Cloud Account',

      // Workspace sheet
      ws_switch_title: 'Switch TEAM',
      ws_create_team: '+ Create TEAM',
      ws_join_code: 'Join with Code',
      ws_members_count: '{n} members',

      // Auth Gate
      auth_subtitle: 'Sign in to create TEAMs and sync tournaments, standings, and stats live.',
      auth_tab_login: 'Sign In',
      auth_tab_signup: 'Sign Up',
      auth_nickname: 'Nickname',
      auth_nickname_ph: 'e.g. Alex, Sam, Taylor...',
      auth_email: 'Email',
      auth_email_ph: 'you@example.com',
      auth_password: 'Password',
      auth_password_ph: 'At least 8 characters',
      auth_submit_login: 'Sign In',
      auth_submit_signup: 'Create Account',
      auth_wait: 'Please wait...',
      auth_forgot: 'Forgot password?',
      auth_resend: 'Resend email',
      auth_guest_btn: 'Continue without account (Local Only)',
      auth_guest_hint: 'Use all sports offline right away, and sign in anytime to sync TEAMs.',
      auth_consent_html: 'I confirm I am at least <strong>14 years old</strong> (or have parental consent), accept the <button type="button" class="legal-link-btn" onclick="app.openLegalModal(\'terms\')">Terms of Service</button> and have read the <button type="button" class="legal-link-btn" onclick="app.openLegalModal(\'privacy\')">Privacy Policy</button>.',
      auth_consent_warn: 'Please confirm minimum age (14+), accept the Terms of Service and acknowledge the Privacy Policy.',
      auth_password_short: 'Password must be at least 8 characters long.',
      auth_created_check_email: '<strong>Account created!</strong> Check your email (<strong>{email}</strong>) and tap the confirmation link, then return here to sign in.',
      auth_confirm_toast: 'Confirm your email to finish signing up.',
      auth_logged_in: 'Signed in!',
      auth_err_invalid: 'Incorrect email or password.',
      auth_err_unconfirmed: 'Email not confirmed yet. Check your inbox (and Spam).',
      auth_err_exists: 'This email is already registered. Try signing in.',
      auth_err_generic: 'Authentication error.',
      auth_enter_email_first: 'Enter your email first.',
      auth_enter_email_above: 'Enter your email in the field above first.',
      auth_confirm_resent: 'Confirmation email sent again!',
      auth_reset_sent: 'Password reset link sent to {email}',
      auth_reset_sent_detail: 'Recovery email sent to <strong>{email}</strong>! Check Spam as well. If the link does not open, tap below to enter your recovery code.',
      auth_reset_rate_limit: 'Please wait a few seconds before requesting another recovery email.',
      auth_recovery_expired: 'This recovery link has expired or was already used. Request a new one or enter the recovery code from your email.',
      auth_recovery_code_btn: 'Have a code?',
      auth_recovery_code_title: 'Recover with Email Code',
      auth_recovery_code_desc: 'Enter your email and the verification code from your password reset email.',
      auth_recovery_code_label: 'Recovery Code',
      auth_recovery_code_verify: 'Verify Code',
      auth_recovery_code_invalid: 'Enter a valid email and recovery code.',
      auth_signout_title: 'Sign Out',
      auth_signout_msg: 'Sign out of your personal account on this device?',
      auth_signout_btn: 'Sign Out',
      auth_signed_out: 'Signed out',
      auth_new_pw_title: 'Set New Password',
      auth_new_pw_desc: 'Enter your new password (at least 8 characters) to complete password recovery.',
      auth_new_pw_label: 'New Password',
      auth_new_pw_confirm: 'Confirm Password',
      auth_new_pw_mismatch: 'Passwords do not match.',
      auth_new_pw_saved: 'Password updated successfully!',

      // Team View
      team_my_teams: 'Your TEAMs',
      team_guest_title: 'Local-Only Guest Mode',
      team_guest_desc: 'You are using TORNEI offline without an account. Sign in or sign up to create custom TEAMs, invite friends, and sync live tournaments across devices.',
      team_guest_cta: 'Sign In or Create Account',
      team_pending_invites: 'Pending Invites',
      team_invited_by: 'Invited by {name}',
      team_invite_code: 'TEAM Invite Code',
      team_regenerate: 'Regenerate',
      team_invite_direct: 'Invite by Nickname or Email',
      team_invite_ph: 'Friend nickname or email...',
      team_invite_btn: 'Invite',
      team_members_label: 'TEAM Members',
      team_role_admin: 'Admin',
      team_role_member: 'Member',
      team_you: '(You)',
      team_make_admin: 'Make Admin',
      team_remove_admin: 'Remove Admin',
      team_member_actions: 'Actions',
      team_member_manage: 'Manage',
      team_menu_group_manage: 'TEAM Management',
      team_menu_group_safety: 'Safety',
      team_make_admin_desc: 'Can edit TEAM and manage members',
      team_remove_admin_desc: 'Switch back to standard member',
      team_remove_member: 'Remove from TEAM',
      team_remove_member_desc: 'Removes participant from the group',
      team_report_user_full: 'Report user',
      team_report_user_desc: 'Send a report reviewed within 24h',
      team_block_user_full: 'Block user',
      team_block_user_desc: 'Hides name, photo, and invites',
      team_leave: 'Leave TEAM',
      team_delete: 'Delete TEAM',
      team_report_btn: 'Report TEAM or offensive content',
      team_none_yet: 'You are not in any TEAM yet. Create one or join with an invite code.',
      team_local_found: '<strong>{n} local tournaments</strong> found on this device',
      team_import_here: 'Import here',
      team_blocked_user_label: 'Blocked user',
      team_block_btn: 'Block',
      team_report_user_btn: 'Report',
      team_unblock_btn: 'Unblock',
      team_blocked_none: 'You have not blocked any users.',
      team_blocked_title: 'Blocked Users',
      team_blocked_desc: 'Nicknames, profile photos, and invites from blocked users are immediately hidden from your view.',
      team_block_confirm_title: 'Block User',
      team_block_confirm_msg: 'Block {name}? Their nickname, avatar photo, and future invites will be hidden immediately.',
      team_blocked_toast: '{name} blocked. Their content is now hidden.',
      team_unblocked_toast: 'User unblocked.',

      // Report & Delete Account
      report_title: 'Report Content / User',
      report_desc: 'You are reporting <strong>{target}</strong>. We review all reports within 24 hours.',
      report_reason: 'Reason *',
      report_r_name: 'Offensive name or description',
      report_r_avatar: 'Inappropriate profile / TEAM image',
      report_r_harassment: 'Harassment or abusive behavior',
      report_r_spam: 'Spam or irrelevant content',
      report_r_other: 'Other reason',
      report_details: 'Details (optional)',
      report_details_ph: 'Briefly describe the issue...',
      report_submit: 'Submit Report',
      report_sending: 'Sending...',
      report_sent: 'Report submitted. Thank you for helping keep TORNEI safe!',
      delete_acc_title: 'Permanently Delete Account',
      delete_acc_desc: 'This action is <strong>irreversible</strong>: your account, profile, uploaded avatars (including solo TEAM avatars), and personal space will be permanently erased.',
      delete_acc_prompt: 'Type DELETE (or ELIMINA) to confirm',
      delete_acc_keyword: 'DELETE',
      delete_acc_btn: 'Delete Permanently',
      delete_acc_working: 'Deleting...',
      delete_acc_done: 'Account and personal data permanently deleted.',
      delete_acc_warn: 'Type DELETE (or ELIMINA) to confirm.',
      profanity_blocked: 'This text violates our community guidelines.',

      // Setup View
      setup_title: 'New Tournament',
      setup_ready: 'Ready',
      setup_in_progress: 'In Progress',
      setup_tour_name: 'Tournament Name',
      setup_optional: 'Optional',
      setup_tour_name_ph: 'e.g. Summer Cup, Friday Night...',
      setup_step1: '1. Choose Sport',
      setup_search_ph: 'Search sport (Padel, Soccer, Cards...)',
      setup_no_sport_found: 'No sport found for "<strong>{q}</strong>".',
      setup_create_custom: '+ Create "{q}" as Custom Sport',
      setup_change_sport: 'Change sport',
      setup_step2: '2. Mode & Format',
      setup_mode_singles: 'Singles 1v1',
      setup_mode_doubles: 'Doubles 2v2',
      setup_mode_americano: 'Americano',
      setup_fmt_rr: 'Round Robin',
      setup_fmt_ko: 'Knockout',
      setup_fmt_random_ko: 'Random Bracket',
      setup_fmt_gp: 'Group + Playoff',
      setup_third_place: '3rd / 4th Place Match',
      setup_third_place_sub: 'Adds a bronze medal match between semifinal losers',
      setup_shuffle_btn: 'Shuffle Draw',
      setup_bracket_preview: 'Random Draw Preview',
      setup_step3: '3. Participants',
      setup_add_hint: 'Add 3 to 8 players.',
      setup_add_hint_doubles: 'Add 3 to 8 pairs or teams.',
      setup_add_hint_am: 'Add 4 to 8 players (automatic 2v2 rotation).',
      setup_add_hint_bracket: 'Add 3 to 32 participants (4 / 8 / 16 / 32 bracket with automatic BYEs).',
      setup_player_ph: 'Player name...',
      setup_team_ph: 'Pair / team name...',
      setup_add_btn: 'Add',
      setup_double_round: 'Home & Away',
      setup_double_round_sub: 'Double the schedule with return matches',
      setup_generate_btn: 'Generate Schedule',

      // Matches, Standings, History
      matches_title: 'Matches',
      matches_view_single: 'Match',
      matches_view_list: 'Schedule',
      matches_view_bracket: 'Bracket',
      matches_progress: 'Tournament progress',
      bracket_title: 'Tournament Bracket',
      bracket_fullscreen: 'Fullscreen',
      bracket_fit: 'Fit',
      bracket_share_png: 'Bracket PNG',
      bracket_champion: 'Champion',
      bracket_final: 'Final',
      bracket_third_place: '3rd Place',
      bracket_bye: 'BYE',
      adv_stats_title: 'Advanced Match Stats',
      adv_stats_hint: 'Optional internal metrics',
      adv_global_title: 'Advanced Stats · Match Metrics',
      adv_periods_title: 'Period Splits',
      standings_title: 'Standings',
      standings_share_text: 'Share Text',
      standings_share_card: 'PNG Card',
      history_title: 'History & Stats',
      history_filter_sport: 'Filter by Sport',
      history_all: 'All',
      history_archive_label: 'Tournament Archive',
      history_tap_details: 'Tap for details',
      history_memory_title: 'Storage Management',
      history_memory_desc: 'Permanently delete the tournament archive and reset active workspace data (local & cloud).',
      history_memory_btn: 'Clear Storage',
      memory_clear_admin_only_title: 'Admin Permission Required',
      memory_clear_admin_only_msg: 'Only a TEAM Admin can wipe shared TEAM storage. Switch to Personal Space in the header to clear your private data.',
      memory_clear_team_warn: 'Permanently delete ALL archived tournaments and the live tournament in TEAM <strong>{team}</strong> from the cloud for all members?\nThis cannot be undone.',
      memory_clear_personal_warn: 'Permanently delete all archived tournaments and active workspace data (local & cloud)?\nThis cannot be undone.',
      memory_clearing: 'Clearing...',
      memory_cleared_ok: 'Storage permanently cleared (local & cloud)!',
      memory_clear_err: 'Could not clear cloud storage. Check your connection and try again.',
      auth_show_pw: 'Show password',
      auth_hide_pw: 'Hide password',
      end_archive_tournament: 'End & Archive Tournament',
      end_archive_confirm_played: 'Finish the current tournament and save it permanently to History?',
      end_archive_confirm_empty: 'No matches have been completed yet. Close the current tournament?',
      tour_controls_label: 'Tournament Actions',
      discard_tour_btn: 'Delete Tournament',
      discard_tour_title: 'Delete Active Tournament',
      discard_tour_msg: 'Delete the active tournament without saving it to History? All current match scores will be lost.',
      discard_tour_done: 'Active tournament deleted.',
      adv_mode_switch_title: 'Real-Impact Advanced Scoring',
      adv_mode_switch_sub: 'Action buttons directly update match score, sets, and advanced stats',
      adv_actions_preview_lbl: 'Sport actions',
      adv_mode_classic: 'Classic',
      adv_mode_advanced: 'Advanced',
      adv_undo_btn: 'Undo',
      adv_events_label: 'Events & Stats',
      adv_custom_add_btn: 'Add custom action',
      adv_custom_add_title: 'New Custom Action',
      adv_custom_add_desc: 'Add a custom action for this tournament: it can award real points or track a pure stat.',
      adv_custom_name_lbl: 'Action Name *',
      adv_custom_name_ph: 'e.g. Dunk, Winning Ace, Technical Foul...',
      adv_custom_effect_lbl: 'Score Impact',
      adv_eff_self_pos: 'Award points to player (+)',
      adv_eff_opp_pos: 'Award points to opponent (foul/error)',
      adv_eff_self_neg: 'Subtract points from player (-)',
      adv_eff_stat_only: 'Stat only (0 points)',
      adv_custom_pts_lbl: 'Point Value',
      rules_btn: 'Official Rules',
      rules_btn_short: 'Rules',
      rules_modal_title: 'Official Rules',
      rules_search_ph: 'Search rule, term, or sport (e.g. tiebreak, offside, 180)...',
      rules_pick_sport: 'Select sport',
      rules_no_results: 'No matching rules found.',
      rules_sec_summary: 'Summary & Court',
      rules_court_lbl: 'Playing area',
      rules_sec_scoring: 'Scoring & Winning',
      rules_sec_fouls: 'Fouls & Violations',
      rules_sec_key: 'Key Rules',
      rules_sec_glossary: 'Quick Glossary',
      history_guide_btn: 'How ELO & History Stats Work',
      history_guide_title: 'ELO Ranking & History Guide',
      history_guide_elo_t: 'What is ELO Rating?',
      history_guide_elo_d: 'Every player starts at 1000. Beating higher-rated opponents earns more points (K=24); losing to higher-rated opponents costs fewer.',
      history_guide_wr_t: 'Win% (Win Rate)',
      history_guide_wr_d: 'Percentage of matches won out of total matches played (automatic BYEs excluded).',
      history_guide_streak_t: 'Current & Record Streak',
      history_guide_streak_d: 'Shows your active consecutive win streak alongside your all-time longest streak in this filter.',
      history_guide_rivalry_t: 'Top Rivalry',
      history_guide_rivalry_d: 'Displays the pair of players who have faced each other most often across selected tournaments.',
      history_guide_bye_t: 'BYEs & Walkovers (WO)',
      history_guide_bye_d: 'Automatic BYEs do not affect ELO or Win%. Walkovers record a forfeit win cleanly.',
      charts_title: 'Charts',
      charts_sub_teams: 'Select a TEAM to explore played sports',
      charts_sub_sports: 'Sports with saved data',
      charts_back_teams: 'All TEAMs',
      charts_back_sports: 'All Sports',
      charts_no_data: 'No saved data in this space yet.',
      charts_no_sports: 'No played sports with saved data yet.',
      charts_tab_overview: 'Overview',
      charts_tab_player: 'Player',
      charts_tab_h2h: 'Head to Head',
      charts_tab_matches: 'Matches',
      charts_adv_section: 'Advanced Data',
      privacy_short: 'Privacy',
      terms_short: 'Terms',
      delete_acc_short: 'Delete Account',
      lang_switched: 'Language set to English'
    }
  };

  var PROFANITY_RE = /\b(porcodio|dioporco|diocane|madonnaputtana|porcamadonna|vaffanculo|testadicazzo|figliodiputtana|frocio|negro|nigger|faggot|cunt|kike|chink|spic|retard|nazi|hitler|kill\s+yourself|kys|child\s*porn|pedofil\w*|stupro|rape)\b/i;

  function containsObjectionableText(str) {
    return PROFANITY_RE.test(String(str || ''));
  }

  function t(key, vars) {
    var table = DICT[currentLang] || DICT.it;
    var val = (key in table) ? table[key] : ((key in DICT.it) ? DICT.it[key] : key);
    if (vars && typeof val === 'string') {
      Object.keys(vars).forEach(function(k) {
        val = val.split('{' + k + '}').join(String(vars[k] == null ? '' : vars[k]));
      });
    }
    return val;
  }

  function getLang() {
    return currentLang;
  }

  function setLang(lang) {
    currentLang = (lang === 'en') ? 'en' : 'it';
    safeSet(LANG_KEY, currentLang);
    applyDom();
    return currentLang;
  }

  function setText(id, key, vars) {
    if (typeof document === 'undefined') return;
    var el = document.getElementById(id);
    if (el) el.textContent = t(key, vars);
  }

  function setHtml(id, key, vars) {
    if (typeof document === 'undefined') return;
    var el = document.getElementById(id);
    if (el) el.innerHTML = t(key, vars);
  }

  function setPlaceholder(id, key) {
    if (typeof document === 'undefined') return;
    var el = document.getElementById(id);
    if (el) el.placeholder = t(key);
  }

  function applyDom() {
    if (typeof document === 'undefined') return;
    try {
      if (document.documentElement) document.documentElement.lang = currentLang;
      document.title = t('app_doc_title');
    } catch (e) {}

    // Banners
    setText('swBannerText', 'sw_new_version');
    setText('swBannerBtn', 'sw_update');
    setText('pwaBannerText', 'pwa_install_prompt');
    setText('pwaBannerInstallBtn', 'pwa_install');
    setText('pwaBannerCloseBtn', 'close');

    // Bottom Navigation
    setText('navLblTeam', 'nav_team');
    setText('navLblSetup', 'nav_setup');
    setText('navLblMatches', 'nav_matches');
    setText('navLblHistory', 'nav_history');
    setText('navLblCharts', 'nav_charts');

    // Setup static texts
    setText('setupPageTitle', 'setup_title');
    setText('lblTourName', 'setup_tour_name');
    setText('lblTourOptional', 'setup_optional');
    setPlaceholder('tournamentNameInput', 'setup_tour_name_ph');
    setText('lblStep1Sport', 'setup_step1');
    setPlaceholder('sportSearchInput', 'setup_search_ph');
    setText('lblStep2Mode', 'setup_step2');
    setText('pill-mode-singles', 'setup_mode_singles');
    setText('pill-mode-doubles', 'setup_mode_doubles');
    setText('pill-mode-americano', 'setup_mode_americano');
    setText('pill-fmt-round_robin', 'setup_fmt_rr');
    setText('pill-fmt-knockout', 'setup_fmt_ko');
    setText('pill-fmt-random_knockout', 'setup_fmt_random_ko');
    setText('pill-fmt-group_playoff', 'setup_fmt_gp');
    setText('lblThirdPlace', 'setup_third_place');
    setText('lblThirdPlaceSub', 'setup_third_place_sub');
    setText('lblStep3Players', 'setup_step3');
    setText('btnAddPlayer', 'setup_add_btn');
    setText('lblDoubleRound', 'setup_double_round');
    setText('lblDoubleRoundSub', 'setup_double_round_sub');
    setText('btnGenerate', 'setup_generate_btn');

    // Matches, Standings, History, Charts static texts
    setText('btnViewSingle', 'matches_view_single');
    setText('btnViewList', 'matches_view_list');
    setText('btnViewStandings', 'standings_title');
    setText('matchesProgressLabel', 'matches_progress');
    setText('btnShareLbl', 'standings_share_text');
    setText('btnShareCardLbl', 'standings_share_card');
    setText('historyPageTitle', 'history_title');
    setText('chartsPageTitle', 'charts_title');
    setText('lblFilterSport', 'history_filter_sport');
    setText('lblArchiveTitle', 'history_archive_label');
    setText('lblArchiveHint', 'history_tap_details');
    setText('lblMemoryTitle', 'history_memory_title');
    setText('lblMemoryDesc', 'history_memory_desc');
    setText('btnClearMemoryLbl', 'history_memory_btn');

    // Workspace sheet
    setText('wsSheetTitle', 'ws_switch_title');
    setText('wsSheetCloseBtn', 'close');
    setText('wsSheetCreateBtn', 'ws_create_team');
    setText('wsSheetJoinBtn', 'ws_join_code');

    // Auth Gate
    setText('authSubtitle', 'auth_subtitle');
    setText('authTabLogin', 'auth_tab_login');
    setText('authTabSignup', 'auth_tab_signup');
    setText('lblAuthNickname', 'auth_nickname');
    setPlaceholder('authDisplayName', 'auth_nickname_ph');
    setText('lblAuthEmail', 'auth_email');
    setPlaceholder('authEmail', 'auth_email_ph');
    setText('lblAuthPassword', 'auth_password');
    setPlaceholder('authPassword', 'auth_password_ph');
    setHtml('authConsentText', 'auth_consent_html');
    setText('btnAuthForgot', 'auth_forgot');
    setText('btnAuthRecoveryCode', 'auth_recovery_code_btn');
    setText('btnResendConfirm', 'auth_resend');
    setText('btnGuestContinue', 'auth_guest_btn');
    setText('authGuestHint', 'auth_guest_hint');
    setText('authLegalPrivacyBtn', 'tools_privacy');
    setText('authLegalTermsBtn', 'tools_terms');

    // Tools Sheet
    setText('toolsSheetTitle', 'tools_title');
    setText('toolsCloseBtn', 'close');
    setText('lblToolsTheme', 'theme_title');
    setText('lblToolsLang', 'lang_title');
    setText('themeOptDarkLbl', 'theme_dark');
    setText('themeOptLightLbl', 'theme_light');
    setText('themeOptSoleLbl', 'theme_sole');
    setText('lblToolsCourtside', 'tools_courtside');
    setText('lblToolsWake', 'tools_wake');
    setText('lblToolsVoice', 'tools_voice');
    setText('lblToolsAccount', 'tools_account_backup');
    setText('lblToolsProfile', 'tools_profile');
    setText('lblToolsBlocked', 'tools_blocked_users');
    setText('lblToolsExport', 'tools_export');
    setText('lblToolsImport', 'tools_import');
    setText('lblToolsReset', 'tools_reset_tour');
    setText('lblToolsLegal', 'tools_legal_privacy');
    setText('lblToolsPrivacy', 'tools_privacy');
    setText('lblToolsTerms', 'tools_terms');
    setText('lblToolsDeleteAcc', 'tools_delete_account');
    setText('lblToolsGuestLogin', 'tools_login_account');

    // Highlight active language pills
    ['it', 'en'].forEach(function(l) {
      var pill = document.getElementById('langOpt-' + l);
      if (pill) pill.classList.toggle('selected', currentLang === l);
      var authPill = document.getElementById('authLang-' + l);
      if (authPill) authPill.classList.toggle('selected', currentLang === l);
    });
  }

  global.TorneiI18n = {
    getLang: getLang,
    setLang: setLang,
    t: t,
    applyDom: applyDom,
    containsObjectionableText: containsObjectionableText,
    DICT: DICT
  };
})(typeof window !== 'undefined' ? window : globalThis);

// =============================================================================
// TORNEI Multi-Sport — CloudSync Engine
// Handles Supabase Auth, Personal Profile, Multi-TEAM, Invites, Storage Avatars,
// Optimistic Versioned Live Sync, and Realtime Subscriptions.
// =============================================================================
(function(global) {
  var ACTIVE_WS_KEY = 'tornei_active_workspace';
  var CACHE_PREFIX = 'tornei_ws_';
  var GUEST_MODE_KEY = 'tornei_guest_mode';
  var LEGAL_VERSION = '2026-12-v2';
  var LEGACY_KEY = 'minitennis_data';
  var AUTH_REDIRECT_URL = 'https://tornei-sm.vercel.app/';
  var AUTH_RECOVERY_REDIRECT_URL = 'https://tornei-sm.vercel.app/?recovery=1';

  function safeGet(k) {
    try { return localStorage.getItem(k); } catch(e) { return null; }
  }
  function safeSet(k, v) {
    try { localStorage.setItem(k, v); } catch(e) {}
  }
  function safeRemove(k) {
    try { localStorage.removeItem(k); } catch(e) {}
  }
  function checkCleanText(str) {
    if (global.TorneiI18n && typeof global.TorneiI18n.containsObjectionableText === 'function') {
      return !global.TorneiI18n.containsObjectionableText(str);
    }
    return true;
  }
  function tMsg(key, fallback) {
    if (global.TorneiI18n && typeof global.TorneiI18n.t === 'function') return global.TorneiI18n.t(key);
    return fallback;
  }

  function CloudSync(app) {
    this.app = app;
    this.cloud = global.TorneiCloud || null;
    this.sb = this.cloud && this.cloud.client ? this.cloud.client : null;

    this.session = null;
    this.user = null;
    this.profile = null;
    this.guestMode = safeGet(GUEST_MODE_KEY) === '1';

    this.teams = [];           // [{ id, name, description, avatar_url, default_sport, invite_code, role, members: [...], liveActive, liveSport, liveName }]
    this.pendingInvites = [];  // [{ id, team_id, team_name, team_avatar, inviter_id, inviter_name, created_at }]
    this.blockedUserIds = [];  // [uuid, ...]
    this.blockedUsers = [];    // [{ blocked_id, reason, created_at, display_name }]
    this.activeWorkspace = safeGet(ACTIVE_WS_KEY) || 'personal'; // 'personal' or team UUID
    this.liveVersion = 1;
    this.realtimeStatus = 'offline'; // 'offline' | 'connecting' | 'live' | 'syncing'
    this.pendingSync = false;

    this._saveTimer = null;
    this._teamChannel = null;
    this._userChannel = null;
    this._applyingRemote = false;
    this._initialized = false;
    this._analyticsCache = {};
    var initParams = (this.cloud && this.cloud.initialAuthParams) || {};
    this._pendingPasswordRecovery = !!(initParams.isRecovery && !initParams.error && !initParams.errorCode);
    this._initialAuthParams = initParams;
  }

  CloudSync.prototype._cleanAuthUrl = function() {
    if (typeof window === 'undefined' || !window.history || typeof window.history.replaceState !== 'function' || !window.location) return;
    try {
      if (window.location.hash || window.location.search) {
        window.history.replaceState({}, (typeof document !== 'undefined' && document.title) ? document.title : 'TORNEI', window.location.pathname || '/');
      }
    } catch (e) {}
  };

  CloudSync.prototype._triggerRecoveryModalIfPending = function() {
    if (!this._pendingPasswordRecovery || !this.user) return false;
    this._pendingPasswordRecovery = false;
    this.disableGuestMode();
    this._cleanAuthUrl();
    if (this.app && typeof this.app.openSetNewPasswordModal === 'function') {
      this.app.openSetNewPasswordModal();
    }
    return true;
  };

  CloudSync.prototype.isWorkspaceAdmin = function() {
    if (!this.activeWorkspace || this.activeWorkspace === 'personal') return true;
    var team = this.getActiveTeam();
    return !!(team && team.role === 'admin');
  };

  CloudSync.prototype.isAvailable = function() {
    return !!this.sb;
  };

  CloudSync.prototype.isAuthenticated = function() {
    return !!(this.session && this.user);
  };

  CloudSync.prototype.isGuestMode = function() {
    return !this.isAuthenticated() && !!this.guestMode;
  };

  CloudSync.prototype.enableGuestMode = function() {
    this.guestMode = true;
    safeSet(GUEST_MODE_KEY, '1');
    this.activeWorkspace = 'personal';
    this._setRealtimeStatus('offline');
    if (this.app && typeof this.app.onAuthChanged === 'function') {
      this.app.onAuthChanged(false);
    }
  };

  CloudSync.prototype.disableGuestMode = function() {
    this.guestMode = false;
    safeRemove(GUEST_MODE_KEY);
  };

  CloudSync.prototype.isUserBlocked = function(userId) {
    return !!(userId && this.blockedUserIds.indexOf(userId) !== -1);
  };

  CloudSync.prototype.getActiveTeam = function() {
    if (!this.activeWorkspace || this.activeWorkspace === 'personal') return null;
    var id = this.activeWorkspace;
    return this.teams.find(function(t) { return t.id === id; }) || null;
  };

  CloudSync.prototype.getMemberAvatarMap = function() {
    var map = {};
    var self = this;
    var team = this.getActiveTeam();
    if (team && Array.isArray(team.members)) {
      team.members.forEach(function(m) {
        if (m.user_id && self.isUserBlocked(m.user_id)) return;
        if (m.display_name && m.avatar_url) {
          map[m.display_name.toLowerCase()] = m.avatar_url;
        }
      });
    }
    if (this.profile && this.profile.display_name && this.profile.avatar_url) {
      map[this.profile.display_name.toLowerCase()] = this.profile.avatar_url;
    }
    return map;
  };

  CloudSync.prototype.getCacheKey = function(wsId) {
    var id = wsId || this.activeWorkspace || 'personal';
    var uid = this.user ? this.user.id : 'anon';
    return CACHE_PREFIX + uid + '_' + id;
  };

  CloudSync.prototype.init = function() {
    var self = this;
    if (!this.sb) {
      // Fallback for headless unit tests without Supabase client
      this._setRealtimeStatus('offline');
      return Promise.resolve();
    }

    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('online', function() {
        if (self.isAuthenticated()) {
          if (self.pendingSync) self.flushSync(true);
          else self.refreshActiveWorkspace();
        }
      });
    }

    this.sb.auth.onAuthStateChange(function(event, session) {
      var prevUid = self.user ? self.user.id : null;
      var nextUid = session && session.user ? session.user.id : null;
      self.session = session || null;
      self.user = session && session.user ? session.user : null;
      if (self.session && self.session.access_token && self.sb.realtime && self.sb.realtime.setAuth) {
        self.sb.realtime.setAuth(self.session.access_token);
      }

      if (event === 'PASSWORD_RECOVERY' && self.user) {
        self._pendingPasswordRecovery = true;
        self._triggerRecoveryModalIfPending();
      }

      if (event === 'SIGNED_OUT' || !self.user) {
        self._teardownChannels();
        self.profile = null;
        self.teams = [];
        self.pendingInvites = [];
        self.blockedUserIds = [];
        self.blockedUsers = [];
        self._setRealtimeStatus('offline');
        self.app.onAuthChanged(false);
      } else if (nextUid && (nextUid !== prevUid || !self._initialized)) {
        self.disableGuestMode();
        self._initialized = true;
        self._bootstrapSignedInUser().then(function() {
          self._triggerRecoveryModalIfPending();
        });
      } else if (self._pendingPasswordRecovery && self.user) {
        self._triggerRecoveryModalIfPending();
      }
    });

    var initP = this._initialAuthParams || {};
    var preAuthStep = Promise.resolve();
    if (initP.error || initP.errorCode) {
      this._pendingPasswordRecovery = false;
      this._cleanAuthUrl();
      if (this.app && typeof this.app.showAuthNotice === 'function') {
        var expired = initP.errorCode === 'otp_expired' || /expired|invalid/i.test(String(initP.errorDescription || initP.error || ''));
        var errMsg = expired
          ? tMsg('auth_recovery_expired', 'Il link di recupero è scaduto o già utilizzato. Richiedine uno nuovo oppure inserisci il codice ricevuto via email.')
          : String(initP.errorDescription || initP.error || tMsg('auth_err_generic', 'Errore di autenticazione.'));
        this.app.showAuthNotice(errMsg, 'error', true);
      }
    } else if (initP.tokenHash && initP.type === 'recovery' && this.sb.auth && typeof this.sb.auth.verifyOtp === 'function') {
      // Anti-prefetch direct recovery link (?token_hash=...&type=recovery)
      preAuthStep = this.sb.auth.verifyOtp({
        token_hash: initP.tokenHash,
        type: 'recovery'
      }).then(function(vRes) {
        if (vRes && vRes.error) {
          self._pendingPasswordRecovery = false;
          self._cleanAuthUrl();
          if (self.app && typeof self.app.showAuthNotice === 'function') {
            self.app.showAuthNotice(tMsg('auth_recovery_expired', 'Il link di recupero è scaduto o già utilizzato. Richiedine uno nuovo.'), 'error', true);
          }
        } else {
          self._pendingPasswordRecovery = true;
          self._cleanAuthUrl();
        }
      }).catch(function() {
        self._pendingPasswordRecovery = false;
      });
    } else if (initP.code && this.sb.auth && typeof this.sb.auth.exchangeCodeForSession === 'function') {
      preAuthStep = this.sb.auth.getSession().then(function(cur) {
        if (cur && cur.data && cur.data.session) return;
        return self.sb.auth.exchangeCodeForSession(initP.code).catch(function() {});
      });
    }

    return preAuthStep.then(function() {
      return self.sb.auth.getSession();
    }).then(function(res) {
      var session = res && res.data ? res.data.session : null;
      self.session = session;
      self.user = session && session.user ? session.user : null;
      if (self.session && self.session.access_token && self.sb.realtime && self.sb.realtime.setAuth) {
        self.sb.realtime.setAuth(self.session.access_token);
      }
      if (self.user) {
        self.disableGuestMode();
        if (!self._initialized) {
          self._initialized = true;
          return self._bootstrapSignedInUser().then(function() {
            self._triggerRecoveryModalIfPending();
          });
        }
        self._triggerRecoveryModalIfPending();
      } else {
        self.app.onAuthChanged(false);
        if (self._pendingPasswordRecovery) {
          self._pendingPasswordRecovery = false;
          self._cleanAuthUrl();
          if (self.app && typeof self.app.showAuthNotice === 'function') {
            self.app.showAuthNotice(tMsg('auth_recovery_expired', 'Il link di recupero è scaduto o aperto in un altro browser. Richiedine uno nuovo o usa il codice di recupero.'), 'error', true);
          }
        }
      }
    }).catch(function(err) {
      console.error('Auth init error', err);
      self.app.onAuthChanged(false);
    });
  };

  CloudSync.prototype._bootstrapSignedInUser = function() {
    var self = this;
    return this.loadProfile()
      .then(function() { return self.loadBlockedUsers(); })
      .then(function() { return self.loadTeamsAndInvites(); })
      .then(function() {
        // Restore last workspace or auto-select first team if user has one
        var saved = safeGet(ACTIVE_WS_KEY);
        if (saved && (saved === 'personal' || self.teams.some(function(t) { return t.id === saved; }))) {
          self.activeWorkspace = saved;
        } else if (self.teams.length > 0) {
          self.activeWorkspace = self.teams[0].id;
        } else {
          self.activeWorkspace = 'personal';
        }
        safeSet(ACTIVE_WS_KEY, self.activeWorkspace);
        self._subscribeUserChannel();
        self.app.onAuthChanged(true);
        return self.loadWorkspaceData(self.activeWorkspace);
      })
      .catch(function(err) {
        console.error('Bootstrap error', err);
        self.app.onAuthChanged(true);
      });
  };

  // ===== AUTH ACTIONS =====
  CloudSync.prototype.signIn = function(email, password) {
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    return this.sb.auth.signInWithPassword({
      email: String(email || '').trim(),
      password: String(password || '')
    }).then(function(res) {
      if (res.error) throw res.error;
      return res.data;
    });
  };

  CloudSync.prototype.signUp = function(displayName, email, password) {
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    var cleanName = String(displayName || '').trim();
    var cleanPass = String(password || '');
    if (cleanName.length < 2) return Promise.reject(new Error('Inserisci un nickname di almeno 2 caratteri.'));
    if (!checkCleanText(cleanName)) return Promise.reject(new Error(tMsg('profanity_blocked', 'Testo non consentito dalle linee guida della community.')));
    if (cleanPass.length < 8) return Promise.reject(new Error(tMsg('auth_password_short', 'La password deve avere almeno 8 caratteri.')));
    return this.sb.auth.signUp({
      email: String(email || '').trim(),
      password: cleanPass,
      options: {
        emailRedirectTo: AUTH_REDIRECT_URL,
        data: {
          display_name: cleanName,
          legal_version: LEGAL_VERSION,
          legal_accepted_at: new Date().toISOString(),
          age_14_confirmed: true
        }
      }
    }).then(function(res) {
      if (res.error) throw res.error;
      return res.data;
    });
  };

  CloudSync.prototype.resendConfirmation = function(email) {
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    return this.sb.auth.resend({
      type: 'signup',
      email: String(email || '').trim(),
      options: { emailRedirectTo: AUTH_REDIRECT_URL }
    }).then(function(res) {
      if (res.error) throw res.error;
      return res.data;
    });
  };

  CloudSync.prototype.resetPassword = function(email) {
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    return this.sb.auth.resetPasswordForEmail(String(email || '').trim(), {
      redirectTo: AUTH_RECOVERY_REDIRECT_URL
    }).then(function(res) {
      if (res.error) throw res.error;
      return res.data;
    });
  };

  CloudSync.prototype.verifyRecoveryCode = function(email, token) {
    var self = this;
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    var cleanEmail = String(email || '').trim();
    var cleanToken = String(token || '').replace(/\s+/g, '');
    if (!cleanEmail || cleanToken.length < 6) {
      return Promise.reject(new Error(tMsg('auth_recovery_code_invalid', 'Inserisci email e codice di recupero valido.')));
    }
    this._pendingPasswordRecovery = true;
    return this.sb.auth.verifyOtp({
      email: cleanEmail,
      token: cleanToken,
      type: 'recovery'
    }).then(function(res) {
      if (res.error) {
        self._pendingPasswordRecovery = false;
        throw res.error;
      }
      if (res.data && res.data.session) {
        self.session = res.data.session;
        self.user = res.data.session.user || res.data.user || null;
      }
      self._triggerRecoveryModalIfPending();
      return res.data;
    });
  };

  CloudSync.prototype.updatePassword = function(newPassword) {
    if (!this.sb || !this.user) return Promise.reject(new Error('Non autenticato'));
    var cleanPass = String(newPassword || '');
    if (cleanPass.length < 8) return Promise.reject(new Error(tMsg('auth_password_short', 'La password deve avere almeno 8 caratteri.')));
    return this.sb.auth.updateUser({ password: cleanPass }).then(function(res) {
      if (res.error) throw res.error;
      return res.data;
    });
  };

  CloudSync.prototype.signOut = function() {
    var self = this;
    this.flushSync(true);
    this._teardownChannels();
    this.disableGuestMode();
    if (!this.sb) return Promise.resolve();
    return this.sb.auth.signOut().then(function() {
      self.session = null;
      self.user = null;
      self.profile = null;
      self.teams = [];
      self.pendingInvites = [];
      self.blockedUserIds = [];
      self.blockedUsers = [];
      self._analyticsCache = {};
      self._initialized = false;
      self.app.onAuthChanged(false);
    });
  };

  // ===== PROFILE =====
  CloudSync.prototype.loadProfile = function() {
    var self = this;
    if (!this.sb || !this.user) return Promise.resolve(null);
    return this.sb
      .from('profiles')
      .select('id, display_name, avatar_url')
      .eq('id', this.user.id)
      .maybeSingle()
      .then(function(res) {
        if (res.data) {
          self.profile = res.data;
          return res.data;
        }
        var fallbackName = (self.user.user_metadata && self.user.user_metadata.display_name)
          || (self.user.email ? self.user.email.split('@')[0] : 'Giocatore');
        return self.sb
          .from('profiles')
          .upsert({ id: self.user.id, display_name: fallbackName.slice(0, 32) })
          .select('id, display_name, avatar_url')
          .single()
          .then(function(up) {
            self.profile = up.data || { id: self.user.id, display_name: fallbackName, avatar_url: null };
            return self.profile;
          });
      });
  };

  CloudSync.prototype.updateProfile = function(displayName, avatarFile) {
    var self = this;
    if (!this.sb || !this.user) return Promise.reject(new Error('Non autenticato'));
    var cleanName = String(displayName || '').trim().slice(0, 32);
    if (cleanName.length < 1) return Promise.reject(new Error('Inserisci un nickname valido.'));
    if (!checkCleanText(cleanName)) return Promise.reject(new Error(tMsg('profanity_blocked', 'Testo non consentito dalle linee guida della community.')));

    var uploadPromise = avatarFile
      ? this.cloud.uploadCompressedAvatar('users/' + this.user.id, avatarFile)
      : Promise.resolve(null);

    return uploadPromise.then(function(newUrl) {
      var patch = { display_name: cleanName, updated_at: new Date().toISOString() };
      if (newUrl) patch.avatar_url = newUrl;
      return self.sb
        .from('profiles')
        .update(patch)
        .eq('id', self.user.id)
        .select('id, display_name, avatar_url')
        .single();
    }).then(function(res) {
      if (res.error) throw res.error;
      self.profile = res.data;
      return self.loadTeamsAndInvites().then(function() {
        self.app.render();
        return self.profile;
      });
    });
  };

  // ===== TEAMS & INVITES =====
  CloudSync.prototype.loadTeamsAndInvites = function() {
    var self = this;
    if (!this.sb || !this.user) return Promise.resolve();
    var uid = this.user.id;

    var membershipsReq = this.sb
      .from('team_members')
      .select('team_id, role, joined_at')
      .eq('user_id', uid);

    var invitesReq = this.sb
      .from('team_invites')
      .select('id, team_id, invited_by, created_at, teams(id, name, avatar_url, default_sport), inviter:profiles!team_invites_invited_by_fkey(display_name, avatar_url)')
      .eq('invited_user_id', uid)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    return Promise.all([membershipsReq, invitesReq]).then(function(results) {
      var memRows = (results[0] && results[0].data) ? results[0].data : [];
      var invRows = (results[1] && results[1].data) ? results[1].data : [];

      self.pendingInvites = invRows
        .filter(function(r) { return !r.invited_by || !self.isUserBlocked(r.invited_by); })
        .map(function(r) {
          return {
            id: r.id,
            team_id: r.team_id,
            team_name: r.teams ? r.teams.name : 'TEAM',
            team_avatar: r.teams ? r.teams.avatar_url : null,
            team_sport: r.teams ? r.teams.default_sport : null,
            inviter_id: r.invited_by || null,
            inviter_name: r.inviter ? r.inviter.display_name : 'Un amico',
            created_at: r.created_at
          };
        });

      var teamIds = memRows.map(function(m) { return m.team_id; });
      if (teamIds.length === 0) {
        self.teams = [];
        return;
      }

      var roleByTeam = {};
      memRows.forEach(function(m) { roleByTeam[m.team_id] = m.role; });

      return Promise.all([
        self.sb.from('teams').select('id, name, description, avatar_url, default_sport, invite_code, created_by, created_at, updated_at').in('id', teamIds).order('created_at', { ascending: true }),
        self.sb.from('team_members').select('team_id, user_id, role, joined_at, profiles(id, display_name, avatar_url)').in('team_id', teamIds),
        self.sb.from('team_live_state').select('team_id, state_json, version, updated_at').in('team_id', teamIds)
      ]).then(function(r2) {
        var teamsData = (r2[0] && r2[0].data) ? r2[0].data : [];
        var allMembers = (r2[1] && r2[1].data) ? r2[1].data : [];
        var liveStates = (r2[2] && r2[2].data) ? r2[2].data : [];

        var membersByTeam = {};
        allMembers.forEach(function(m) {
          if (!membersByTeam[m.team_id]) membersByTeam[m.team_id] = [];
          membersByTeam[m.team_id].push({
            user_id: m.user_id,
            role: m.role,
            joined_at: m.joined_at,
            display_name: m.profiles ? m.profiles.display_name : 'Giocatore',
            avatar_url: m.profiles ? m.profiles.avatar_url : null
          });
        });

        var liveByTeam = {};
        liveStates.forEach(function(ls) { liveByTeam[ls.team_id] = ls; });

        self.teams = teamsData.map(function(t) {
          var ls = liveByTeam[t.id];
          var sj = (ls && ls.state_json && typeof ls.state_json === 'object') ? ls.state_json : {};
          var mems = (membersByTeam[t.id] || []).sort(function(a, b) {
            if (a.role !== b.role) return a.role === 'admin' ? -1 : 1;
            return a.display_name.localeCompare(b.display_name);
          });
          return Object.assign({}, t, {
            role: roleByTeam[t.id] || 'member',
            members: mems,
            liveActive: !!sj.isTournamentActive,
            liveSport: sj.sport || t.default_sport || null,
            liveTournamentName: sj.tournamentName || '',
            liveVersion: ls ? ls.version : 1
          });
        });
      });
    });
  };

  CloudSync.prototype.createTeam = function(name, description, defaultSport, avatarFile) {
    var self = this;
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    var cleanName = String(name || '').trim();
    var cleanDesc = String(description || '').trim();
    if (!checkCleanText(cleanName) || !checkCleanText(cleanDesc)) {
      return Promise.reject(new Error(tMsg('profanity_blocked', 'Testo non consentito dalle linee guida della community.')));
    }
    return this.sb.rpc('create_team', {
      p_name: cleanName,
      p_description: cleanDesc,
      p_default_sport: defaultSport || null
    }).then(function(res) {
      if (res.error) throw res.error;
      var created = res.data;
      if (avatarFile && created && created.id) {
        return self.cloud.uploadCompressedAvatar('teams/' + created.id, avatarFile).then(function(url) {
          return self.sb.from('teams').update({ avatar_url: url, updated_at: new Date().toISOString() }).eq('id', created.id);
        }).then(function() { return created; });
      }
      return created;
    }).then(function(created) {
      return self.loadTeamsAndInvites().then(function() {
        return self.selectWorkspace(created.id).then(function() { return created; });
      });
    });
  };

  CloudSync.prototype.updateTeam = function(teamId, name, description, defaultSport, avatarFile) {
    var self = this;
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    var cleanName = String(name || '').trim();
    var cleanDesc = String(description || '').trim();
    if (cleanName.length < 2) return Promise.reject(new Error('Il nome TEAM deve avere almeno 2 caratteri.'));
    if (!checkCleanText(cleanName) || !checkCleanText(cleanDesc)) {
      return Promise.reject(new Error(tMsg('profanity_blocked', 'Testo non consentito dalle linee guida della community.')));
    }
    var uploadPromise = avatarFile
      ? this.cloud.uploadCompressedAvatar('teams/' + teamId, avatarFile)
      : Promise.resolve(null);

    return uploadPromise.then(function(url) {
      var patch = {
        name: cleanName.slice(0, 40),
        description: String(description || '').trim().slice(0, 160),
        default_sport: defaultSport || null,
        updated_at: new Date().toISOString()
      };
      if (url) patch.avatar_url = url;
      return self.sb.from('teams').update(patch).eq('id', teamId);
    }).then(function(res) {
      if (res.error) throw res.error;
      return self.loadTeamsAndInvites().then(function() {
        self.app.render();
      });
    });
  };

  CloudSync.prototype.joinTeamByCode = function(code) {
    var self = this;
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    return this.sb.rpc('join_team_by_code', { p_code: String(code || '').trim() }).then(function(res) {
      if (res.error) throw res.error;
      var joined = res.data;
      return self.loadTeamsAndInvites().then(function() {
        return self.selectWorkspace(joined.id).then(function() { return joined; });
      });
    });
  };

  CloudSync.prototype.regenerateTeamCode = function(teamId) {
    var self = this;
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    return this.sb.rpc('regenerate_team_code', { p_team_id: teamId }).then(function(res) {
      if (res.error) throw res.error;
      return self.loadTeamsAndInvites().then(function() {
        self.app.render();
        return res.data;
      });
    });
  };

  CloudSync.prototype.inviteUserToTeam = function(teamId, identifier) {
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    return this.sb.rpc('invite_user_to_team', {
      p_team_id: teamId,
      p_identifier: String(identifier || '').trim()
    }).then(function(res) {
      if (res.error) throw res.error;
      return res.data;
    });
  };

  CloudSync.prototype.respondInvite = function(inviteId, accept) {
    var self = this;
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    return this.sb.rpc('respond_team_invite', {
      p_invite_id: inviteId,
      p_accept: !!accept
    }).then(function(res) {
      if (res.error) throw res.error;
      var data = res.data || {};
      return self.loadTeamsAndInvites().then(function() {
        if (accept && data.team_id) {
          return self.selectWorkspace(data.team_id).then(function() { return data; });
        }
        self.app.render();
        return data;
      });
    });
  };

  CloudSync.prototype.setMemberRole = function(teamId, userId, role) {
    var self = this;
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    return this.sb
      .from('team_members')
      .update({ role: role })
      .eq('team_id', teamId)
      .eq('user_id', userId)
      .then(function(res) {
        if (res.error) throw res.error;
        return self.loadTeamsAndInvites().then(function() { self.app.render(); });
      });
  };

  CloudSync.prototype.removeMember = function(teamId, userId) {
    var self = this;
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    return this.sb
      .from('team_members')
      .delete()
      .eq('team_id', teamId)
      .eq('user_id', userId)
      .then(function(res) {
        if (res.error) throw res.error;
        return self.loadTeamsAndInvites().then(function() { self.app.render(); });
      });
  };

  CloudSync.prototype.leaveTeam = function(teamId) {
    var self = this;
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    return this.sb.rpc('leave_team', { p_team_id: teamId }).then(function(res) {
      if (res.error) throw res.error;
      var data = res.data || {};
      if (!data.ok) throw new Error(data.error || 'Impossibile uscire dal TEAM');
      return self.loadTeamsAndInvites().then(function() {
        var nextWs = self.teams.length > 0 ? self.teams[0].id : 'personal';
        return self.selectWorkspace(nextWs).then(function() { return data; });
      });
    });
  };

  CloudSync.prototype.deleteTeam = function(teamId) {
    var self = this;
    if (!this.sb) return Promise.reject(new Error('Supabase non disponibile'));
    return this.sb.from('teams').delete().eq('id', teamId).then(function(res) {
      if (res.error) throw res.error;
      return self.loadTeamsAndInvites().then(function() {
        var nextWs = self.teams.length > 0 ? self.teams[0].id : 'personal';
        return self.selectWorkspace(nextWs);
      });
    });
  };

  // ===== WORKSPACE SWITCHING & DATA HYDRATION =====
  CloudSync.prototype.selectWorkspace = function(wsId) {
    var self = this;
    this.flushSync(true);
    this.activeWorkspace = wsId || 'personal';
    safeSet(ACTIVE_WS_KEY, this.activeWorkspace);
    return this.loadWorkspaceData(this.activeWorkspace);
  };

  CloudSync.prototype.refreshActiveWorkspace = function() {
    var self = this;
    if (!this.isAuthenticated()) return Promise.resolve();
    return this.loadTeamsAndInvites().then(function() {
      return self.loadWorkspaceData(self.activeWorkspace);
    });
  };

  CloudSync.prototype._mapTournamentRowToHistory = function(row) {
    return {
      id: row.client_id || new Date(row.created_at).getTime(),
      cloudId: row.id,
      name: row.name || '',
      date: row.played_date || new Date(row.created_at).toLocaleDateString('it-IT'),
      sport: row.sport || 'mini_tennis',
      sportConfig: row.sport_config || null,
      playMode: row.play_mode || 'singles',
      tournamentFormat: row.tournament_format || 'round_robin',
      standings: Array.isArray(row.standings) ? row.standings : [],
      matchesCount: row.matches_count || (Array.isArray(row.matches) ? row.matches.length : 0),
      matches: Array.isArray(row.matches) ? row.matches : []
    };
  };

  CloudSync.prototype._applyStateToApp = function(stateObj, historyArr) {
    this._applyingRemote = true;
    try {
      var base = this.app.defaultState();
      var merged = Object.assign(base, stateObj || {});
      merged.schemaVersion = 4;
      merged.history = Array.isArray(historyArr) ? historyArr : (Array.isArray(merged.history) ? merged.history : []);
      var norm = this.app.normalizeState(merged) || this.app.defaultState();
      // Merge TEAM member names into knownPlayers for 1-tap Setup convenience
      var team = this.getActiveTeam();
      if (team && Array.isArray(team.members)) {
        team.members.forEach(function(m) {
          if (m.display_name && !norm.knownPlayers.includes(m.display_name)) {
            norm.knownPlayers.push(m.display_name);
          }
        });
      }
      this.app.state = norm;
      if (this._analyticsCache) delete this._analyticsCache[this.activeWorkspace || 'personal'];
      safeSet(this.getCacheKey(), JSON.stringify(norm));
      this.app.render();
      if (this.app.fullscreenMatchId != null) this.app.renderFullscreen();
    } finally {
      this._applyingRemote = false;
    }
  };

  CloudSync.prototype.loadWorkspaceData = function(wsId) {
    var self = this;
    this._teardownTeamChannel();

    // 1. Instant local cache hydration
    var cachedRaw = safeGet(this.getCacheKey(wsId));
    if (cachedRaw) {
      try {
        var cachedParsed = JSON.parse(cachedRaw);
        this._applyStateToApp(cachedParsed, cachedParsed.history);
      } catch(e) {}
    } else {
      this._applyStateToApp(this.app.defaultState(), []);
    }

    if (!this.sb || !this.user) {
      this._setRealtimeStatus('offline');
      return Promise.resolve();
    }

    // 2. Personal workspace cloud sync
    if (!wsId || wsId === 'personal') {
      this._setRealtimeStatus('live');
      return this.sb
        .from('personal_state')
        .select('state_json, history_json')
        .eq('user_id', this.user.id)
        .maybeSingle()
        .then(function(res) {
          if (res.data) {
            var sj = (res.data.state_json && Object.keys(res.data.state_json).length > 0) ? res.data.state_json : self.app.defaultState();
            var hj = Array.isArray(res.data.history_json) ? res.data.history_json : [];
            self._applyStateToApp(sj, hj);
          }
        })
        .catch(function(err) { console.warn('Personal sync load fail', err); });
    }

    // 3. TEAM workspace live state + tournament history + Realtime channel
    this._setRealtimeStatus('connecting');
    return Promise.all([
      this.sb.from('team_live_state').select('state_json, version, updated_by, updated_at').eq('team_id', wsId).maybeSingle(),
      this.sb.from('team_tournaments').select('*').eq('team_id', wsId).order('created_at', { ascending: false })
    ]).then(function(results) {
      var liveRow = results[0] ? results[0].data : null;
      var tourRows = (results[1] && Array.isArray(results[1].data)) ? results[1].data : [];
      self.liveVersion = liveRow && liveRow.version ? Number(liveRow.version) : 1;

      var sj = (liveRow && liveRow.state_json && Object.keys(liveRow.state_json).length > 0)
        ? liveRow.state_json
        : self.app.defaultState();
      var history = tourRows.map(function(r) { return self._mapTournamentRowToHistory(r); });

      self._applyStateToApp(sj, history);
      self._subscribeTeamChannel(wsId);
    }).catch(function(err) {
      console.warn('TEAM load error (using cache)', err);
      self._setRealtimeStatus('offline');
    });
  };

  // ===== REALTIME SUBSCRIPTIONS =====
  CloudSync.prototype._setRealtimeStatus = function(status) {
    this.realtimeStatus = status;
    if (this.app && typeof this.app.updateSyncBadge === 'function') {
      this.app.updateSyncBadge();
    }
  };

  CloudSync.prototype._teardownTeamChannel = function() {
    if (this._teamChannel && this.sb) {
      try { this.sb.removeChannel(this._teamChannel); } catch(e) {}
      this._teamChannel = null;
    }
  };

  CloudSync.prototype._teardownChannels = function() {
    this._teardownTeamChannel();
    if (this._userChannel && this.sb) {
      try { this.sb.removeChannel(this._userChannel); } catch(e) {}
      this._userChannel = null;
    }
  };

  CloudSync.prototype._subscribeUserChannel = function() {
    var self = this;
    if (!this.sb || !this.user) return;
    if (this.session && this.session.access_token && this.sb.realtime && this.sb.realtime.setAuth) {
      this.sb.realtime.setAuth(this.session.access_token);
    }
    if (this._userChannel) {
      try { this.sb.removeChannel(this._userChannel); } catch(e) {}
    }
    var uid = this.user.id;
    this._userChannel = this.sb
      .channel('tornei-user-' + uid)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'team_invites', filter: 'invited_user_id=eq.' + uid
      }, function(payload) {
        self.loadTeamsAndInvites().then(function() {
          if (payload.eventType === 'INSERT') {
            self.app.showToast('Nuovo invito a un TEAM ricevuto!', 'success');
          }
          self.app.render();
        });
      })
      .subscribe();
  };

  CloudSync.prototype._subscribeTeamChannel = function(teamId) {
    var self = this;
    if (!this.sb || !teamId || teamId === 'personal') return;
    if (this.session && this.session.access_token && this.sb.realtime && this.sb.realtime.setAuth) {
      this.sb.realtime.setAuth(this.session.access_token);
    }
    this._teardownTeamChannel();

    this._teamChannel = this.sb
      .channel('tornei-team-' + teamId)
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'team_live_state', filter: 'team_id=eq.' + teamId
      }, function(payload) {
        var row = payload.new;
        if (!row) return;
        var remoteVer = Number(row.version || 0);
        if (remoteVer <= self.liveVersion) return;
        self.liveVersion = remoteVer;

        var wasActive = !!self.app.state.isTournamentActive;
        var nextState = (row.state_json && Object.keys(row.state_json).length > 0)
          ? row.state_json
          : self.app.defaultState();
        self._applyStateToApp(nextState, self.app.state.history);

        // Update sidebar/list live badge
        var team = self.getActiveTeam();
        if (team) {
          team.liveActive = !!self.app.state.isTournamentActive;
          team.liveSport = self.app.state.sport || team.default_sport;
          team.liveTournamentName = self.app.state.tournamentName || '';
        }

        if (!wasActive && self.app.state.isTournamentActive && row.updated_by !== (self.user && self.user.id)) {
          self.app.showToast('Nuovo torneo LIVE avviato nel TEAM!', 'success');
        }
      })
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'team_tournaments', filter: 'team_id=eq.' + teamId
      }, function() {
        self.sb.from('team_tournaments').select('*').eq('team_id', teamId).order('created_at', { ascending: false })
          .then(function(res) {
            if (res.data) {
              var history = res.data.map(function(r) { return self._mapTournamentRowToHistory(r); });
              self._applyStateToApp(self.app.state, history);
            }
          });
      })
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'team_members', filter: 'team_id=eq.' + teamId
      }, function() {
        self.loadTeamsAndInvites().then(function() {
          // If removed from active team, fall back cleanly
          if (!self.teams.some(function(t) { return t.id === teamId; })) {
            self.selectWorkspace(self.teams[0] ? self.teams[0].id : 'personal');
            self.app.showToast('Non fai più parte di quel TEAM.', 'warn');
          } else {
            self.app.render();
          }
        });
      })
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'teams', filter: 'id=eq.' + teamId
      }, function() {
        self.loadTeamsAndInvites().then(function() { self.app.render(); });
      })
      .subscribe(function(status) {
        if (status === 'SUBSCRIBED') self._setRealtimeStatus('live');
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') self._setRealtimeStatus('offline');
      });
  };

  // ===== OPTIMISTIC VERSIONED WRITE PIPELINE =====
  CloudSync.prototype._extractLivePayload = function(state) {
    return {
      schemaVersion: 4,
      tournamentName: state.tournamentName || '',
      playMode: state.playMode || 'singles',
      tournamentFormat: state.tournamentFormat || 'round_robin',
      thirdPlaceMatch: !!state.thirdPlaceMatch,
      playoffsGenerated: !!state.playoffsGenerated,
      roundByes: state.roundByes || {},
      players: state.players || [],
      knownPlayers: state.knownPlayers || [],
      matches: state.matches || [],
      isTournamentActive: !!state.isTournamentActive,
      sport: state.sport || null,
      sportConfig: state.sportConfig || null
    };
  };

  CloudSync.prototype.scheduleStateSync = function() {
    if (this._applyingRemote) return;
    // Always update instant local workspace cache
    safeSet(this.getCacheKey(), JSON.stringify(this.app.state));
    if (!this.sb || !this.isAuthenticated()) return;

    var self = this;
    if (this._saveTimer) clearTimeout(this._saveTimer);
    var delay = this.activeWorkspace === 'personal' ? 450 : 220;
    this._saveTimer = setTimeout(function() {
      self._saveTimer = null;
      self.flushSync(false);
    }, delay);
  };

  CloudSync.prototype.flushSync = function(immediate) {
    if (this._saveTimer) {
      clearTimeout(this._saveTimer);
      this._saveTimer = null;
    }
    if (!this.sb || !this.isAuthenticated() || this._applyingRemote) return Promise.resolve();

    var self = this;
    var wsId = this.activeWorkspace;
    var livePayload = this._extractLivePayload(this.app.state);

    if (!wsId || wsId === 'personal') {
      return this.sb.from('personal_state').upsert({
        user_id: this.user.id,
        state_json: livePayload,
        history_json: this.app.state.history || [],
        updated_at: new Date().toISOString()
      }).then(function(res) {
        if (res.error) throw res.error;
        self.pendingSync = false;
      }).catch(function(err) {
        self.pendingSync = true;
        console.warn('Personal sync deferred (offline?)', err);
      });
    }

    this._setRealtimeStatus('syncing');
    return this.sb.rpc('save_team_live_state', {
      p_team_id: wsId,
      p_state_json: livePayload,
      p_expected_version: immediate ? null : this.liveVersion
    }).then(function(res) {
      if (res.error) throw res.error;
      var data = res.data || {};
      if (data.conflict) {
        // Another teammate scored concurrently — adopt server truth cleanly!
        self.liveVersion = Number(data.version || self.liveVersion);
        if (data.state_json && Object.keys(data.state_json).length > 0) {
          self._applyStateToApp(data.state_json, self.app.state.history);
          self.app.showToast('Sincronizzato aggiornamento live dal TEAM', 'info');
        }
      } else if (data.ok) {
        self.liveVersion = Number(data.version || (self.liveVersion + 1));
      }
      if (self._analyticsCache) delete self._analyticsCache[wsId];
      self.pendingSync = false;
      self._setRealtimeStatus('live');
    }).catch(function(err) {
      self.pendingSync = true;
      self._setRealtimeStatus('offline');
      console.warn('TEAM live sync deferred', err);
    });
  };

  CloudSync.prototype.archiveTournament = function(entry) {
    var self = this;
    if (!this.sb || !this.isAuthenticated()) return Promise.resolve();
    var wsId = this.activeWorkspace;
    if (!wsId || wsId === 'personal') {
      return this.flushSync(true);
    }

    return this.sb.from('team_tournaments').insert({
      team_id: wsId,
      client_id: entry.id,
      name: entry.name || '',
      sport: entry.sport || 'mini_tennis',
      sport_config: entry.sportConfig || null,
      play_mode: entry.playMode || 'singles',
      tournament_format: entry.tournamentFormat || 'round_robin',
      played_date: entry.date || new Date().toLocaleDateString('it-IT'),
      standings: entry.standings || [],
      matches: entry.matches || [],
      matches_count: entry.matchesCount || 0,
      created_by: this.user.id
    }).select('id').single().then(function(res) {
      if (res.error) throw res.error;
      if (res.data && res.data.id) entry.cloudId = res.data.id;
      if (self._analyticsCache) delete self._analyticsCache[wsId];
      return self.flushSync(true);
    }).catch(function(err) {
      console.error('Archive team tournament error', err);
      self.app.showToast('Errore salvataggio archivio cloud: ' + (err.message || ''), 'error');
    });
  };

  CloudSync.prototype.deleteArchivedTournament = function(entry) {
    var self = this;
    if (!this.sb || !this.isAuthenticated()) return Promise.resolve(true);
    var wsId = this.activeWorkspace;
    if (!wsId || wsId === 'personal') {
      return this.flushSync(true).then(function() { return true; });
    }
    var q = this.sb.from('team_tournaments').delete().eq('team_id', wsId);
    if (entry.cloudId) q = q.eq('id', entry.cloudId);
    else q = q.eq('client_id', entry.id);

    return q.select('id').then(function(res) {
      if (res.error) throw res.error;
      if (!res.data || res.data.length === 0) {
        self.app.showToast('Solo l\'Admin o chi ha archiviato il torneo può eliminarlo.', 'warn');
        return false;
      }
      return true;
    }).catch(function(err) {
      self.app.showToast('Errore eliminazione torneo: ' + (err.message || ''), 'error');
      return false;
    });
  };

  CloudSync.prototype.clearWorkspaceMemory = function(clearKnown) {
    var self = this;
    if (this._saveTimer) {
      clearTimeout(this._saveTimer);
      this._saveTimer = null;
    }

    var wsId = this.activeWorkspace || 'personal';
    var preservedKnown = clearKnown ? [] : (Array.isArray(this.app.state && this.app.state.knownPlayers) ? this.app.state.knownPlayers.slice() : []);
    var cleanState = this.app.defaultState();
    cleanState.knownPlayers = preservedKnown;
    var emptyPayload = this._extractLivePayload(cleanState);

    if (!this.sb || !this.isAuthenticated()) {
      safeSet(this.getCacheKey(wsId), JSON.stringify(cleanState));
      safeRemove(LEGACY_KEY);
      return Promise.resolve({ ok: true, localOnly: true, cleanState: cleanState });
    }

    if (!wsId || wsId === 'personal') {
      return this.sb.from('personal_state').upsert({
        user_id: this.user.id,
        state_json: emptyPayload,
        history_json: [],
        updated_at: new Date().toISOString()
      }).then(function(res) {
        if (res && res.error) throw res.error;
        self.pendingSync = false;
        safeSet(self.getCacheKey('personal'), JSON.stringify(cleanState));
        safeRemove(LEGACY_KEY);
        return { ok: true, workspace: 'personal', cleanState: cleanState };
      });
    }

    // TEAM workspace: only Admins can permanently wipe shared TEAM archive + live state
    if (!this.isWorkspaceAdmin()) {
      return Promise.reject(new Error(tMsg('memory_clear_admin_only_msg', 'Solo un Admin del TEAM può azzerare la memoria condivisa del TEAM.')));
    }

    this._setRealtimeStatus('syncing');
    return this.sb
      .from('team_tournaments')
      .delete()
      .eq('team_id', wsId)
      .then(function(delRes) {
        if (delRes && delRes.error) throw delRes.error;
        return self.sb.rpc('save_team_live_state', {
          p_team_id: wsId,
          p_state_json: emptyPayload,
          p_expected_version: null
        });
      })
      .then(function(liveRes) {
        if (liveRes && liveRes.error) throw liveRes.error;
        var data = (liveRes && liveRes.data) || {};
        if (data.version) self.liveVersion = Number(data.version);
        var team = self.getActiveTeam();
        if (team) {
          team.liveActive = false;
          team.liveTournamentName = '';
          if (Array.isArray(team.members) && !clearKnown) {
            team.members.forEach(function(m) {
              if (m.display_name && cleanState.knownPlayers.indexOf(m.display_name) === -1) {
                cleanState.knownPlayers.push(m.display_name);
              }
            });
          }
        }
        self.pendingSync = false;
        self._setRealtimeStatus('live');
        safeSet(self.getCacheKey(wsId), JSON.stringify(cleanState));
        if (self._analyticsCache) delete self._analyticsCache[wsId];
        return { ok: true, workspace: wsId, cleanState: cleanState };
      })
      .catch(function(err) {
        self._setRealtimeStatus('offline');
        throw err;
      });
  };

  // ===== 1-TAP LEGACY LOCAL DATA IMPORT =====
  CloudSync.prototype.getLegacyLocalHistoryCount = function() {
    var raw = safeGet(LEGACY_KEY);
    if (!raw) return 0;
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed.history) ? parsed.history.length : 0;
    } catch(e) { return 0; }
  };

  CloudSync.prototype.importLegacyLocalToActiveWorkspace = function() {
    var self = this;
    var raw = safeGet(LEGACY_KEY);
    if (!raw) return Promise.resolve(0);
    var parsed;
    try { parsed = JSON.parse(raw); } catch(e) { return Promise.resolve(0); }
    var norm = this.app.normalizeState(parsed);
    if (!norm || !norm.history.length) return Promise.resolve(0);

    var wsId = this.activeWorkspace;
    if (!wsId || wsId === 'personal' || !this.sb) {
      var existing = {};
      (this.app.state.history || []).forEach(function(h) { existing[h.id] = true; });
      var addedLocal = 0;
      norm.history.forEach(function(h) {
        if (!existing[h.id]) {
          self.app.state.history.push(h);
          addedLocal++;
        }
      });
      this.app.saveState();
      this.app.render();
      return Promise.resolve(addedLocal);
    }

    var rows = norm.history.map(function(h) {
      return {
        team_id: wsId,
        client_id: h.id,
        name: h.name || '',
        sport: h.sport || 'mini_tennis',
        sport_config: h.sportConfig || null,
        play_mode: h.playMode || 'singles',
        tournament_format: h.tournamentFormat || 'round_robin',
        played_date: h.date || new Date().toLocaleDateString('it-IT'),
        standings: h.standings || [],
        matches: h.matches || [],
        matches_count: h.matchesCount || (h.matches ? h.matches.length : 0),
        created_by: self.user.id
      };
    });

    return this.sb
      .from('team_tournaments')
      .upsert(rows, { onConflict: 'team_id,client_id', ignoreDuplicates: true })
      .then(function(res) {
        if (res.error) throw res.error;
        return self.loadWorkspaceData(wsId).then(function() { return rows.length; });
      });
  };

  // ===== STORE COMPLIANCE: UGC BLOCKING, REPORTING & SELF-SERVICE ACCOUNT DELETION =====
  CloudSync.prototype.loadBlockedUsers = function() {
    var self = this;
    if (!this.sb || !this.user) {
      this.blockedUserIds = [];
      this.blockedUsers = [];
      return Promise.resolve([]);
    }
    return this.sb
      .from('user_blocks')
      .select('blocked_id, reason, created_at')
      .eq('blocker_id', this.user.id)
      .order('created_at', { ascending: false })
      .then(function(res) {
        var rows = (res && Array.isArray(res.data)) ? res.data : [];
        self.blockedUsers = rows;
        self.blockedUserIds = rows.map(function(r) { return r.blocked_id; });
        return rows;
      })
      .catch(function() {
        self.blockedUsers = [];
        self.blockedUserIds = [];
        return [];
      });
  };

  CloudSync.prototype.blockUser = function(blockedUserId, reason) {
    var self = this;
    if (!this.sb || !this.user) return Promise.reject(new Error('Non autenticato'));
    if (!blockedUserId || blockedUserId === this.user.id) {
      return Promise.reject(new Error('Utente non valido.'));
    }
    return this.sb
      .from('user_blocks')
      .upsert({
        blocker_id: this.user.id,
        blocked_id: blockedUserId,
        reason: String(reason || '').slice(0, 160)
      }, { onConflict: 'blocker_id,blocked_id' })
      .then(function(res) {
        if (res && res.error) throw res.error;
        if (self.blockedUserIds.indexOf(blockedUserId) === -1) {
          self.blockedUserIds.push(blockedUserId);
        }
        return self.loadBlockedUsers().then(function() {
          return self.loadTeamsAndInvites();
        }).then(function() {
          self.app.render();
          return { ok: true };
        });
      });
  };

  CloudSync.prototype.unblockUser = function(blockedUserId) {
    var self = this;
    if (!this.sb || !this.user) return Promise.reject(new Error('Non autenticato'));
    return this.sb
      .from('user_blocks')
      .delete()
      .eq('blocker_id', this.user.id)
      .eq('blocked_id', blockedUserId)
      .then(function(res) {
        if (res && res.error) throw res.error;
        self.blockedUserIds = self.blockedUserIds.filter(function(id) { return id !== blockedUserId; });
        return self.loadBlockedUsers().then(function() {
          return self.loadTeamsAndInvites();
        }).then(function() {
          self.app.render();
          return { ok: true };
        });
      });
  };

  CloudSync.prototype.reportContent = function(teamId, targetName, reason, details, reportedUserId) {
    if (!this.sb || !this.user) return Promise.reject(new Error('Non autenticato'));
    var validReasons = ['offensive_name', 'inappropriate_avatar', 'harassment', 'spam', 'other'];
    var cleanReason = validReasons.indexOf(reason) !== -1 ? reason : 'other';
    return this.sb
      .from('content_reports')
      .insert({
        reporter_id: this.user.id,
        team_id: teamId || null,
        reported_user_id: reportedUserId || null,
        target_name: String(targetName || '').slice(0, 80),
        reason: cleanReason,
        details: String(details || '').slice(0, 500)
      })
      .then(function(res) {
        if (res.error) throw res.error;
        return { ok: true };
      });
  };

  CloudSync.prototype.deleteAccount = function() {
    var self = this;
    if (!this.sb || !this.user) return Promise.reject(new Error('Non autenticato'));
    var uid = this.user.id;

    // 1. Best-effort removal of user avatar AND solo TEAM avatars from Storage before deleting DB records
    var removeFolder = function(folderPath) {
      if (!self.sb.storage || !self.sb.storage.from) return Promise.resolve();
      return self.sb.storage.from('avatars').list(folderPath).then(function(res) {
        var files = (res && Array.isArray(res.data)) ? res.data : [];
        if (!files.length) return;
        var paths = files.map(function(f) { return folderPath + '/' + f.name; });
        return self.sb.storage.from('avatars').remove(paths);
      }).catch(function() {});
    };

    var soloTeamsReq = (this.sb.rpc)
      ? this.sb.rpc('get_my_solo_team_ids').then(function(r) {
          return (r && Array.isArray(r.data)) ? r.data : [];
        }).catch(function() { return []; })
      : Promise.resolve([]);

    var removeAvatars = soloTeamsReq.then(function(soloTeamIds) {
      var tasks = [removeFolder('users/' + uid)];
      soloTeamIds.forEach(function(tid) {
        tasks.push(removeFolder('teams/' + tid));
      });
      return Promise.all(tasks);
    });

    // 2. Permanently erase user & owned personal/solo data via SECURITY DEFINER RPC
    return removeAvatars.then(function() {
      return self.sb.rpc('delete_my_account');
    }).then(function(res) {
      if (res && res.error) throw res.error;
      // 3. Clear local state, realtime channels, timers, and all auth/workspace localStorage keys
      if (typeof self._teardownChannels === 'function') self._teardownChannels();
      if (self._saveTimer) { clearTimeout(self._saveTimer); self._saveTimer = null; }
      try {
        if (typeof localStorage !== 'undefined') {
          var toRemove = [];
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k && (
              k.indexOf(CACHE_PREFIX) === 0
              || k === ACTIVE_WS_KEY
              || k === GUEST_MODE_KEY
              || k === LEGACY_KEY
              || k === 'tornei_supabase_auth'
              || k === 'tornei_recent_sports'
            )) {
              toRemove.push(k);
            }
          }
          toRemove.forEach(function(k) { localStorage.removeItem(k); });
        }
      } catch(e) {}
      self.session = null;
      self.user = null;
      self.profile = null;
      self.guestMode = false;
      self.teams = [];
      self.pendingInvites = [];
      self.blockedUserIds = [];
      self.blockedUsers = [];
      self.activeWorkspace = 'personal';
      self.pendingSync = false;
      self._initialized = false;
      var signOutReq = (self.sb.auth && self.sb.auth.signOut)
        ? self.sb.auth.signOut({ scope: 'local' }).catch(function() {})
        : Promise.resolve();
      return signOutReq.then(function() {
        self.app.onAuthChanged(false);
        return { ok: true };
      });
    });
  };

  // ===== READ-ONLY MULTI-TEAM ANALYTICS LOADER (FOR GRAFICI TAB) =====
  CloudSync.prototype._summarizeAnalyticsData = function(wsId, name, avatarUrl, isPersonal, stateObj, historyArr) {
    var hist = Array.isArray(historyArr) ? historyArr : [];
    var activeMatches = (stateObj && Array.isArray(stateObj.matches)) ? stateObj.matches : [];
    var playedActive = activeMatches.filter(function(m) { return m && m.played && !m.isByeAuto; });
    var activeSport = (stateObj && stateObj.isTournamentActive && stateObj.sport) ? stateObj.sport : null;
    var sportsMap = {};
    var totalMatches = 0;

    hist.forEach(function(t) {
      var sp = t.sport || 'mini_tennis';
      sportsMap[sp] = true;
      var cnt = Array.isArray(t.matches) ? t.matches.filter(function(m) { return m && !m.isByeAuto; }).length : (t.matchesCount || 0);
      totalMatches += cnt;
    });
    if (playedActive.length > 0) {
      var spAct = activeSport || playedActive[0].sport || 'mini_tennis';
      sportsMap[spAct] = true;
      totalMatches += playedActive.length;
    }

    return {
      wsId: wsId,
      name: name,
      avatarUrl: avatarUrl || null,
      isPersonal: !!isPersonal,
      history: hist,
      activeMatches: activeMatches,
      activeSport: activeSport,
      activeTournamentName: (stateObj && stateObj.tournamentName) ? stateObj.tournamentName : '',
      activeSportConfig: (stateObj && stateObj.sportConfig) ? stateObj.sportConfig : null,
      activePlayers: (stateObj && Array.isArray(stateObj.players)) ? stateObj.players : [],
      isTournamentActive: !!(stateObj && stateObj.isTournamentActive),
      sportsCount: Object.keys(sportsMap).length,
      tournamentsCount: hist.length + (playedActive.length > 0 ? 1 : 0),
      matchesCount: totalMatches,
      hasData: hist.length > 0 || playedActive.length > 0
    };
  };

  CloudSync.prototype.loadWorkspaceAnalyticsData = function(wsId, forceRefresh) {
    var self = this;
    wsId = wsId || 'personal';
    var isPers = wsId === 'personal';
    var team = !isPers ? this.teams.find(function(t) { return t.id === wsId; }) : null;
    var wsName = isPers ? tMsg('ws_personal', 'Spazio Personale') : (team ? team.name : 'TEAM');
    var wsAvatar = isPers ? (this.profile && this.profile.avatar_url) : (team && team.avatar_url);

    // Active workspace or offline/guest uses live app state directly
    if (!this.sb || !this.isAuthenticated() || wsId === this.activeWorkspace) {
      var liveSnap = this._summarizeAnalyticsData(wsId, wsName, wsAvatar, isPers, this.app.state, this.app.state.history);
      this._analyticsCache[wsId] = liveSnap;
      return Promise.resolve(liveSnap);
    }

    if (!forceRefresh && this._analyticsCache && this._analyticsCache[wsId]) {
      return Promise.resolve(this._analyticsCache[wsId]);
    }

    if (isPers) {
      return this.sb
        .from('personal_state')
        .select('state_json, history_json')
        .eq('user_id', this.user.id)
        .maybeSingle()
        .then(function(res) {
          var sj = (res && res.data && res.data.state_json) ? res.data.state_json : {};
          var hj = (res && res.data && Array.isArray(res.data.history_json)) ? res.data.history_json : [];
          var out = self._summarizeAnalyticsData('personal', wsName, wsAvatar, true, sj, hj);
          self._analyticsCache['personal'] = out;
          return out;
        })
        .catch(function() {
          var cachedRaw = safeGet(self.getCacheKey('personal'));
          var parsed = {};
          try { if (cachedRaw) parsed = JSON.parse(cachedRaw); } catch(e) {}
          return self._summarizeAnalyticsData('personal', wsName, wsAvatar, true, parsed, parsed.history || []);
        });
    }

    return Promise.all([
      this.sb.from('team_live_state').select('state_json').eq('team_id', wsId).maybeSingle(),
      this.sb.from('team_tournaments').select('*').eq('team_id', wsId).order('created_at', { ascending: false })
    ]).then(function(results) {
      var sj = (results[0] && results[0].data && results[0].data.state_json) ? results[0].data.state_json : {};
      var rows = (results[1] && Array.isArray(results[1].data)) ? results[1].data : [];
      var hist = rows.map(function(r) { return self._mapTournamentRowToHistory(r); });
      var out = self._summarizeAnalyticsData(wsId, wsName, wsAvatar, false, sj, hist);
      self._analyticsCache[wsId] = out;
      return out;
    }).catch(function() {
      var cachedRaw = safeGet(self.getCacheKey(wsId));
      var parsed = {};
      try { if (cachedRaw) parsed = JSON.parse(cachedRaw); } catch(e) {}
      return self._summarizeAnalyticsData(wsId, wsName, wsAvatar, false, parsed, parsed.history || []);
    });
  };

  CloudSync.prototype.loadAllWorkspacesAnalyticsSummary = function(forceRefresh) {
    var self = this;
    if (!this.isAuthenticated()) {
      return this.loadWorkspaceAnalyticsData('personal', forceRefresh).then(function(pers) {
        return [pers];
      });
    }
    var reqs = (this.teams || []).map(function(t) {
      return self.loadWorkspaceAnalyticsData(t.id, forceRefresh);
    });
    reqs.push(this.loadWorkspaceAnalyticsData('personal', forceRefresh));
    return Promise.all(reqs);
  };

  global.CloudSync = CloudSync;
})(typeof window !== 'undefined' ? window : globalThis);

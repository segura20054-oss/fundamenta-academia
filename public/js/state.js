/* ==========================================================================
   FUNDAMENTA · Estado, Progreso, Desbloqueo y Repetición Espaciada
   Funciona 100% en file:// con try/catch en localStorage y respaldo en memoria.
   ========================================================================== */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'fundamenta_state_v1';
  var PROF_SESSION_KEY = 'fundamenta_prof_session_v1';
  var PROF_SIG = '25.59.38.47.44.58.38.59.121.124';

  function verifyProfessorPassword(input) {
    if (typeof input !== 'string') return false;
    var encoded = Array.prototype.map.call(input, function (c) {
      return c.charCodeAt(0) ^ 73;
    }).join('.');
    return encoded === PROF_SIG;
  }

  function hasProfSession() {
    try {
      return global.sessionStorage.getItem(PROF_SESSION_KEY) === '1';
    } catch (e) {
      return Boolean(memoryFallback && memoryFallback.freeExploreMode);
    }
  }

  function setProfSession(active) {
    try {
      if (active) global.sessionStorage.setItem(PROF_SESSION_KEY, '1');
      else global.sessionStorage.removeItem(PROF_SESSION_KEY);
    } catch (e) { /* respaldo en memoria */ }
  }

  var DEFAULT_STATE = {
    xp: 0,
    streakDays: 1,
    lastActiveDate: null,
    theme: 'light',
    auditorMode: false,
    freeExploreMode: false,
    unlockedLevel: 1, // 1..4 (se desbloquea aprobando el examen del nivel previo >= 75%)
    unitExams: {
      1: { passed: false, bestScore: 0, attempts: 0 },
      2: { passed: false, bestScore: 0, attempts: 0 },
      3: { passed: false, bestScore: 0, attempts: 0 },
      4: { passed: false, bestScore: 0, attempts: 0 }
    },
    completedExercises: {},
    missedQuestions: [], // [{ id, unit, prompt, misses, lastMissed }]
    finalExam: {
      attemptsUsed: 0,
      maxAttempts: 3,
      bestScore: 0,
      passed: false,
      studentName: '',
      passedDate: null
    },
    watchlist: ['AAPL', 'MU', 'GOOGL', 'WALMEX.MX', 'AMXB.MX'],
    savedValuations: []
  };

  var memoryFallback = null;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function todayISO() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function mergeDefaults(saved) {
    var base = clone(DEFAULT_STATE);
    if (!saved || typeof saved !== 'object') return base;
    Object.keys(base).forEach(function (k) {
      if (saved[k] !== undefined && saved[k] !== null) {
        if (base[k] !== null && typeof base[k] === 'object' && !Array.isArray(base[k]) && typeof saved[k] === 'object' && !Array.isArray(saved[k])) {
          base[k] = Object.assign(base[k], saved[k]);
        } else {
          base[k] = saved[k];
        }
      }
    });
    // Garantizar integridad de desbloqueo (no permitir desbloqueos incoherentes sin aprobar exámenes)
    var computedLevel = 1;
    if (base.unitExams[1] && base.unitExams[1].passed) computedLevel = 2;
    if (computedLevel >= 2 && base.unitExams[2] && base.unitExams[2].passed) computedLevel = 3;
    if (computedLevel >= 3 && base.unitExams[3] && base.unitExams[3].passed) computedLevel = 4;
    base.unlockedLevel = computedLevel;
    // Modo profesor solo activo si fue autenticado en esta sesión con la contraseña
    if (base.freeExploreMode && !hasProfSession()) {
      base.freeExploreMode = false;
    }
    return base;
  }

  function load() {
    if (memoryFallback) return clone(memoryFallback);
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      var st = mergeDefaults(parsed);
      updateStreak(st);
      memoryFallback = st;
      return clone(st);
    } catch (e) {
      memoryFallback = mergeDefaults(null);
      updateStreak(memoryFallback);
      return clone(memoryFallback);
    }
  }

  function updateStreak(st) {
    var today = todayISO();
    if (!st.lastActiveDate) {
      st.lastActiveDate = today;
      st.streakDays = 1;
      return;
    }
    if (st.lastActiveDate === today) return;
    var prev = new Date(st.lastActiveDate + 'T00:00:00');
    var curr = new Date(today + 'T00:00:00');
    var diff = Math.round((curr - prev) / 86400000);
    if (diff === 1) st.streakDays = (st.streakDays || 1) + 1;
    else if (diff > 1) st.streakDays = 1;
    st.lastActiveDate = today;
  }

  function save(st) {
    var clean = mergeDefaults(st);
    memoryFallback = clean;
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch (e) {
      // Sin localStorage disponible: mantiene estado en memoria sin errores.
    }
    global.dispatchEvent(new CustomEvent('fundamenta:statechange', { detail: clone(clean) }));
    return clone(clean);
  }

  var State = {
    get: load,

    addXP: function (amount, reasonKey) {
      var st = load();
      if (reasonKey && st.completedExercises[reasonKey]) return st;
      if (reasonKey) st.completedExercises[reasonKey] = true;
      st.xp = Math.max(0, (st.xp || 0) + Number(amount || 0));
      return save(st);
    },

    setTheme: function (theme) {
      var st = load();
      st.theme = theme === 'dark' ? 'dark' : 'light';
      return save(st);
    },

    toggleTheme: function () {
      var st = load();
      return State.setTheme(st.theme === 'dark' ? 'light' : 'dark');
    },

    toggleAuditorMode: function () {
      var st = load();
      st.auditorMode = !st.auditorMode;
      return save(st);
    },

    verifyProfessorPassword: verifyProfessorPassword,

    enableFreeExplore: function (password) {
      if (!verifyProfessorPassword(password)) return false;
      setProfSession(true);
      var st = load();
      st.freeExploreMode = true;
      save(st);
      return true;
    },

    disableFreeExplore: function () {
      setProfSession(false);
      var st = load();
      st.freeExploreMode = false;
      return save(st);
    },

    toggleFreeExplore: function () {
      var st = load();
      if (st.freeExploreMode) {
        return State.disableFreeExplore();
      }
      // Activar requiere contraseña explícita mediante enableFreeExplore(password)
      return st;
    },

    canAccessUnit: function (unitNum) {
      var n = Number(unitNum);
      if (n <= 1) return true;
      var st = load();
      if (st.freeExploreMode) return true;
      return n <= st.unlockedLevel;
    },

    recordUnitExam: function (unitNum, scorePct) {
      var st = load();
      var n = Number(unitNum);
      // Blindaje anti-bypass: no permite aprobar ni desbloquear nivel n > 1 si n - 1 no está aprobado
      if (n > 1 && !(st.unitExams[n - 1] && st.unitExams[n - 1].passed)) {
        return st;
      }
      var rec = st.unitExams[n] || { passed: false, bestScore: 0, attempts: 0 };
      rec.attempts += 1;
      if (scorePct > rec.bestScore) rec.bestScore = scorePct;
      var justPassed = !rec.passed && scorePct >= 75;
      if (scorePct >= 75) rec.passed = true;
      st.unitExams[n] = rec;
      if (justPassed) st.xp += 150;
      else if (scorePct >= 75) st.xp += 30;
      return save(st);
    },

    recordMissedQuestion: function (qObj) {
      var st = load();
      var idx = st.missedQuestions.findIndex(function (m) { return m.id === qObj.id; });
      if (idx >= 0) {
        st.missedQuestions[idx].misses += 1;
        st.missedQuestions[idx].lastMissed = todayISO();
      } else {
        st.missedQuestions.push({
          id: qObj.id,
          unit: qObj.unit || 0,
          prompt: qObj.prompt,
          misses: 1,
          lastMissed: todayISO()
        });
      }
      return save(st);
    },

    clearMissedQuestion: function (qId) {
      var st = load();
      st.missedQuestions = st.missedQuestions.filter(function (m) { return m.id !== qId; });
      return save(st);
    },

    recordFinalExam: function (scorePct, studentName) {
      var st = load();
      if (st.finalExam.attemptsUsed >= st.finalExam.maxAttempts) {
        return st;
      }
      st.finalExam.attemptsUsed += 1;
      if (scorePct > st.finalExam.bestScore) st.finalExam.bestScore = scorePct;
      if (studentName) st.finalExam.studentName = studentName.trim();
      if (scorePct >= 75) {
        st.finalExam.passed = true;
        st.finalExam.passedDate = todayISO();
        st.xp += 300;
      }
      return save(st);
    },

    setStudentName: function (name) {
      var st = load();
      st.finalExam.studentName = String(name || '').trim();
      return save(st);
    },

    toggleWatchlist: function (symbol) {
      var sym = String(symbol || '').trim().toUpperCase();
      if (!sym) return load();
      var st = load();
      var list = Array.isArray(st.watchlist) ? st.watchlist.slice() : [];
      var idx = list.indexOf(sym);
      if (idx >= 0) list.splice(idx, 1);
      else list.unshift(sym);
      st.watchlist = list.slice(0, 40);
      return save(st);
    },

    saveValuation: function (entry) {
      var st = load();
      var list = Array.isArray(st.savedValuations) ? st.savedValuations.slice() : [];
      list.unshift(entry);
      st.savedValuations = list.slice(0, 30);
      return save(st);
    },

    deleteValuation: function (id) {
      var st = load();
      st.savedValuations = (st.savedValuations || []).filter(function (v) { return v.id !== id; });
      return save(st);
    },

    resetProgress: function () {
      var st = load();
      var fresh = clone(DEFAULT_STATE);
      fresh.theme = st.theme;
      return save(fresh);
    }
  };

  global.FundamentaState = State;
})(window);

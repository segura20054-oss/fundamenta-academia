/* ==========================================================================
   FUNDAMENTA · Capa de Normalización, Caché (TTL 15 min) y Control de Concurrencia
   - Caché en memoria + sessionStorage con TTL de 15 minutos
   - Cola estricta de máximo 3 peticiones simultáneas con backoff ante HTTP 429
   - normalizeMetrics(), safeDiv(), extractRaw(), formatMetric()
   ========================================================================== */
(function (global) {
  'use strict';

  var TTL_MS = 15 * 60 * 1000; // 15 minutos
  var PREFIX = 'fund_cache_v7:';
  var memCache = new Map();

  function invalidatePrefix(subPrefix) {
    var pref = String(subPrefix || '');
    memCache.forEach(function (_v, k) {
      if (!pref || k.indexOf(pref) === 0) memCache.delete(k);
    });
    try {
      var fullPref = PREFIX + pref;
      var toDel = [];
      for (var i = 0; i < global.sessionStorage.length; i++) {
        var k = global.sessionStorage.key(i);
        if (k && k.indexOf(fullPref) === 0) toDel.push(k);
      }
      toDel.forEach(function (k) { global.sessionStorage.removeItem(k); });
    } catch (e) {}
  }

  /* ---------------- CACHÉ MEMORIA + SESSIONSTORAGE ---------------- */
  function getCached(key) {
    var now = Date.now();
    var m = memCache.get(key);
    if (m && now - m.ts < TTL_MS) return m.data;
    if (m) memCache.delete(key);
    try {
      var raw = global.sessionStorage.getItem(PREFIX + key);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && now - parsed.ts < TTL_MS) {
        memCache.set(key, parsed);
        return parsed.data;
      }
      global.sessionStorage.removeItem(PREFIX + key);
    } catch (e) { /* sessionStorage lleno o deshabilitado */ }
    return null;
  }

  function setCached(key, data) {
    var entry = { ts: Date.now(), data: data };
    memCache.set(key, entry);
    try {
      global.sessionStorage.setItem(PREFIX + key, JSON.stringify(entry));
    } catch (e) {
      // Si se llena sessionStorage, limpiar entradas viejas del prefijo
      try {
        var keys = [];
        for (var i = 0; i < global.sessionStorage.length; i++) {
          var k = global.sessionStorage.key(i);
          if (k && k.indexOf(PREFIX) === 0) keys.push(k);
        }
        keys.slice(0, Math.max(3, Math.floor(keys.length / 2))).forEach(function (k) {
          global.sessionStorage.removeItem(k);
        });
        global.sessionStorage.setItem(PREFIX + key, JSON.stringify(entry));
      } catch (e2) { /* solo memoria */ }
    }
    return data;
  }

  /* ---------------- COLA DE CONCURRENCIA (MÁX. 3) + BACKOFF 429 ---------------- */
  var MAX_CONCURRENT = 3;
  var activeCount = 0;
  var waitQueue = [];
  var inFlight = new Map();

  function pumpQueue() {
    while (activeCount < MAX_CONCURRENT && waitQueue.length > 0) {
      var job = waitQueue.shift();
      activeCount++;
      job.run();
    }
  }

  function delay(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function fetchWithBackoff(url, attempt) {
    return global.fetch(url).then(function (resp) {
      if (resp.status === 429 && attempt < 3) {
        var waitMs = 450 * Math.pow(2, attempt);
        return delay(waitMs).then(function () { return fetchWithBackoff(url, attempt + 1); });
      }
      return resp.json().then(function (body) {
        return { ok: resp.ok, status: resp.status, body: body };
      }).catch(function () {
        return { ok: false, status: resp.status, body: { error: 'Respuesta inválida del servidor.' } };
      });
    });
  }

  /**
   * Petición JSON cacheada (15m) con deduplicación en vuelo, máx 3 simultáneas y backoff 429.
   */
  function fetchQueued(url, opts) {
    var o = opts || {};
    var cacheKey = o.cacheKey || url;
    if (!o.bypassCache) {
      var hit = getCached(cacheKey);
      if (hit) return Promise.resolve({ ok: true, status: 200, body: hit, fromCache: true });
    }
    if (inFlight.has(cacheKey)) return inFlight.get(cacheKey);

    var p = new Promise(function (resolve, reject) {
      waitQueue.push({
        run: function () {
          fetchWithBackoff(url, 0).then(function (res) {
            if (res.ok && res.body && !o.noCache) setCached(cacheKey, res.body);
            resolve(res);
          }).catch(reject).finally(function () {
            activeCount = Math.max(0, activeCount - 1);
            inFlight.delete(cacheKey);
            pumpQueue();
          });
        }
      });
      pumpQueue();
    });

    inFlight.set(cacheKey, p);
    return p;
  }

  /* ---------------- HELPERS DE NORMALIZACIÓN ---------------- */
  function extractRaw(v) {
    if (v == null) return null;
    if (typeof v === 'object' && 'raw' in v) {
      var n = Number(v.raw);
      return isFinite(n) ? n : null;
    }
    var num = Number(v);
    return isFinite(num) ? num : null;
  }

  function safeDiv(a, b) {
    var na = extractRaw(a);
    var nb = extractRaw(b);
    if (na == null || nb == null || nb === 0) return null;
    var r = na / nb;
    return isFinite(r) ? r : null;
  }

  function normalizeMetrics(yahooData, finnhubMetric, financials) {
    var y = yahooData || {};
    var fm = finnhubMetric || {};
    var fin = financials || {};
    var sd = y.summaryDetail || {};
    var ks = y.defaultKeyStatistics || {};
    var fd = y.financialData || {};
    var pr = y.price || {};

    var yahooPct = function (val) {
      var n = extractRaw(val);
      return n == null ? null : n * 100;
    };
    var fhPct = function (val) {
      var n = extractRaw(val);
      return n == null ? null : n;
    };

    var mcap = extractRaw(pr.marketCap != null ? pr.marketCap : sd.marketCap);
    if (mcap == null && extractRaw(fm.marketCapitalization) != null) {
      mcap = extractRaw(fm.marketCapitalization) * 1e6;
    }
    var yDe = extractRaw(fd.debtToEquity);
    var debtToEquity = yDe != null ? yDe / 100 : safeDiv(fin.totalDebt, fin.stockholdersEquity);

    return {
      marketCap: mcap,
      enterpriseValue: extractRaw(ks.enterpriseValue),
      peTtm: extractRaw(sd.trailingPE != null ? sd.trailingPE : fm.peTTM),
      peForward: extractRaw(sd.forwardPE != null ? sd.forwardPE : ks.forwardPE),
      peg: extractRaw(ks.pegRatio != null ? ks.pegRatio : fm.pegTTM),
      priceToSales: extractRaw(sd.priceToSalesTrailing12Months != null ? sd.priceToSalesTrailing12Months : fm.psTTM),
      priceToBook: extractRaw(ks.priceToBook != null ? ks.priceToBook : fm.pbQuarterly),
      grossMargin: yahooPct(fd.grossMargins) != null ? yahooPct(fd.grossMargins) : fhPct(fm.grossMarginTTM),
      operatingMargin: yahooPct(fd.operatingMargins) != null ? yahooPct(fd.operatingMargins) : fhPct(fm.operatingMarginTTM),
      netMargin: yahooPct(fd.profitMargins) != null ? yahooPct(fd.profitMargins) : fhPct(fm.netProfitMarginTTM),
      roe: yahooPct(fd.returnOnEquity) != null ? yahooPct(fd.returnOnEquity) : fhPct(fm.roeTTM),
      roa: yahooPct(fd.returnOnAssets) != null ? yahooPct(fd.returnOnAssets) : fhPct(fm.roaTTM),
      debtToEquity: debtToEquity,
      currentRatio: extractRaw(fd.currentRatio != null ? fd.currentRatio : fm.currentRatioQuarterly),
      quickRatio: extractRaw(fd.quickRatio != null ? fd.quickRatio : fm.quickRatioQuarterly),
      dividendYield: yahooPct(sd.dividendYield) != null ? yahooPct(sd.dividendYield) : fhPct(fm.dividendYieldIndicatedAnnual),
      beta: extractRaw(sd.beta != null ? sd.beta : (ks.beta != null ? ks.beta : fm.beta))
    };
  }

  function formatMetric(val, type, currency) {
    var n = extractRaw(val);
    if (n == null) return 'N/D';
    var sym = currency === 'MXN' ? 'MX$' : '$';
    if (type === 'compact') {
      var sign = n < 0 ? '−' : '';
      var a = Math.abs(n);
      if (a >= 1e12) return sign + sym + (a / 1e12).toFixed(2) + 'T';
      if (a >= 1e9) return sign + sym + (a / 1e9).toFixed(2) + 'B';
      if (a >= 1e6) return sign + sym + (a / 1e6).toFixed(1) + 'M';
      if (a >= 1e3) return sign + sym + (a / 1e3).toFixed(1) + 'K';
      return sign + sym + a.toFixed(2);
    }
    if (type === 'currency') {
      return (n < 0 ? '−' : '') + sym + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    if (type === 'percent') return n.toFixed(2) + '%';
    if (type === 'multiple') return n.toFixed(2) + 'x';
    if (type === 'score') return n.toFixed(2);
    if (type === 'days') return n.toFixed(1) + ' días';
    return String(n);
  }

  global.FundamentaData = {
    getCached: getCached,
    setCached: setCached,
    invalidatePrefix: invalidatePrefix,
    fetchQueued: fetchQueued,
    extractRaw: extractRaw,
    safeDiv: safeDiv,
    normalizeMetrics: normalizeMetrics,
    formatMetric: formatMetric,
    getStats: function () { return { active: activeCount, queued: waitQueue.length, cached: memCache.size }; }
  };
})(window);

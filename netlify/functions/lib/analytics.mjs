/* ==========================================================================
   FUNDAMENTA 2.0 · Motor de Analítica Financiera, Semáforos y Artefactos
   Calcula indicadores técnicos (SMA50/200, RSI14), ratios, Altman Z-Score,
   3 Tablas con semáforos de consenso, Sankey y detector de artefactos (*).
   ========================================================================== */

export function isFinancialSector(sector = '', industry = '') {
  const txt = `${sector} ${industry}`.toLowerCase();
  return /(bank|financ|insur|seguro|banco|credit|broker|capital market|asset management|reit|real estate)/.test(txt);
}

export function safeDiv(a, b) {
  if (a == null || b == null || !Number.isFinite(a) || !Number.isFinite(b) || b === 0) return null;
  return a / b;
}

export function computeSMA(values, period) {
  const out = new Array(values.length).fill(null);
  let sum = 0;
  let valid = 0;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v != null && Number.isFinite(v)) { sum += v; valid++; }
    if (i >= period) {
      const old = values[i - period];
      if (old != null && Number.isFinite(old)) { sum -= old; valid--; }
    }
    if (i >= period - 1 && valid === period) {
      out[i] = Number((sum / period).toFixed(4));
    }
  }
  return out;
}

export function computeRSI(values, period = 14) {
  const out = new Array(values.length).fill(null);
  if (values.length <= period) return out;
  let gains = 0;
  let losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = (values[i] ?? values[i - 1]) - (values[i - 1] ?? values[i]);
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  let avgGain = gains / period;
  let avgLoss = losses / period;
  out[period] = avgLoss === 0 ? 100 : Number((100 - 100 / (1 + avgGain / avgLoss)).toFixed(2));
  for (let i = period + 1; i < values.length; i++) {
    const diff = (values[i] ?? values[i - 1]) - (values[i - 1] ?? values[i]);
    const g = diff > 0 ? diff : 0;
    const l = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + g) / period;
    avgLoss = (avgLoss * (period - 1) + l) / period;
    out[i] = avgLoss === 0 ? 100 : Number((100 - 100 / (1 + avgGain / avgLoss)).toFixed(2));
  }
  return out;
}

export function computeCAGR(firstVal, lastVal, years) {
  if (firstVal == null || lastVal == null || years <= 0) return null;
  if (firstVal <= 0 || lastVal <= 0) return null;
  return (Math.pow(lastVal / firstVal, 1 / years) - 1) * 100;
}

export function computeAltmanZ({
  workingCapital,
  totalAssets,
  retainedEarnings,
  ebit,
  marketCap,
  totalLiabilities,
  revenue,
  sector,
  industry
}) {
  if (isFinancialSector(sector, industry)) {
    return { value: null, status: 'na', note: 'Altman Z-Score no aplica a bancos, aseguradoras ni instituciones financieras*.' };
  }
  if (!totalAssets || totalAssets <= 0 || !totalLiabilities || totalLiabilities <= 0) {
    return { value: null, status: 'missing', note: 'Sin datos suficientes de balance para calcular Altman Z-Score.' };
  }
  const x1 = workingCapital != null ? workingCapital / totalAssets : 0;
  const x2 = retainedEarnings != null ? retainedEarnings / totalAssets : 0;
  const x3 = ebit != null ? ebit / totalAssets : 0;
  const x4 = marketCap != null ? marketCap / totalLiabilities : 0;
  const x5 = revenue != null ? revenue / totalAssets : 0;
  const z = 1.2 * x1 + 1.4 * x2 + 3.3 * x3 + 0.6 * x4 + 1.0 * x5;
  if (!Number.isFinite(z)) return { value: null, status: 'missing', note: 'No calculable con los rubros disponibles.' };
  return {
    value: Number(z.toFixed(2)),
    status: z > 20 ? 'artifact' : (z > 3 ? 'safe' : (z >= 1.8 ? 'grey' : 'distress')),
    note: z > 20
      ? 'Valor extremo (>20): artefacto de capitalización alta frente a pasivos bajos*.'
      : (z > 3 ? 'Zona saludable (>3) según modelo Altman.' : 'Zona de vigilancia (≤3): revisar deuda y liquidez.')
  };
}

export function fmtCompact(v, currency = 'USD') {
  if (v == null || !Number.isFinite(v)) return 'N/D';
  const sign = v < 0 ? '−' : '';
  const abs = Math.abs(v);
  const sym = currency === 'MXN' ? 'MX$' : '$';
  if (abs >= 1e12) return `${sign}${sym}${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}${sym}${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}${sym}${(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${sign}${sym}${(abs / 1e3).toFixed(1)}K`;
  return `${sign}${sym}${abs.toFixed(2)}`;
}

export function fmtPct(v, decimals = 1) {
  if (v == null || !Number.isFinite(v)) return 'N/D';
  return `${v.toFixed(decimals)}%`;
}

export function fmtMult(v, decimals = 1) {
  if (v == null || !Number.isFinite(v)) return 'N/D';
  return `${v.toFixed(decimals)}x`;
}

export function buildFundamentaTables({
  quote,
  profile,
  metrics,
  financials,
  currency = 'USD',
  fxToUsd = 1
}) {
  const artifacts = [];
  const price = quote?.price ?? null;
  const high52 = quote?.high52 ?? null;
  const pctFromHigh = (price != null && high52 != null && high52 > 0)
    ? ((price - high52) / high52) * 100
    : null;

  const marketCapLocal = quote?.marketCap ?? null;
  const marketCapUsd = marketCapLocal != null ? marketCapLocal * fxToUsd : null;

  const peTrailing = metrics.peTrailing ?? null;
  const peForward = metrics.peForward ?? null;
  const peg = metrics.peg ?? null;
  const beta = metrics.beta ?? null;
  const debtToCap = metrics.debtToCapital ?? null; // %
  const netCash = metrics.netCash ?? null;
  const interestCov = metrics.interestCoverage ?? null;
  const fcf = metrics.fcf ?? null;
  const pFcf = (marketCapLocal != null && fcf != null && fcf > 0) ? marketCapLocal / fcf : null;
  const grossMargin = metrics.grossMargin ?? null;
  const ebitMargin = metrics.ebitMargin ?? null;
  const roe = metrics.roe ?? null;
  const roa = metrics.roa ?? null;
  const revYoY = metrics.revYoY ?? null;
  const revCagr = metrics.revCagr ?? null;
  const revCagrYears = metrics.revCagrYears ?? 0;
  const epsYoY = metrics.epsYoY ?? null;
  const forwardEpsGrowth = metrics.forwardEpsGrowth ?? null;

  const altman = computeAltmanZ({
    workingCapital: metrics.workingCapital,
    totalAssets: metrics.totalAssets,
    retainedEarnings: metrics.retainedEarnings,
    ebit: metrics.ebit,
    marketCap: marketCapLocal,
    totalLiabilities: metrics.totalLiabilities,
    revenue: metrics.revenue,
    sector: profile?.sector,
    industry: profile?.industry
  });

  // Detector automático de artefactos y matices (*)
  if (altman.status === 'na') {
    artifacts.push({
      metric: 'Altman Z-Score',
      severity: 'neutral',
      title: 'Sector financiero/asegurador: Z-Score no aplica*',
      detail: 'El balance de bancos, aseguradoras y financieras usa depósitos y reservas técnicas; aplicar Altman Z estándar produce lecturas inválidas.'
    });
  } else if (altman.status === 'artifact') {
    artifacts.push({
      metric: 'Altman Z-Score',
      severity: 'amber',
      title: `Z-Score extremo (${altman.value}) por capitalización alta*`,
      detail: 'Por arriba de 20, el cociente Market Cap ÷ Pasivos domina la fórmula. Indica solidez, pero no significa que la acción no pueda caer en bolsa.'
    });
  }

  if (debtToCap != null && debtToCap >= 30 && netCash != null && netCash > 0) {
    artifacts.push({
      metric: 'Deuda / Capital',
      severity: 'amber',
      title: `Deuda/Capital ${debtToCap.toFixed(1)}% pero con Caja Neta positiva (${fmtCompact(netCash, currency)})*`,
      detail: 'Aunque Deuda/Capital supera 30%, la empresa mantiene más efectivo e inversiones líquidas que deuda total. Contrasta siempre contra Caja Neta.'
    });
  }

  if (roe != null && roe > 60) {
    artifacts.push({
      metric: 'ROE',
      severity: 'amber',
      title: `ROE muy elevado (${roe.toFixed(1)}%): revisar recompras o patrimonio reducido*`,
      detail: 'Un ROE superior a 60% suele estar amplificado por recompras sostenidas o alto apalancamiento. Compáralo siempre con el ROA.'
    });
  }

  if (beta != null && beta > 1.5) {
    artifacts.push({
      metric: 'Beta 5a',
      severity: 'amber',
      title: `Beta alta (${beta.toFixed(2)}): mide volatilidad, NO quiebra*`,
      detail: 'El semáforo rojo en Beta alerta sobre oscilaciones amplias de precio frente al índice, pero la salud financiera se revisa en el balance.'
    });
  }

  if (peg != null && (peg < 0 || peg > 10 || (peg > 0 && peg < 0.2))) {
    artifacts.push({
      metric: 'PEG',
      severity: 'amber',
      title: `PEG potencialmente distorsionado (${peg.toFixed(2)})*`,
      detail: 'Un PEG negativo, cercano a 0 o >10 suele ser artefacto de crecimiento negativo, base diminuta o rebote cíclico puntual.'
    });
  }

  if (fcf != null && fcf <= 0 && metrics.netIncome != null && metrics.netIncome > 0) {
    artifacts.push({
      metric: 'Flujo de Caja Libre',
      severity: 'red',
      title: 'Utilidad neta positiva pero FCF negativo*',
      detail: 'La empresa reporta ganancia contable pero consume efectivo (por fuerte CapEx o capital de trabajo). Revisa el estado de flujo de efectivo.'
    });
  }

  if (metrics.netCash != null && metrics.netCash > 0 && (interestCov == null || interestCov < 0)) {
    artifacts.push({
      metric: 'Cobertura de intereses',
      severity: 'green',
      title: 'Caja neta positiva / gasto financiero mínimo*',
      detail: 'Si un portal muestra cobertura negativa o N/D con caja neta positiva, suele ser un artefacto porque gana más intereses de los que paga.'
    });
  }

  // ---- TABLA 1: VALUACIÓN, ESCALA Y SALUD ----
  const sig52 = pctFromHigh == null
    ? { color: 'neutral', icon: '⚪', text: 'Sin dato' }
    : (pctFromHigh >= -15
      ? { color: 'green', icon: '✅', text: 'Cerca de máx.' }
      : (pctFromHigh >= -30
        ? { color: 'amber', icon: '🟡', text: 'Retroceso moderado' }
        : { color: 'red', icon: '🚩', text: 'Caída >30% (revisar)' }));

  const sigMcap = marketCapUsd == null
    ? { color: 'neutral', icon: '⚪', text: 'Sin dato' }
    : (marketCapUsd >= 200e9
      ? { color: 'blue', icon: '🔵', text: 'Mega-cap (>$200B)' }
      : (marketCapUsd >= 10e9
        ? { color: 'green', icon: '✅', text: 'Large-cap' }
        : (marketCapUsd >= 2e9
          ? { color: 'amber', icon: '🟡', text: 'Mid-cap' }
          : { color: 'red', icon: '🚩', text: 'Small-cap (<$2B)' })));

  const sigPe = (pe) => {
    if (pe == null) return { color: 'neutral', icon: '⚪', text: 'Sin dato' };
    if (pe <= 0) return { color: 'red', icon: '🚩', text: 'Pérdidas (N/A)*' };
    if (pe < 30) return { color: 'green', icon: '✅', text: '<30x' };
    if (pe <= 40) return { color: 'amber', icon: '🟡', text: '30–40x' };
    return { color: 'red', icon: '🚩', text: '>40x' };
  };

  const sigPeg = peg == null
    ? { color: 'neutral', icon: '⚪', text: 'Sin consenso' }
    : (peg <= 0 || peg > 10 || peg < 0.2
      ? { color: 'amber', icon: '🟡', text: 'Artefacto*' }
      : (peg < 1
        ? { color: 'green', icon: '✅', text: '<1.0' }
        : (peg <= 2
          ? { color: 'amber', icon: '🟡', text: '1.0–2.0' }
          : { color: 'red', icon: '🚩', text: '>2.0' })));

  const sigBeta = beta == null
    ? { color: 'neutral', icon: '⚪', text: 'Sin dato' }
    : (beta < 1.0
      ? { color: 'green', icon: '✅', text: 'Defensiva (<1.0)' }
      : (beta <= 1.5
        ? { color: 'amber', icon: '🟡', text: 'Moderada (1–1.5)' }
        : { color: 'red', icon: '🚩', text: 'Alta volatilidad*' }));

  const sigZ = altman.status === 'na'
    ? { color: 'neutral', icon: '⚪', text: 'No aplica*' }
    : (altman.value == null
      ? { color: 'neutral', icon: '⚪', text: 'Sin dato' }
      : (altman.status === 'artifact'
        ? { color: 'green', icon: '✅', text: '>3 (Artefacto*)' }
        : (altman.value > 3
          ? { color: 'green', icon: '✅', text: '>3 Sólido' }
          : { color: 'red', icon: '🚩', text: '≤3 Alerta' })));

  const sigDc = debtToCap == null
    ? { color: 'neutral', icon: '⚪', text: 'Sin dato' }
    : (debtToCap < 30
      ? { color: 'green', icon: '✅', text: '<30%' }
      : (debtToCap <= 60
        ? { color: 'amber', icon: '🟡', text: netCash > 0 ? '30–60% (Caja neta*)' : '30–60%' }
        : { color: 'red', icon: '🚩', text: netCash > 0 ? '>60% (Caja neta*)' : '>60%' }));

  const sigCov = interestCov == null
    ? (netCash != null && netCash > 0
      ? { color: 'green', icon: '✅', text: 'Caja neta*' }
      : { color: 'neutral', icon: '⚪', text: 'Sin dato' })
    : (interestCov < 0 && netCash > 0
      ? { color: 'green', icon: '✅', text: 'Artefacto caja neta*' }
      : (interestCov > 8
        ? { color: 'green', icon: '✅', text: '>8x' }
        : (interestCov >= 3
          ? { color: 'amber', icon: '🟡', text: '3–8x' }
          : { color: 'red', icon: '🚩', text: '<3x' })));

  const sigPfcf = fcf == null
    ? { color: 'neutral', icon: '⚪', text: 'Sin dato' }
    : (fcf <= 0
      ? { color: 'red', icon: '🚩', text: 'FCF ≤ 0*' }
      : (pFcf < 25
        ? { color: 'green', icon: '✅', text: '<25x' }
        : (pFcf <= 40
          ? { color: 'amber', icon: '🟡', text: '25–40x' }
          : { color: 'red', icon: '🚩', text: '>40x' })));

  const table1 = [
    { name: 'Precio vs. máx. 52s', value: pctFromHigh != null ? `${pctFromHigh.toFixed(1)}%` : 'N/D', sig: sig52, note: high52 != null ? `Máx. 52s: ${fmtCompact(high52, currency)}` : 'Contexto de rango anual' },
    { name: 'Capitalización (Market Cap)', value: fmtCompact(marketCapLocal, currency), sig: sigMcap, note: currency !== 'USD' && marketCapUsd ? `≈ ${fmtCompact(marketCapUsd, 'USD')} USD (FINRA/CFI)` : 'Escala estándar FINRA/CFI' },
    { name: 'P/E trailing (TTM)', value: fmtMult(peTrailing), sig: sigPe(peTrailing), note: 'Precio ÷ BPA 12m (<30x ✅ · 30–40x 🟡 · >40x 🚩)' },
    { name: 'P/E forward (est.)', value: fmtMult(peForward), sig: sigPe(peForward), note: 'Precio ÷ BPA consenso futuro' },
    { name: 'PEG Ratio', value: peg != null ? peg.toFixed(2) : 'N/D', sig: sigPeg, note: 'P/E ÷ crecimiento esperado (<1 ✅ · 1–2 🟡 · >2 🚩)' },
    { name: 'Beta (5 años)', value: beta != null ? beta.toFixed(2) : 'N/D', sig: sigBeta, note: 'Oscilación vs. mercado (no mide quiebra*)' },
    { name: 'Altman Z-Score†', value: altman.value != null ? String(altman.value) : 'N/A', sig: sigZ, note: altman.note },
    { name: 'Deuda / Capital total†', value: fmtPct(debtToCap), sig: sigDc, note: netCash != null ? `Caja neta: ${fmtCompact(netCash, currency)}` : 'Deuda ÷ (Deuda + Patrimonio)' },
    { name: 'Cobertura de intereses†', value: interestCov != null ? fmtMult(interestCov) : (netCash > 0 ? 'Caja neta*' : 'N/D'), sig: sigCov, note: 'EBIT ÷ Gasto por intereses (>8x ✅)' },
    { name: 'Precio / FCF†', value: pFcf != null ? fmtMult(pFcf) : (fcf != null && fcf <= 0 ? 'Negativo' : 'N/D'), sig: sigPfcf, note: fcf != null ? `FCF TTM/últ.: ${fmtCompact(fcf, currency)}` : 'Market Cap ÷ Flujo de Caja Libre' }
  ];

  // ---- TABLA 2: RENTABILIDAD ----
  const sigGross = grossMargin == null
    ? { color: 'neutral', icon: '⚪', text: 'Sin dato' }
    : (grossMargin > 50 ? { color: 'blue', icon: '🔵', text: '>50% Excelente' }
      : (grossMargin >= 30 ? { color: 'green', icon: '✅', text: '30–50% Sólido' }
        : (grossMargin >= 15 ? { color: 'amber', icon: '🟡', text: '15–30%' }
          : { color: 'red', icon: '🚩', text: '<15%' })));

  const sigEbit = ebitMargin == null
    ? { color: 'neutral', icon: '⚪', text: 'Sin dato' }
    : (ebitMargin > 20 ? { color: 'blue', icon: '🔵', text: '>20% Excelente' }
      : (ebitMargin >= 10 ? { color: 'green', icon: '✅', text: '10–20%' }
        : (ebitMargin >= 0 ? { color: 'amber', icon: '🟡', text: '0–10%' }
          : { color: 'red', icon: '🚩', text: '<0% Pérdida op.' })));

  const sigRoe = roe == null
    ? { color: 'neutral', icon: '⚪', text: 'Sin dato' }
    : (roe > 15 ? { color: 'blue', icon: '🔵', text: roe > 60 ? '>15% (Revisar*)' : '>15% Excelente' }
      : (roe >= 8 ? { color: 'green', icon: '✅', text: '8–15%' }
        : (roe >= 0 ? { color: 'amber', icon: '🟡', text: '0–8%' }
          : { color: 'red', icon: '🚩', text: '<0%' })));

  const sigRoa = roa == null
    ? { color: 'neutral', icon: '⚪', text: 'Sin dato' }
    : (roa > 8 ? { color: 'green', icon: '✅', text: '>8% Sólido' }
      : (roa >= 4 ? { color: 'amber', icon: '🟡', text: '4–8%' }
        : { color: 'red', icon: '🚩', text: '<4%' }));

  const table2 = [
    { name: 'Margen Bruto', value: fmtPct(grossMargin), sig: sigGross, note: 'Poder de fijación de precios y estructura de costos' },
    { name: 'Margen Operativo (EBIT)', value: fmtPct(ebitMargin), sig: sigEbit, note: 'Lectura limpia del negocio central (>20% 🔵)' },
    { name: 'ROE (Retorno s/ Patrimonio)', value: fmtPct(roe), sig: sigRoe, note: roe > 60 ? 'Verificar recompras o patrimonio contable reducido*' : 'Utilidad neta ÷ Patrimonio (>15% 🔵)' },
    { name: 'ROA (Retorno s/ Activos)', value: fmtPct(roa), sig: sigRoa, note: 'Contraste limpio sin distorsión de recompras (>8% ✅)' }
  ];

  // ---- TABLA 3: CRECIMIENTO Y PROYECCIONES ----
  const sigRev = (val) => {
    if (val == null) return { color: 'neutral', icon: '⚪', text: 'Sin dato' };
    if (val > 15) return { color: 'blue', icon: '🔵', text: '>15% Excelente' };
    if (val >= 10) return { color: 'green', icon: '✅', text: '10–15% Cumple' };
    if (val >= 5) return { color: 'amber', icon: '🟡', text: '5–10% Moderado' };
    return { color: 'red', icon: '🚩', text: '<5% Bajo' };
  };

  const sigEps = (val) => {
    if (val == null) return { color: 'neutral', icon: '⚪', text: 'Sin dato' };
    if (val > 20) return { color: 'green', icon: '✅', text: '>20%' };
    if (val >= 0) return { color: 'amber', icon: '🟡', text: '0–20%' };
    return { color: 'red', icon: '🚩', text: '<0% Contracción' };
  };

  const table3 = [
    { name: 'Crecimiento Ingresos YoY', value: fmtPct(revYoY), sig: sigRev(revYoY), note: 'Último periodo anual/TTM vs. año previo' },
    { name: revCagrYears >= 2 ? `Revenue CAGR histórico (${revCagrYears}a)*` : 'Revenue CAGR histórico*', value: fmtPct(revCagr), sig: sigRev(revCagr), note: revCagr != null ? 'Referencia histórica compuesta* (no consenso 5a)' : 'Sin suficientes años comparables' },
    { name: 'Crecimiento BPA YoY', value: fmtPct(epsYoY), sig: sigEps(epsYoY), note: 'Variación interanual de utilidad por acción' },
    { name: 'Crecimiento BPA estimado (consenso)', value: fmtPct(forwardEpsGrowth), sig: forwardEpsGrowth == null ? { color: 'neutral', icon: '⚪', text: 'Sin consenso' } : (forwardEpsGrowth > 10 ? { color: 'green', icon: '✅', text: '>10%' } : (forwardEpsGrowth >= 0 ? { color: 'amber', icon: '🟡', text: '0–10%' } : { color: 'red', icon: '🚩', text: '<0%' })), note: 'Consenso externo de mercado (no es proyección propia)' }
  ];

  // Resumen de semáforos
  const allRows = [...table1, ...table2, ...table3];
  const counts = { blue: 0, green: 0, amber: 0, red: 0, neutral: 0 };
  allRows.forEach((r) => { counts[r.sig.color] = (counts[r.sig.color] || 0) + 1; });

  return { table1, table2, table3, counts, artifacts, altman };
}

export function buildSankeyData(annualRows) {
  if (!annualRows || !annualRows.length) return null;
  // Tomar los últimos 4 años válidos con ingresos > 0
  const valid = annualRows.filter((r) => r.revenue != null && r.revenue > 0).slice(-5);
  if (!valid.length) return null;
  return valid.map((r) => {
    const rev = r.revenue;
    const cost = r.costOfRevenue != null ? Math.abs(r.costOfRevenue) : (r.grossProfit != null ? Math.max(0, rev - r.grossProfit) : null);
    const gross = r.grossProfit != null ? r.grossProfit : (cost != null ? rev - cost : null);
    const ebit = r.operatingIncome;
    const opex = r.operatingExpenses != null
      ? Math.abs(r.operatingExpenses)
      : (gross != null && ebit != null ? Math.max(0, gross - ebit) : null);
    const rd = r.rd != null ? Math.abs(r.rd) : null;
    const sga = r.sga != null ? Math.abs(r.sga) : null;
    const net = r.netIncome;
    const taxAndOther = (ebit != null && net != null) ? (ebit - net) : null;
    return {
      period: r.period,
      revenue: rev,
      costOfRevenue: cost,
      grossProfit: gross,
      operatingExpenses: opex,
      rd,
      sga,
      operatingIncome: ebit,
      taxAndOther,
      netIncome: net,
      grossMargin: safeDiv(gross, rev) != null ? safeDiv(gross, rev) * 100 : null,
      ebitMargin: safeDiv(ebit, rev) != null ? safeDiv(ebit, rev) * 100 : null,
      netMargin: safeDiv(net, rev) != null ? safeDiv(net, rev) * 100 : null
    };
  });
}

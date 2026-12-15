/* ==========================================================================
   FUNDAMENTA · Series Históricas Verificadas (Ajustadas por Splits · 2018–23-nov-2026)
   Fuentes: Macrotrends, Digrin, StatMuse, Investing.com, StockAnalysis y 8-K/10-K SEC.
   Uso estrictamente educativo: rendimientos pasados no garantizan resultados futuros.
   ========================================================================== */
(function (global) {
  'use strict';

  var STOCK_SERIES = {
    AAPL: {
      name: 'Apple Inc.',
      sector: 'Hardware y Servicios',
      note: 'Ajustado al split 4:1 (2020). Cierre final verificado al 23-nov-2026 ($349.83).',
      points: [
        ['2018-12-31', 39.43],
        ['2019-12-31', 73.41],
        ['2020-12-31', 132.69],
        ['2021-12-31', 177.57],
        ['2022-12-30', 129.93],
        ['2023-12-29', 192.53],
        ['2024-12-31', 250.42],
        ['2025-12-31', 271.86],
        ['2026-11-02', 338.32],
        ['2026-11-20', 342.56],
        ['2026-11-23', 349.83]
      ]
    },
    GOOG: {
      name: 'Alphabet Inc. (Clase C)',
      sector: 'Servicios de comunicación / Nube',
      note: 'Ajustado al split 20:1 (2022). Cierre final verificado al 23-nov-2026 ($279.53).',
      points: [
        ['2018-12-31', 51.14],
        ['2019-12-31', 65.33],
        ['2020-12-31', 87.84],
        ['2021-12-31', 143.49],
        ['2022-12-30', 87.90],
        ['2023-12-29', 139.61],
        ['2024-12-31', 189.33],
        ['2025-12-31', 313.19],
        ['2026-10-28', 321.89],
        ['2026-10-30', 278.22],
        ['2026-11-20', 264.00],
        ['2026-11-23', 279.53]
      ]
    },
    MSFT: {
      name: 'Microsoft Corp.',
      sector: 'Software empresarial y Nube',
      note: 'Cierres anuales verificados y referencia al 23-nov-2026 (~$492.50).',
      points: [
        ['2018-12-31', 94.43],
        ['2019-12-31', 148.79],
        ['2020-12-31', 212.08],
        ['2021-12-31', 323.37],
        ['2022-12-30', 239.82],
        ['2023-12-29', 376.04],
        ['2024-12-31', 421.50],
        ['2025-12-31', 483.62],
        ['2026-11-23', 492.50]
      ]
    },
    NVDA: {
      name: 'NVIDIA Corp.',
      sector: 'Semiconductores (Lógica e IA)',
      note: 'Ajustado a splits 4:1 (2021) y 10:1 (2024). Incluye caída 20-nov ($125.53) y rebote 23-nov-2026 ($165.05).',
      points: [
        ['2018-12-31', 3.30],
        ['2019-12-31', 5.84],
        ['2020-12-31', 12.99],
        ['2021-12-31', 29.29],
        ['2022-12-30', 14.56],
        ['2023-12-29', 49.38],
        ['2024-12-31', 133.94],
        ['2025-12-31', 186.06],
        ['2026-11-20', 125.53],
        ['2026-11-23', 165.05]
      ]
    },
    MU: {
      name: 'Micron Technology',
      sector: 'Semiconductores (Memoria cíclica)',
      note: 'Incluye máximo histórico 25-jun-2026 ($1,213.37), corte 3-nov ($855.10), 20-nov ($594.51) y cierre 23-nov-2026 ($705.60).',
      points: [
        ['2018-12-31', 32.82],
        ['2019-12-31', 55.61],
        ['2020-12-31', 77.74],
        ['2021-12-31', 96.06],
        ['2022-12-30', 49.98],
        ['2023-12-29', 85.34],
        ['2024-12-31', 84.16],
        ['2025-08-29', 118.82],
        ['2025-12-31', 285.41],
        ['2026-06-25', 1213.37],
        ['2026-11-03', 855.10],
        ['2026-11-20', 594.51],
        ['2026-11-23', 705.60]
      ]
    },
    META: {
      name: 'Meta Platforms Inc.',
      sector: 'BigTech e internet',
      note: 'Incluye valle 2022 ($120.34), recuperación 2023–2025 y cierre 23-nov-2026 ($597.60).',
      points: [
        ['2018-12-31', 131.09],
        ['2019-12-31', 205.25],
        ['2020-12-31', 273.16],
        ['2021-12-31', 336.53],
        ['2022-12-30', 120.34],
        ['2023-12-29', 353.96],
        ['2024-12-31', 586.67],
        ['2025-12-31', 661.42],
        ['2026-11-20', 560.84],
        ['2026-11-23', 597.60]
      ]
    },
    SPY: {
      name: 'SPDR S&P 500 ETF (Referencia de mercado)',
      sector: 'Índice amplio EE. UU.',
      note: 'Referencia del mercado general hasta el cierre del 23-nov-2026 ($722.51).',
      points: [
        ['2018-12-31', 241.94],
        ['2019-12-31', 261.70],
        ['2020-12-31', 294.59],
        ['2021-12-31', 397.13],
        ['2022-12-30', 380.00],
        ['2023-12-29', 474.00],
        ['2024-12-31', 589.00],
        ['2025-12-31', 692.00],
        ['2026-11-23', 722.51]
      ]
    }
  };

  global.FundamentaStockHistory = STOCK_SERIES;
})(window);

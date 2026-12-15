/* ==========================================================================
   FUNDAMENTA · Laboratorio de Casos (6 fichas actualizadas al 23-nov-2026)
   Semáforos de consenso aplicados a TODAS las métricas (Investopedia, CFI,
   Damodaran y umbrales Fundamenta). Fotos con fecha; no son asesoría.
   ========================================================================== */
(function (global) {
  'use strict';

  var CASES = [
    {
      id: 'MU',
      name: 'Micron Technology',
      sector: 'Semiconductores (memoria)',
      dateLabel: 'Cierre actualizado 23-nov-2026 · Último reporte: FQ4 FY26 (30-sep-2026)',
      snapshotNote: 'Foto actualizada al 23-nov-2026 (base contable 10-K FY26). No se actualiza sola.',
      kpis: [
        { value: '$705.60', label: 'Precio cierre 23-nov-2026 (−41.8%† vs máx. $1,213.37; 3-nov: $855.10)' },
        { value: '≈ $0.80T†', label: 'Capitalización 23-nov ($705.60 × ~1,139M acc. · Mega-cap 🔵)' },
        { value: '9.5x†', label: 'P/E trailing 23-nov ($705.60 ÷ $74.33 · pico de ciclo*)' },
        { value: '4.6x†', label: 'P/E forward guía FQ1 anualizada ($705.60 ÷ $152.60)' },
        { value: '$59.0B†', label: 'Flujo de caja libre FY26 (flujo op. − capex ✔)' }
      ],
      summary: 'Micron cerró FY26 con ventas históricas de $133.2B (+256%), utilidad neta de $85.0B y margen bruto GAAP de 86.8% en FQ4. Al 23-nov-2026 la acción cerró en $705.60 (rebotando desde $594.51 el 20-nov, pero −41.8%† debajo de su máximo de $1,213.37 del 25-jun). Con un P/E de 9.5x† (4.6x† sobre la guía FQ1 anualizada), es el caso de manual de pico de ciclo en memoria: el mercado descuenta el riesgo de normalización de precios DRAM/NAND.',
      chartTitle: 'Serie anual de ventas de Micron (FY21–FY26, millones de USD · 10-K SEC ✔)',
      chartSeries: [
        { label: 'FY21', value: 27705, display: '$27.7B' },
        { label: 'FY22', value: 30758, display: '$30.8B' },
        { label: 'FY23', value: 15540, display: '$15.5B' },
        { label: 'FY24', value: 25111, display: '$25.1B' },
        { label: 'FY25', value: 37378, display: '$37.4B' },
        { label: 'FY26', value: 133188, display: '$133.2B', highlight: true }
      ],
      annualHeaders: ['Año fiscal', 'FY21', 'FY22', 'FY23', 'FY24', 'FY25', 'FY26'],
      annualRows: [
        ['Ventas ($M)', '27,705', '30,758', '15,540', '25,111', '37,378', '133,188'],
        ['Crecimiento ventas', '—', '+11.0%', '−49.5%', '+61.6%', '+48.9%', '+256.3%'],
        ['Margen op. (GAAP)', '22.7%', '31.5%', '−37.0%', '5.2%', '26.1%', '74.6%'],
        ['Utilidad neta ($M)', '5,861', '8,687', '(5,833)', '778', '8,539', '84,969'],
        ['BPA diluido GAAP', '$5.14†', '$7.75', '($5.34)', '$0.70', '$7.59', '$74.33'],
        ['Flujo de caja libre ($M)', 'no disponible', 'no disponible', 'no disponible', 'no disponible', '1,668', '58,963†']
      ],
      tables: {
        t1: [
          ['Precio (cierre 23-nov-2026)', '$705.60', 'red', '🚩 Caída >30% vs máx.*', '−41.8%† vs máximo $1,213.37 (25-jun). 3-nov: $855.10; 20-nov: $594.51. Contexto de volatilidad, no recomendación.'],
          ['Market cap (23-nov-2026)', '≈ $0.80T†', 'blue', '🔵 Mega-cap (>$200B)', 'Cálculo propio: $705.60 × ~1,139M acc. (✖ un agregador web citó ~$155B por error de conteo).'],
          ['P/E trailing (23-nov)', '9.5x†', 'green', '✅ Cumple (<30x)', '$705.60 ÷ $74.33 GAAP (era 11.5x el 3-nov). Con ganancias en pico de ciclo*.'],
          ['P/E forward (23-nov)', '4.6x† (guía FQ1)', 'green', '✅ Cumple (<30x)', '$705.60 ÷ ($38.15×4 = $152.60). Artefacto clásico de pico cíclico*.'],
          ['PEG', 'no disponible (≈0.01*)', 'amber', '🟡 Artefacto*', 'Crecimiento explosivo desde base baja arroja ~0.01: matemáticamente inservible*.'],
          ['Beta (5 años)', '2.40', 'red', '🚩 Alta volatilidad (>1.5)', 'Consenso CAPM/Investopedia: >1.5 indica oscilación muy superior al S&P 500 (no mide quiebra*).'],
          ['Altman Z-Score', '≈ 13.8† (3-nov)', 'green', '✅ Cumple (>3)*', 'Artefacto probable*: dominado por capitalización y deuda mínima (fuentes: 4 a 23 ✖).'],
          ['Deuda / Capital total', '3.6%†', 'green', '✅ Cumple (<30%)', 'Deuda $5.2B ÷ ($5.2B + patrimonio $138.4B). Bajó desde $14.6B ✔.'],
          ['Cobertura de intereses', '~937x†', 'green', '✅ Cumple (>8x)', 'Utilidad op. $99.3B ÷ intereses $106M (cero gasto financiero en FQ4*).'],
          ['EPS forecast (guía FQ1)', 'FQ1-27: $38.15 ± $1.00', 'green', '✅ Expansión (+14%† QoQ)', 'Supera el $33.42 ajustado del FQ4; GAAP guiado $37.84 ± $1.00 ✔.']
        ],
        t2: [
          ['EBIT margin', '74.6% (FY26) · 80.7% (FQ4)', 'blue', '🔵 Excelente (>20%)', 'GAAP verificado en 10-K ✔. Refleja precios pico de DRAM/NAND*.'],
          ['ROE', '88.3%†', 'blue', '🔵 Excelente (>15%)', 'Utilidad $85.0B ÷ patrimonio promedio ($54.2B y $138.4B). Alto por pico de ciclo*.'],
          ['ROA', '61.0%†', 'green', '✅ Cumple (>8%)', 'Utilidad $85.0B ÷ activos promedio ($82.8B y $195.9B).']
        ],
        t3: [
          ['EPS growth YoY', '+879% (FY26) · +1,062% (FQ4)', 'green', '✅ Cumple (>20%)', 'Base previa muy baja ($7.59 → $74.33 GAAP)*.'],
          ['Revenue CAGR 5 años (ref.*)', '+36.9%† hist. (sin cons. 5a)', 'blue', '🔵 Excelente (>15%)*', 'Sin consenso 5a; semáforo sobre CAGR histórico FY21–FY26 (+36.9%† con valle −49.5% en FY23*) y guía creciente FY27.']
        ]
      },
      expectedVsReported: [
        ['Ingresos FQ4', '~$51.0B ⚠', '$54.23B ✔', '+6.4%†'],
        ['BPA ajustado FQ4', '$31.35 ⚠', '$33.42 ✔', '+6.6%†'],
        ['Margen bruto FQ4', '~86.2% ⚠', '87.0% aj. (86.8% GAAP) ✔', '+0.8 pts'],
        ['Guía ingresos FQ1-27', 'No verificado ⚠', '$61.5B ± $1.5B ✔', '+13% trimestral†']
      ],
      miniAnalysis: {
        cumple: 'Deuda mínima (3.6% del capital), caja neta de ~$68B†, margen operativo de 74.6%, flujo de caja libre de $59.0B† y P/E trailing de 9.5x† (23-nov).',
        noCumple: 'Volatilidad extrema (Beta 2.40 🚩, caída de −41.8%† desde máximo), sin consenso a 5 años y cuentas por cobrar ×3.9† ($36.2B) mientras sube el capex (~$25B en 1S FY27).',
        matices: 'Es el pico de un ciclo: en FY22 ganó $8.7B y en FY23 perdió $5.8B (−49.5% ventas). Ilustración † al 23-nov: si la utilidad volviera a FY25 ($8.5B), el P/E actual sería ~94x† (vs ~114x† el 3-nov).',
        whyFell: 'Corrección de semiconductores en nov-2026, miedo a capacidad china (CXMT), cautela de Kioxia, alerta de Apple sobre costos de memoria y escrutinio sobre el gasto IA.'
      },
      whatMustBeTrue: 'A $705.60 (23-nov-2026) el mercado paga ~4.6x† las utilidades anualizadas de la guía FQ1 ($152.60/acc.). Ese múltiplo tan bajo indica que el mercado descuenta que esas ganancias no se sostendrán. Para que se sostengan tendría que cumplirse: (1) precios DRAM/NAND sin corrección abrupta, (2) oferta china (CXMT) sin saturar el mercado y (3) continuidad del gasto IA. No es precio objetivo ni recomendación.',
      news: [
        'Volatilidad de noviembre (20–23 nov 2026): MU tocó $594.51 el viernes 20-nov en el desplome de semiconductores y rebotó a $705.60 el lunes 23-nov.',
        'Precios de memoria: TrendForce proyectó alzas de contratos de 10–15% en DRAM y 15–20% en NAND, pero precios altos presionan PC y teléfonos.',
        'Balance blindado: deuda total bajó de $14.6B a $5.2B y recibió $12.7B en depósitos estratégicos de clientes.'
      ],
      verification: [
        ['✔', 'Estados financieros FY21–FY26, FQ4 y guía FQ1', 'Verificados en comunicado oficial (30-sep-2026) y 10-K SEC.'],
        ['✔', 'Cierre 23-nov-2026 ($705.60)', 'Actualizado desde StockAnalysis (23-nov-2026); P/E 9.5x† y cap ~$0.80T† recalculados en código.'],
        ['✖', 'Discrepancia de Market Cap en agregador ($155B vs ~$0.80T†)', 'El agregador usó conteo desactualizado; se mantiene el conteo consistente con el 10-K FY26 (~1,139M).'],
        ['⚠', 'Esperado FQ4 ($31.35 BPA y ~$51.0B ingresos)', 'Una sola fuente (24/7 Wall St.); usar como referencia didáctica.']
      ],
      sources: 'Comunicado oficial Micron FQ4/FY26 (30-sep-2026), 10-K FY21–FY26 (SEC EDGAR), cierre 23-nov-2026 (StockAnalysis), Stocklake (3-nov-2026), Reuters / TrendForce.'
    },

    {
      id: 'GOOG',
      name: 'Alphabet Inc. (Clase C)',
      sector: 'BigTech e internet (Servicios de comunicación)',
      dateLabel: 'Cierre actualizado 23-nov-2026 · Último reporte: T3 2026 (28-oct-2026)',
      snapshotNote: 'Foto actualizada al 23-nov-2026 (base contable T3 2026). No se actualiza sola.',
      kpis: [
        { value: '$279.53', label: 'Precio cierre 23-nov-2026 (30-oct: $278.22; 20-nov: $264.00)' },
        { value: '$3.24T–$3.43T', label: 'Capitalización 23-nov (Mega-cap 🔵 · rango fuentes⚠)' },
        { value: '14.6x†*', label: 'P/E trailing 23-nov ($279.53 ÷ $19.16 · inflado* por inv.)' },
        { value: '18.5x†', label: 'P/E forward 23-nov (sobre consenso ~$15.1)' },
        { value: '−$9.1B', label: 'Flujo de caja libre T3 (capex $51.4B > op. $42.3B ✔)' }
      ],
      summary: 'Alphabet mostró un T3 2026 de dos caras: ingresos +25% ($127.6B) y Google Cloud +103% ($30.7B), pero flujo de caja libre negativo (−$9.1B) por capex de $51.4B mientras Search desaceleró a +12.0%. Al 23-nov-2026 cerró en $279.53 (recuperándose desde $264.00 el 20-nov), manteniendo un P/E engañosamente bajo (14.6x†*) frente a ~164–174x† sobre caja libre de 12 meses.',
      chartTitle: 'Evolución del flujo de caja libre de Alphabet (2021–12m sep-26, miles de millones USD)',
      chartSeries: [
        { label: '2021†', value: 67.0, display: '$67.0B' },
        { label: '2022†', value: 60.0, display: '$60.0B' },
        { label: '2023†', value: 69.5, display: '$69.5B' },
        { label: '2024 ✔', value: 72.8, display: '$72.8B' },
        { label: '2025 ✔', value: 73.3, display: '$73.3B' },
        { label: '12m Sep-26 ✔', value: 19.7, display: '$19.7B', highlight: true }
      ],
      annualHeaders: ['Año fiscal', '2021†', '2022†', '2023†', '2024 ✔', '2025 ✔', '12m a sep-26 ✔'],
      annualRows: [
        ['Ventas ($M)', '257,637', '282,836', '307,394', '350,018', '402,836', '471,097'],
        ['Crecimiento ventas', '+41.2%', '+9.8%', '+8.7%', '+13.9%', '+15.1%', '—'],
        ['Margen operativo', '30.6%', '26.5%', '27.4%', '32.1%', '32.0%', '33.3%'],
        ['Utilidad neta ($M)', '76,033', '59,972', '73,795', '100,118', '132,170', '235,694*'],
        ['BPA diluido ($)', '$5.61', '$4.56', '$5.80', '$8.04', '$10.81', '$19.16*'],
        ['Flujo de caja libre ($M)', '67,012', '60,010', '69,495', '72,764', '73,266', '19,747']
      ],
      tables: {
        t1: [
          ['Precio (cierre 23-nov-2026)', '$279.53', 'amber', '🟡 Corrección −30% vs máx.*', '−29.9%† vs máx. 52s ($398.80). 30-oct: $278.22; 20-nov: $264.00. Contexto de precio, no recomendación.'],
          ['Market cap (23-nov-2026)', '$3.24T–$3.43T ⚠', 'blue', '🔵 Mega-cap (>$200B)', 'Fool/StockAnalysis ($3.24T) vs base acciones 30-oct ($3.43T†).'],
          ['P/E trailing (23-nov)', '14.6x†*', 'green', '✅ Cumple (<30x)*', '$279.53 ÷ $19.16†. Engañoso*: incluye $127.5B de ingreso no operativo en 9m 2026 (> $121.0B† EBIT).'],
          ['P/E forward (23-nov)', '18.5x†', 'green', '✅ Cumple (<30x)', '$279.53 ÷ ~$15.1 consenso previo al reporte (era 18.4x el 30-oct).'],
          ['PEG', 'no disponible (distors.*)', 'amber', '🟡 Artefacto*', 'BPA distorsionado (−26% GAAP en T3; +294% en T2): no calculable con fiabilidad*.'],
          ['Beta (5 años)', '1.21', 'amber', '🟡 Moderada (1.0–1.5)', 'Consenso CAPM/Investopedia: volatilidad ligeramente superior al S&P 500 (Stocklake).'],
          ['Altman Z-Score', '≈ 9.4†', 'green', '✅ Cumple (>3)*', 'Aprox. propia (balance jun-26 + EBIT 12m + cap.): dominado por capitalización*.'],
          ['Deuda / Capital total', '15.6%†', 'green', '✅ Cumple (<30%)', 'Deuda LP $125.1B ÷ ($125.1B + patrimonio $677.5B). Subió ×2.7 desde dic-25 ($46.5B).'],
          ['Cobertura de intereses', '~32x (T2)†', 'green', '✅ Cumple (>8x)', '$40.8B ÷ $1.28B en T2-26 (era 121x en T4-25). Gasto de intereses T3 ⚠.'],
          ['EPS forecast (12m fwd)', '~$15.1 (vs $19.16* TTM)', 'amber', '🟡 Revisión a la baja*', 'Menor que el TTM GAAP inflado por inversiones; consenso T3 era ~$3.02 sin inversiones.']
        ],
        t2: [
          ['EBIT margin', '33.3% (12m) · 31.8% (T3)', 'blue', '🔵 Excelente (>20%)', 'La lectura limpia ✔: utilidad op. 12m $157.0B† ÷ ventas $471.1B.'],
          ['ROE', '44.3%', 'blue', '🔵 Excelente (>15%)', 'Stocklake (~43%† propio). Inflado por ganancias de inversión y capital recién emitido*.'],
          ['ROA', '≈ 31%†', 'green', '✅ Cumple (>8%)', 'Utilidad 12m $235.7B ÷ activos promedio (dic-25 y jun-26). Balance T3 completo ⚠.']
        ],
        t3: [
          ['EPS growth YoY (T3)', '−26% (GAAP)', 'red', '🚩 Contracción (<0%)', '$2.12 vs $2.87 GAAP. Sin pérdida de inversión (~$0.55): ~$2.67† (−7%), aún −12% bajo consenso ~$3.02.'],
          ['Revenue CAGR 5 años (ref.*)', '+11.8%† hist. (T3 +25%)', 'green', '✅ Cumple (>10%)*', 'Sin consenso 5a; semáforo basado en CAGR histórico 2021–2025 (+11.8%†) y aceleración T3 (+25%).']
        ]
      },
      expectedVsReported: [
        ['Ingresos T3', 'Consenso previo ⚠', '$127.6B (+25%) ✔', 'Cloud +103% ($30.7B)'],
        ['BPA comparable T3', '~$3.02 ✔', '~$2.67† (GAAP $2.12*) ✔', '−12%† (vs −30% titular ✖)'],
        ['Flujo de caja libre T3', '−$3.5B (Zacks)', '−$9.1B ✔', 'Capex $51.4B > Op. $42.3B'],
        ['Crecimiento Search', '+16.8% en T2†', '+12.0% en T3 ✔', 'Desaceleración de 4.8 pts']
      ],
      miniAnalysis: {
        cumple: 'Caja neta aproximada de ~$140B ($90.4B en acciones de terceros), margen operativo limpio de 33.3% (12m), ventas +25% y Cloud duplicándose ($11.1B EBIT).',
        noCumple: 'FCF negativo (−$9.1B en T3; 12m cayó de $73.3B a $19.7B), BPA comparable −12% bajo consenso y financiamiento agresivo (~$62B netos en acciones†, deuda LP ×2.7).',
        matices: 'En 9 meses de 2026, el ingreso no operativo ($127.5B) superó a la utilidad operativa ($121.0B†). Por eso el P/E de 14.6x† luce engañoso frente a ~164–174x† Precio/FCF.',
        whyFell: 'El mercado castiga que el ciclo de capex en IA ($195–205B en 2026 y mayor en 2027) ya no se financia con la caja habitual mientras Search desacelera.'
      },
      whatMustBeTrue: 'A $279.53 (23-nov-2026) el mercado paga ~164–174x la caja libre de 12 meses ($19.7B). Con un capex cercano a $200B en 2026 y subiendo en 2027, regresar al FCF de 2025 ($73.3B) exigiría llevar el flujo operativo hacia ~$273B† (+52% vs últimos 12m). Requeriría monetizar el backlog de Cloud ($561B prensa), ventas TPU y Gemini sin erosión en Search. No es precio objetivo ni recomendación.',
      news: [
        'Cierre 23-nov-2026 ($279.53): Alphabet recuperó terreno tras caer a $264.00 el 20-nov en el ajuste tecnológico.',
        'Capex todavía mayor en 2027: mantuvo guía 2026 en $195–205B con alza adicional prevista para 2027.',
        'Financiamiento abierto: emitió ~$62B netos en acciones (jun–sep 2026)† y mantiene $27.6B disponibles en programa ATM.'
      ],
      verification: [
        ['✔', 'Ingresos, EBIT, FCF, capex y deuda LP (2024–T3 2026)', 'Verificados en extractos 8-K/10-Q oficiales y dos fuentes independientes.'],
        ['✔', 'Cierre 23-nov-2026 ($279.53)', 'Verificado en cobertura de cierre (23-nov-2026); P/E 14.6x† recalculado.'],
        ['✖', 'Titulares «BPA $2.12 falló 30%» y acciones nuevas $42.87B', 'Comparable era ~$2.67 (−12%); acciones nuevas totales con preferente convertible ≈ $62.0B†.'],
        ['⚠', 'Rango de capitalización ($3.24T vs $3.43T) y reacción intradía (−12.3%)', 'Variaciones entre proveedores de conteo de acciones y cortes intradía.']
      ],
      sources: 'Comunicados 8-K/10-Q Alphabet (T4-25, T2-26, T3-26), Stocklake (30-oct-2026), cierre 23-nov-2026 (StockAnalysis / Fool), MarketScreener, AlphaSense.'
    },

    {
      id: 'AAPL',
      name: 'Apple Inc.',
      sector: 'BigTech e internet (Hardware y Servicios)',
      dateLabel: 'Cierre actualizado 23-nov-2026 · Último reporte: T4 FY26 (2-nov-2026)',
      snapshotNote: 'Foto actualizada al 23-nov-2026 (base contable 8-K FY26 ✔). No se actualiza sola.',
      kpis: [
        { value: '$349.83', label: 'Precio cierre 23-nov-2026 (+3.4%† vs $338.32 el 2-nov)' },
        { value: '≈ $5.08T†', label: 'Capitalización 23-nov ($349.83 × 14.53B acc. · Mega-cap 🔵)' },
        { value: '39.0x† 🟡', label: 'P/E trailing 23-nov ($349.83 ÷ $8.98 FY26 ✔)' },
        { value: '$136.1B†', label: 'Flujo de caja libre FY26 ($145.1B op. − $9.0B capex ✔)' },
        { value: '142%†*', label: 'ROE inflado* por recompras ($86.4B en FY26 ✔)' }
      ],
      summary: 'Apple cerró FY26 con ingresos récord de $478.8B (+15.1%) y $136.1B† de FCF. Al 23-nov-2026 su precio subió a $349.83 (~$5.08T†), llevando su P/E trailing a 39.0x† (en el borde superior de la zona amarilla 30–40x). Sigue siendo el ejemplo maestro de tres matices: el reembolso puntual de aranceles en T4 (~1 pt margen y $0.05 BPA), la presión de costos de memoria en la guía de diciembre (45–46%) y la Deuda/Capital de 41.7%† respaldada por ~$57B† de caja neta.',
      chartTitle: 'Apple FY25 vs FY26: Ventas, Utilidad Operativa y Flujo de Caja Libre (8-K SEC ✔)',
      chartSeries: [
        { label: 'Ventas FY25', value: 416.2, display: '$416.2B' },
        { label: 'Ventas FY26', value: 478.8, display: '$478.8B', highlight: true },
        { label: 'EBIT FY25', value: 133.1, display: '$133.1B' },
        { label: 'EBIT FY26', value: 158.1, display: '$158.1B', highlight: true },
        { label: 'FCF FY25†', value: 98.8, display: '$98.8B' },
        { label: 'FCF FY26†', value: 136.1, display: '$136.1B', highlight: true }
      ],
      annualHeaders: ['Concepto (8-K SEC ✔)', 'T4 FY25', 'T4 FY26', 'Var. T4', 'FY25', 'FY26', 'Var. FY'],
      annualRows: [
        ['Ventas netas ($M)', '102,466', '114,477', '+11.7%†', '416,161', '478,834', '+15.1%†'],
        ['Utilidad bruta ($M)', '48,341', '54,820', '+13.4%†', '195,201', '233,602', '+19.7%†'],
        ['Margen bruto', '47.2%†', '47.9%*', '+0.7 pts', '46.9%†', '48.8%†', '+1.9 pts'],
        ['Utilidad operativa ($M)', '32,427', '35,631', '+9.9%†', '133,050', '158,063', '+18.8%†'],
        ['Utilidad neta ($M)', '27,466', '30,711', '+11.8%†', '112,010', '132,175', '+18.0%†'],
        ['BPA diluido ($)', '$1.85', '$2.10*', '+13.5%†', '$7.46', '$8.98', '+20.4%†']
      ],
      tables: {
        t1: [
          ['Precio (cierre 23-nov-2026)', '$349.83', 'amber', '🟡 Cerca de máximos*', 'Subió +3.4%† desde $338.32 (2-nov) y $342.56 (20-nov). Múltiplo exigente cerca de 40x*.'],
          ['Market cap (23-nov-2026)', '≈ $5.08T†', 'blue', '🔵 Mega-cap (>$200B)', '$349.83 × 14,532.3M acciones en circulación al 26-sep-26 ✔.'],
          ['P/E trailing (23-nov)', '39.0x†', 'amber', '🟡 Atento (30–40x)', '$349.83 ÷ $8.98 BPA diluido FY26 ✔ (era 37.7x el 2-nov). Muy cerca de 🚩 >40x.'],
          ['P/E forward', 'no disponible', 'neutral', '⚪ Sin dato verificado', 'No provisto en el 8-K oficial; verificar consenso actualizado en fuente primaria.'],
          ['PEG', 'no disponible', 'neutral', '⚪ Sin consenso 5a', 'Sin consenso de crecimiento de BPA a 5 años verificado.'],
          ['Beta (5 años, nov-2026)', '~1.10 ⚠', 'amber', '🟡 Moderada (1.0–1.5)', 'Rango de fuentes nov-2026: 1.05–1.15 (volatilidad similar al mercado).'],
          ['Altman Z-Score', '≈ 12.6†', 'green', '✅ Cumple (>3)*', 'Cálculo del proyecto; influido por gran capitalización*.'],
          ['Deuda / Capital total', '41.7%†*', 'amber', '🟡 Atento (>30%)*', 'Deuda $80.1B† ÷ ($80.1B + patrimonio $112.1B). Matiz*: $136.9B en caja/valores → ~$57B† caja neta.'],
          ['Cobertura de intereses', 'Ingreso neto (+$1.17B)*', 'green', '✅ Caja neta*', 'El 8-K reporta otros ingresos financieros netos positivos (+$1,174M en FY26 ✔).'],
          ['EPS forecast / Guía dic.', 'Margen bruto 45–46%*', 'amber', '🟡 Guía bajo consenso', 'Apple no guía BPA; su guía de margen bruto (45–46%) quedó bajo ~47% por memoria.']
        ],
        t2: [
          ['EBIT margin', '33.0%† (FY26) · 31.1%† (T4)', 'blue', '🔵 Excelente (>20%)', 'Verificado en 8-K: $158,063M ÷ $478,834M ✔.'],
          ['ROE', '142%†*', 'blue', '🔵 Excelente (>15%)*', 'Artefacto de recompras*: $132.2B ÷ patrimonio promedio $92.9B (recompró $86.4B en FY26).'],
          ['ROA', '34.6%†', 'green', '✅ Cumple (>8%)', '$132,175M ÷ activos promedio ($359,241M y $404,548M) ✔.']
        ],
        t3: [
          ['EPS growth YoY (FY26)', '+20.4%†', 'green', '✅ Cumple (>20%)', '$8.98 vs $7.46 (T4: +13.5%†; incluyó $0.05 por reembolsos de aranceles*).'],
          ['Revenue CAGR 5 años (ref.*)', '+15.1%† FY26 (sin cons. 5a)', 'blue', '🔵 Excelente (>15%)*', 'Sin consenso 5a verificado; semáforo de referencia sobre crecimiento real FY26 (+15.1%† ✔).']
        ]
      },
      expectedVsReported: [
        ['Ingresos T4 FY26', '~$113.4B', '$114.5B (+11.7%) ✔', 'Superó (+1.0%†)'],
        ['BPA diluido T4 FY26', '~$1.99', '$2.10* (incl. $0.05 aranceles) ✔', 'Superó (+5.5%†)'],
        ['Guía margen bruto dic.', '~47%', '45%–46%', 'Debajo (−1 a −2 pts) · costos de memoria'],
        ['Retorno a accionistas FY26', '—', '$102.1B ($86.4B recompras + $15.7B div.) ✔', '75.0%† del FCF']
      ],
      miniAnalysis: {
        cumple: 'Efectivo sobresaliente ($136.1B† FCF), EBIT margin 33.0%†, Services en máximo ($123.3B) y caja neta ~$57B†.',
        noCumple: 'P/E de 39.0x† (23-nov) rozando bandera roja (>40x) mientras la guía de margen bruto baja a 45–46% por costos de memoria.',
        matices: 'Deuda/Capital 41.7%† convive con caja neta ~$57B†; ROE 142%† está amplificado por recompras; T4 tuvo impulso único de ~1 pt margen y $0.05 BPA por aranceles.',
        whyFell: 'A ~39x utilidades, cualquier compresión de 1–2 puntos en margen bruto pesa más que haber superado el trimestre previo.'
      },
      whatMustBeTrue: 'A $349.83 (39.0x† P/E al 23-nov-2026) con margen bruto guiado a 45–46%, sostener esa valuación requiere que el ciclo de iPhone Duo / 18 Pro y Siri AI mantenga crecimiento de doble dígito, Services compense costos de memoria y el margen bruto recupere >47%. No es precio objetivo ni recomendación.',
      news: [
        'Cierre 23-nov-2026 ($349.83 · ~$5.08T†): Apple resistió mejor la volatilidad de semiconductores de noviembre que los hiperescaladores de capex extremo.',
        'Costos de memoria «sin precedentes»: la guía de margen bruto de 45–46% para diciembre sigue bajo escrutinio.',
        'Retorno masivo de capital: devolvió $102.1B en FY26 (75%† del FCF) entre recompras y dividendos.'
      ],
      verification: [
        ['✔', 'Estados financieros FY26/FY25 y cálculos FCF/ROE/ROA/Caja neta', 'Verificados directamente contra Form 8-K Exhibit 99.1 (2-nov-2026, SEC EDGAR).'],
        ['✔', 'Cierre 23-nov-2026 ($349.83 · ~$5.08T† · P/E 39.0x†)', 'Actualizado con cierre Investing.com/MarketBeat y recalculado contra BPA $8.98.'],
        ['⚠', 'Beta 5a (~1.10) y reacción intradía de julio (−7.4%)', 'Rango entre plataformas financieras y cortes intradía.']
      ],
      sources: 'Apple Inc. Form 8-K Exhibit 99.1 (Q4 FY26, 2-nov-2026, SEC EDGAR); cierre 23-nov-2026 (Investing.com / MarketBeat).'
    },

    {
      id: 'WDC',
      name: 'Western Digital Corp.',
      sector: 'Memoria y almacenamiento',
      dateLabel: 'Cierre actualizado 23-nov-2026 · Último reporte: T1 FY27 (22-oct-2026)',
      snapshotNote: 'Foto actualizada al 23-nov-2026 (base contable T1 FY27). No se actualiza sola.',
      kpis: [
        { value: '$297.25', label: 'Precio cierre 23-nov-2026 (20-nov: $261.11 · +13.8%† rebote)' },
        { value: '≈ $111B', label: 'Capitalización 23-nov-2026 (Large-cap ✅)' },
        { value: '$4.381B', label: 'Ingresos T1 FY27 (+55% anual ✔ · guía T2 $5.1B)' },
        { value: '~10–11.5x* vs ~30x', label: 'P/E GAAP nov-26 (distors.*) vs P/E ajustado ref.' },
        { value: '131%* → ~78%', label: 'ROE reportado (inflado*) vs limpio' }
      ],
      summary: 'Western Digital reportó un T1 FY27 muy fuerte ($4.381B, +55%, margen bruto GAAP 57.8% y guía T2 de $5.1B ± $0.1B). Al 23-nov-2026 cerró en $297.25 (~$111B), rebotando desde $261.11 el 20-nov. Sigue siendo el ejemplo perfecto de por qué no debes confiar en un P/E GAAP sin limpiar partidas extraordinarias ligadas a la escisión de Sandisk (~10–13.8x GAAP* vs ~30x ajustado; ROE 131%* vs ~78% limpio).',
      chartTitle: 'Contraste de múltiplos en WDC (T1 FY27): GAAP distorsionado* vs Limpio',
      chartSeries: [
        { label: 'P/E GAAP*', value: 13.8, display: '~13.8x*' },
        { label: 'P/E Ajustado', value: 30.0, display: '~30.0x', highlight: true },
        { label: 'ROE Inflado*', value: 131.0, display: '131%*' },
        { label: 'ROE Limpio', value: 78.0, display: '~78%', highlight: true }
      ],
      annualHeaders: ['Concepto T1 FY27 (22-oct-2026) + Cierre 23-nov', 'Cifra', 'Matiz / Referencia'],
      annualRows: [
        ['Precio / Capitalización (23-nov-2026)', '$297.25 / ~$111B', 'Rebote desde $261.11 (20-nov) · Large-cap ✅'],
        ['Ingresos T1 FY27', '$4.381B (+55%)', 'Fuerte demanda de almacenamiento empresarial'],
        ['Margen bruto GAAP', '57.8%', 'Expansión en ciclo favorable de almacenamiento'],
        ['BPA GAAP / Ajustado', '$4.63 / $4.64', 'Prácticamente idénticos en el trimestre'],
        ['Guía ingresos T2 FY27', '$5.1B ± $0.1B', '+16.4%† secuencial en el punto medio'],
        ['ROE reportado vs limpio', '131%* vs ~78%', 'Efecto contable extraordinario distorsiona el numerador*']
      ],
      tables: {
        t1: [
          ['Precio (cierre 23-nov-2026)', '$297.25', 'amber', '🟡 Alta oscilación*', 'Saltó +13.8%† desde $261.11 (20-nov) en rebote sectorial de semiconductores/almacenamiento.'],
          ['Market cap (23-nov-2026)', '≈ $111B', 'green', '✅ Large-cap ($10B–$200B)', 'Robinhood / GuruFocus / StockAnalysis (23-nov-2026).'],
          ['P/E trailing (GAAP)', '~10–13.8x*', 'amber', '🟡 Artefacto GAAP*', 'Aparenta <30x ✅, pero está inflado por ganancias ligadas a Sandisk*; referencia ajustada ~30x.'],
          ['P/E ajustado (ref.)', '~30x (22-oct)', 'amber', '🟡 Atento (30–40x)', 'Lectura mucho más realista que el P/E GAAP distorsionado.'],
          ['PEG', 'no disponible', 'neutral', '⚪ Sin dato confiable', 'Ciclo de almacenamiento y escisión distorsionan el cálculo del PEG.'],
          ['Beta (5 años, nov-2026)', '~2.32 ⚠', 'red', '🚩 Alta volatilidad (>1.5)', 'Rango Investing/Finviz nov-2026: 2.25–2.38 (típico de hardware cíclico).'],
          ['Altman Z-Score', 'no disponible', 'neutral', '⚪ Verificar en 10-Q', 'No provisto tras la desconsolidación completa de Sandisk.'],
          ['Deuda / Capital total', 'no disponible', 'neutral', '⚪ Verificar en 10-Q', 'Balance completo post-escisión pendiente de verificación en SEC EDGAR.'],
          ['Cobertura de intereses', 'no disponible', 'neutral', '⚪ Verificar en 10-Q', 'No provisto en este corte.'],
          ['Guía ingresos T2 (ref.)', '$5.1B ± $0.1B', 'green', '✅ Crece +16.4%† QoQ', 'Guía secuencial sólida sobre $4.381B de T1.']
        ],
        t2: [
          ['EBIT margin (ref. bruto)', 'Bruto 57.8% (EBIT n/d)', 'blue', '🔵 Margen bruto alto*', 'EBIT exacto no provisto; margen bruto GAAP de 57.8% señala fuerte apalancamiento operativo.'],
          ['ROE', '131%* (≈78% limpio)', 'blue', '🔵 Excelente (>15%)*', 'Incluso limpio (~78%) supera >15%, pero 131% está inflado por efectos contables*.'],
          ['ROA', 'no disponible', 'neutral', '⚪ Verificar en 10-Q', 'No provisto en el proyecto.']
        ],
        t3: [
          ['Crecimiento YoY (Ingresos)', '+55% (T1 FY27)', 'blue', '🔵 Excelente (>15%)', 'EPS YoY distorsionado por escisión*; ingresos crecen +55% YoY.'],
          ['Revenue CAGR 5 años (ref.*)', 'Guía T2 +16.4%† QoQ', 'green', '✅ Guía al alza*', 'Sin consenso 5a tras escisión de Sandisk; semáforo de referencia sobre guía T2.']
        ]
      },
      expectedVsReported: [
        ['Ingresos T1 FY27', 'Consenso no provisto', '$4.381B (+55%)', 'Crecimiento acelerado'],
        ['Guía ingresos T2', '—', '$5.1B ± $0.1B', '+16.4%† secuencial'],
        ['Reacción agosto previo', 'Buen reporte + guía cautelosa', '−13% a −17.7% ⚠', 'Patrón 2026 de castigo a guía']
      ],
      miniAnalysis: {
        cumple: 'Ingresos +55%, margen bruto GAAP de 57.8%, guía secuencial +16.4%† y tamaño Large-cap (~$111B al 23-nov).',
        noCumple: 'Alta volatilidad (Beta ~2.32 🚩), balance completo post-escisión pendiente y P/E ajustado en la frontera de 30x.',
        matices: 'Ganancias ligadas a Sandisk redujeron artificialmente el P/E GAAP (~10–13.8x* vs ~30x ajustado) e inflaron el ROE (131%* vs ~78% limpio).',
        whyFell: 'En agosto 2026 cayó −13% a −17.7% ⚠ por cautela de guía y volvió a oscilar fuerte el 20-nov ($261.11 → $297.25 el 23-nov).'
      },
      whatMustBeTrue: 'Con una valuación cercana a ~$111B (23-nov-2026) en un sector cíclico, tendría que cumplirse que la demanda de almacenamiento para centros de datos IA sostenga márgenes brutos altos (>55%) sin sobreoferta de capacidad durante varios trimestres. No es precio objetivo ni recomendación.',
      news: [
        'Cierre 23-nov-2026 ($297.25 · ~$111B): fuerte rebote (+13.8%†) desde la venta generalizada del 20-nov ($261.11).',
        'Escisión de Sandisk (feb-2025): dejó ganancias contables únicas que aún distorsionan múltiplos GAAP de 12 meses.',
        'Reporte T1 FY27 (22-oct-2026): ventas de $4.381B (+55%) y guía T2 de $5.1B ± $0.1B.'
      ],
      verification: [
        ['✔', 'Cifras T1 FY27 ($4.381B, 57.8%, BPA $4.63/$4.64, guía $5.1B)', 'Notas congeladas del proyecto (22-oct-2026).'],
        ['✔', 'Cierre 23-nov-2026 ($297.25 · ~$111B)', 'Verificado en GuruFocus / StockAnalysis / Robinhood (23-nov-2026).'],
        ['✖', 'P/E GAAP (~10–13.8x*) vs P/E ajustado (~30x)', 'Discrepancia estructural causada por ganancias no recurrentes de Sandisk*.'],
        ['⚠', 'Beta 5a (~2.32) y reacción intradía de agosto (−13% a −17.7%)', 'Rangos entre plataformas y horarios intradía.']
      ],
      sources: 'Notas congeladas WDC T1 FY27 (22-oct-2026); cierre 23-nov-2026 (GuruFocus / StockAnalysis / Robinhood); contexto de escisión en 8-K Sandisk.'
    },

    {
      id: 'PLTR',
      name: 'Palantir Technologies Inc.',
      sector: 'Infraestructura y software de IA',
      dateLabel: 'Cierre actualizado 23-nov-2026 · Último reporte: T3 2026 (2-nov-2026)',
      snapshotNote: 'Foto actualizada al 23-nov-2026 (base contable 8-K T3 2026 ✔). No se actualiza sola.',
      kpis: [
        { value: '$159.36', label: 'Precio cierre 23-nov-2026 (20-nov: $143.49 · +11.1%†)' },
        { value: '≈ $370B', label: 'Capitalización 23-nov-2026 (Mega-cap 🔵 · ~43x ventas guía†)' },
        { value: '$2.313B', label: 'Ingresos T3 2026 (+96% anual ✔ · récord)' },
        { value: '47% / 62%', label: 'Margen operativo GAAP ✔ / Ajustado (sin SBC*)' },
        { value: '$2.918B', label: 'TCV contratos cerrados (+6% anual*)' }
      ],
      summary: 'Palantir entregó cifras operativas notables en T3 2026: ventas $2.313B (+96% YoY ✔), US Commercial +148% y margen operativo GAAP de 47%. Al 23-nov-2026 cerró en $159.36 (~$370B de capitalización básica; ~$410B† diluida). Aunque el múltiplo sobre ventas guiadas 2026 ($8.53B) se comprimió desde ~61x (RBC, 2-nov) hacia ~43–48x† (23-nov), sigue exigiendo crecimiento casi perfecto frente a un TCV creciendo solo +6%.',
      chartTitle: 'Palantir T3 2025 vs T3 2026 (millones de USD · Exhibit 99.1 SEC ✔)',
      chartSeries: [
        { label: 'Ingresos T3-25', value: 1181, display: '$1.18B' },
        { label: 'Ingresos T3-26', value: 2313, display: '$2.31B', highlight: true },
        { label: 'EBIT GAAP T3-25', value: 393, display: '$393M' },
        { label: 'EBIT GAAP T3-26', value: 1085, display: '$1.08B', highlight: true },
        { label: 'Net Income T3-25', value: 476, display: '$476M' },
        { label: 'Net Income T3-26', value: 1128, display: '$1.13B', highlight: true }
      ],
      annualHeaders: ['Concepto (8-K SEC ✔)', 'T3 2025', 'T3 2026', 'Var. T3', '9m 2025', '9m 2026'],
      annualRows: [
        ['Ingresos ($M)', '1,181.1', '2,313.4', '+95.9%†', '3,068.6', '5,881.5'],
        ['Utilidad bruta ($M)', '973.8', '1,930.1', '+98.2%†', '2,495.4', '4,985.5'],
        ['Utilidad operativa GAAP ($M)', '393.3', '1,084.8', '+175.9%†', '838.6', '2,750.8'],
        ['Compensación en acciones (SBC)', '172.3', '318.9', '+85.1%†', '487.6', '785.7'],
        ['Utilidad neta común ($M)', '475.6', '1,128.0', '+137.2%†', '1,016.4', '3,060.4'],
        ['BPA diluido GAAP / Ajustado', '$0.18 / —', '$0.44 / $0.44', '+144.4%†', '$0.40', '$1.19']
      ],
      tables: {
        t1: [
          ['Precio (cierre 23-nov-2026)', '$159.36', 'amber', '🟡 Alta volatilidad*', 'Rebotó +11.1%† desde $143.49 (20-nov) tras corrección tech de noviembre.'],
          ['Market cap (23-nov-2026)', '≈ $370B (~$410B† dil.)', 'blue', '🔵 Mega-cap (>$200B)', 'Equivale a ~43x† ventas guiadas 2026 ($8.53B); era ~61x el 2-nov (RBC).'],
          ['P/E trailing (ref. / 23-nov)', '>90x† (2-nov: ~261x RBC)', 'red', '🚩 Alerta (>40x)', 'Incluso anualizando BPA T3 ($0.44×4 = $1.76) da ~90.5x†; muy por encima del umbral 40x.'],
          ['P/E forward / Ventas', '~43x† ventas 2026', 'red', '🚩 Valuación extrema', 'Exige años de hipercrecimiento sin desaceleración.'],
          ['PEG', 'no disponible', 'neutral', '⚪ Sin consenso 5a', 'No provisto en fuente primaria.'],
          ['Beta (5 años, nov-2026)', '~1.65 ⚠', 'red', '🚩 Alta volatilidad (>1.5)', 'Rango Finviz/UCapital nov-2026: 1.60–1.70.'],
          ['Altman Z-Score', '128*', 'green', '✅ Artefacto (>3)*', 'Artefacto extremo*: cero deuda financiera tradicional + capitalización gigante.'],
          ['Deuda / Capital total', '0.0%† (sin deuda bancaria)', 'green', '✅ Cumple (<30%)', 'Balance 30-sep-26: $0 deuda financiera; $10.56B† en caja y valores ✔.'],
          ['Cobertura de intereses', 'Ingreso neto (+$88.9M T3)*', 'green', '✅ Caja neta*', 'Gana $88.9M en intereses en T3; sin deuda financiera ✔.'],
          ['Guía ingresos FY26', '$8.530–$8.534B (+91%)', 'blue', '🔵 Guía elevada (+91%)', 'Aumentada el 2-nov-2026 ✔; vigilar contraste con TCV (+6%*).']
        ],
        t2: [
          ['EBIT margin', '46.9%† GAAP (62% aj.*)', 'blue', '🔵 Excelente (>20%)', 'Brecha de 15 pts proviene de $318.9M de stock-based compensation (SBC) ✔.'],
          ['ROE', 'no disponible (8-K solo 9m)', 'neutral', '⚪ Solo 9m en 8-K', 'El 8-K cubre 9 meses (no 12m). Patrimonio común: $11.23B al 30-sep-26 ✔.'],
          ['ROA', 'no disponible (8-K solo 9m)', 'neutral', '⚪ Solo 9m en 8-K', 'Activos totales $13.41B al 30-sep-26 ✔.']
        ],
        t3: [
          ['EPS growth YoY (T3)', '+144%† GAAP', 'green', '✅ Cumple (>20%)', '$0.44 vs $0.18 en T3 2025 ✔.'],
          ['Revenue CAGR 5 años (ref.*)', 'Guía FY26 +91% (TCV +6%*)', 'amber', '🟡 Divergencia TCV*', 'Ventas actuales +96% ✔, pero contratos cerrados (TCV) solo +6% anual*.']
        ]
      },
      expectedVsReported: [
        ['Ingresos T3 2026', '~$2.18B', '$2.313B (+96%) ✔', 'Superó (+6.1%†)'],
        ['Margen operativo GAAP', '—', '47% ($1.085B) ✔', 'Ajustado: 62% (excluye SBC*)'],
        ['TCV (contratos cerrados)', 'Ritmo previo muy alto', '$2.918B (+6% YoY) ✔', 'Señal de alerta*: ventas +96% vs TCV +6%'],
        ['Margen FCF ajustado', '63% previo', '53% ($1.216B) ✔', 'Compresión de −10 pts']
      ],
      miniAnalysis: {
        cumple: 'Balance blindado ($10.4B en caja/Treasuries, 0% deuda financiera), margen operativo GAAP 47%, ingresos +96% y US Commercial +148%.',
        noCumple: 'Valuación extrema (>90x† BPA anualizado / ~43x† ventas 2026 🚩), desaceleración en TCV (+6%) y compresión del margen FCF ajustado (63%→53%).',
        matices: 'Z-Score de 128 es artefacto*; brecha GAAP (47%) vs ajustado (62%) son $318.9M trimestrales de SBC; vigilar TCV frente a ingresos.',
        whyFell: 'Con múltiplos extremos, la menor señal de desaceleración en contratos nuevos (TCV +6%) o caja provocó fuerte corrección en noviembre.'
      },
      whatMustBeTrue: 'A $159.36 (~$370B–$410B† al 23-nov-2026), tendría que cumplirse que Palantir sostenga tasas muy altas de crecimiento durante años, reactive la firma de contratos (TCV) en línea con sus ingresos, controle la dilución por SBC ($786M en 9m) y escale fuera de EE. UU. No es precio objetivo ni recomendación.',
      news: [
        'Cierre 23-nov-2026 ($159.36): rebote de +11.1%† tras tocar $143.49 el 20-nov en la corrección de software IA.',
        'Hito comercial EE. UU. (2-nov-2026): US Commercial ($984M, +148%) superó por primera vez a US Government ($953M, +96%).',
        'Guía FY26 elevada a $8.530–$8.534B (+91%) y FCF ajustado a $4.8–$5.0B.'
      ],
      verification: [
        ['✔', 'Ingresos ($2,313.4M), EBIT GAAP ($1,084.8M), TCV ($2,918M), SBC ($318.9M) y balance', 'Verificados en Palantir Form 8-K Exhibit 99.1 (2-nov-2026, SEC EDGAR).'],
        ['✔', 'Cierre 23-nov-2026 ($159.36 · ~$370B)', 'Actualizado vía Macrotrends / Investing.com (23-nov-2026).'],
        ['⚠', 'Beta 5a (~1.65) y referencia previa RBC (~261x P/E al 2-nov)', 'Rango entre plataformas y fecha previa de reporte.']
      ],
      sources: 'Palantir Technologies Form 8-K Exhibit 99.1 (Q3 2026, 2-nov-2026, SEC EDGAR); cierre 23-nov-2026 (Macrotrends / Investing.com); RBC (2-nov).'
    },

    {
      id: 'META',
      name: 'Meta Platforms Inc.',
      sector: 'BigTech e internet',
      dateLabel: 'Cierre actualizado 23-nov-2026 · Último reporte: T3 2026 (22-oct-2026)',
      snapshotNote: 'Foto actualizada al 23-nov-2026 (base contable T3 2026). No se actualiza sola.',
      kpis: [
        { value: '$597.60', label: 'Precio cierre 23-nov-2026 (20-nov: $560.84 · +6.6%†)' },
        { value: '≈ $1.50T', label: 'Capitalización 23-nov-2026 (Mega-cap 🔵)' },
        { value: '$64.6B', label: 'Ingresos T3 2026 (+26% anual)' },
        { value: '20.1%*', label: 'Margen operativo GAAP (≈35% sin cargo legal $9.89B*)' },
        { value: '−$2.1B', label: 'Flujo de caja libre T3 (capex T3: $34.9B)' }
      ],
      summary: 'Meta reportó ingresos sólidos de $64.6B (+26%) el 22-oct-2026, pero cayó −7.0% ⚠ ante un capex trimestral de $34.9B que volvió negativo el FCF (−$2.1B), un cargo legal de $9.89B (que bajó el margen operativo de ~35% a 20.1%) y una comparación fiscal anómala ($18.95B el año previo). Al 23-nov-2026 cerró en $597.60 (~$1.50T), cotizando cerca de ~19–20x utilidades trailing ⚠.',
      chartTitle: 'Meta T3 2026: Impacto del cargo legal y del Capex IA (22-oct-2026)',
      chartSeries: [
        { label: 'Ingresos T3', value: 64.6, display: '$64.6B' },
        { label: 'Capex T3', value: 34.9, display: '$34.9B', highlight: true },
        { label: 'Cargo legal*', value: 9.89, display: '$9.89B' },
        { label: 'FCF T3', value: -2.1, display: '−$2.1B' }
      ],
      annualHeaders: ['Concepto T3 2026 (22-oct) + Cierre 23-nov', 'Cifra', 'Lectura analítica'],
      annualRows: [
        ['Precio / Capitalización (23-nov-2026)', '$597.60 / ~$1.50T', 'Rebote +6.6%† desde $560.84 (20-nov) · Mega-cap 🔵'],
        ['Ingresos T3', '$64.6B (+26%)', 'Motor publicitario sigue creciendo con fuerza'],
        ['Margen operativo reportado / limpio', '20.1%* / ≈35%*', 'Cargo legal único de $9.89B restó ~15 pts'],
        ['BPA reportado T3', '$3.83 ⚠', 'Comparado vs año previo con impuesto único de $18.95B*'],
        ['Capex T3', '$34.9B', '54.0%† de las ventas trimestrales en infraestructura IA'],
        ['Flujo de caja libre T3', '−$2.1B', 'El gasto en infraestructura superó la caja operativa']
      ],
      tables: {
        t1: [
          ['Precio (cierre 23-nov-2026)', '$597.60', 'amber', '🟡 Corrección vs dic-25*', '−9.6%† vs cierre 2025 ($661.42); rebotó desde $560.84 (20-nov).'],
          ['Market cap (23-nov-2026)', '≈ $1.50T', 'blue', '🔵 Mega-cap (>$200B)', 'Investing.com / Finviz / Robinhood (rango $1.50–$1.53T, 23-nov-2026).'],
          ['P/E trailing (nov-2026)', '~19–20x ⚠*', 'green', '✅ Cumple (<30x)*', 'Finviz / Macrotrends (~18.8–20.4x); distorsionado por cargo legal ($9.89B) e impuesto previo ($18.95B)*.'],
          ['P/E forward', 'no disponible', 'neutral', '⚪ Verificar en 10-Q', 'Consenso post-T3 pendiente de verificación con dos fuentes.'],
          ['PEG', 'no disponible', 'neutral', '⚪ Distorsionado*', 'Partidas fiscales y legales distorsionan el crecimiento de BPA GAAP.'],
          ['Beta (5 años, nov-2026)', '~1.16 ⚠', 'amber', '🟡 Moderada (1.0–1.5)', 'Rango plataformas nov-2026: 1.08–1.25.'],
          ['Altman Z-Score', 'no disponible', 'neutral', '⚪ Verificar en 10-Q', 'No provisto en este corte.'],
          ['Deuda / Capital total', 'no disponible', 'neutral', '⚪ Verificar en 10-Q', 'No provisto en este corte.'],
          ['Cobertura de intereses', 'no disponible', 'neutral', '⚪ Verificar en 10-Q', 'No provisto en este corte.'],
          ['EPS forecast (consenso T3)', '$3.57 ⚠ vs $3.83 ⚠', 'amber', '🟡 Discrepancia ⚠', 'Discrepancia sin resolver ⚠ sobre base comparable GAAP vs ajustado.']
        ],
        t2: [
          ['EBIT margin', '20.1%* (≈35% limpio*)', 'blue', '🔵 Excelente (>20%)', 'Incluso con el cargo legal de $9.89B se sostuvo >20%; limpio ronda ~35%*.'],
          ['ROE', 'no disponible', 'neutral', '⚪ Verificar en 10-Q', 'No provisto en el proyecto.'],
          ['ROA', 'no disponible', 'neutral', '⚪ Verificar en 10-Q', 'No provisto en el proyecto.']
        ],
        t3: [
          ['EPS growth YoY', 'distorsionado*', 'amber', '🟡 Base fiscal anómala*', 'El año comparable tuvo impuesto extraordinario de $18.95B*.'],
          ['Crecimiento ingresos YoY (ref.*)', '+26% (T3 2026)', 'blue', '🔵 Excelente (>15%)', 'Sin consenso 5a; semáforo sobre expansión real T3 (+26% YoY).']
        ]
      },
      expectedVsReported: [
        ['Ingresos T3 2026', 'Crecimiento robusto', '$64.6B (+26%)', 'Sólido en publicidad'],
        ['BPA T3 vs consenso', '$3.57 ⚠', '$3.83 ⚠', 'Discrepancia GAAP vs ajustado sin resolver ⚠'],
        ['Margen operativo', '≈35% recurrente', '20.1% GAAP*', 'Cargo legal de $9.89B restó ~15 pts'],
        ['Flujo de caja libre', 'Positivo históricamente', '−$2.1B', 'Capex T3 escaló a $34.9B']
      ],
      miniAnalysis: {
        cumple: 'Ingresos +26% sobre escala masiva ($64.6B), margen subyacente ≈35% y múltiplo trailing cercano a ~19–20x ⚠ (23-nov).',
        noCumple: 'Flujo de caja libre negativo (−$2.1B) absorbido por $34.9B de capex trimestral (54%† de ventas).',
        matices: 'Cargo legal de $9.89B maquilla a la baja el margen GAAP (20.1%); año comparable tuvo impuesto único de $18.95B; discrepancia sin resolver ⚠ en BPA $3.83 vs consenso $3.57.',
        whyFell: 'Castigo sectorial al capex IA (22-oct −7.0% ⚠ y 20-nov a $560.84) al exigir retorno visible antes de premiar más gasto.'
      },
      whatMustBeTrue: 'A $597.60 (~$1.50T al 23-nov-2026), para que el capex en IA ($34.9B solo en T3) genere valor duradero tendría que cumplirse que eleve la monetización publicitaria o cree nuevas líneas rentables por encima del costo de capital, devolviendo el FCF a terreno positivo. No es precio objetivo ni recomendación.',
      news: [
        'Cierre 23-nov-2026 ($597.60 · ~$1.50T): rebote de +6.6%† tras caer a $560.84 el 20-nov.',
        'Cargo legal de $9.89B en T3: redujo margen operativo GAAP de ~35% a 20.1%.',
        'Discrepancia de consenso ($3.57 vs $3.83 ⚠): caso escuela sobre verificar bases GAAP y ajustadas con dos fuentes.'
      ],
      verification: [
        ['✔', 'Ingresos $64.6B (+26%), margen 20.1%, cargo legal $9.89B, capex $34.9B, FCF −$2.1B', 'Cifras congeladas del proyecto (T3, 22-oct-2026).'],
        ['✔', 'Cierre 23-nov-2026 ($597.60 · ~$1.50T)', 'Actualizado vía Investing.com / Finviz (23-nov-2026).'],
        ['⚠', 'P/E trailing (~19–20x), Beta (~1.16) y BPA $3.83 vs consenso $3.57', 'Pendientes de cruce completo contra 10-Q oficial; marcados ⚠ explícitamente.']
      ],
      sources: 'Notas congeladas Meta T3 2026 (22-oct-2026); cierre y múltiplos 23-nov-2026 (Investing.com / Finviz / Macrotrends).'
    }
  ];

  /* ------------------------------------------------------------------------
     ATLAS DEL PROYECTO (actualizado al 23-nov-2026 en empresas verificadas)
     ------------------------------------------------------------------------ */
  var ATLAS_ACTIVE = [
    { ticker: 'MU', name: 'Micron Technology', sector: 'Memoria y almacenamiento', date: '23-nov-2026', metric: '$705.60 · P/E 9.5x† · Fwd 4.6x† · FCF $59.0B† · Beta 2.40 🚩', finding: 'Pico de ciclo de memoria (FY23 perdió $5.8B; a utilidades FY25 P/E sería ~94x†). Cuentas por cobrar ×3.9†.', mark: '✔', hasFiche: true },
    { ticker: 'WDC', name: 'Western Digital', sector: 'Memoria y almacenamiento', date: '23-nov-2026', metric: '$297.25 · Cap ~$111B · Ingresos +55% · ROE 131%*→~78% · Beta ~2.32 🚩', finding: 'Ganancias ligadas a Sandisk inflan P/E GAAP (~10–13.8x* vs ~30x aj.) y ROE.', mark: '✖', hasFiche: true },
    { ticker: 'SNDK', name: 'Sandisk Corp.', sector: 'Memoria y almacenamiento', date: '23-nov-2026', metric: '$92.88 (post-split 8:1) · Cap ~$105.7B ✅ · Q1 $11.0B (+378% ✔) · Bruto 85.0% 🔵', finding: 'Split 8:1 efectivo 19–20 nov; pese a subir guía ($12.2–$12.6B) tuvo caída ~−9%⚠ por pico de ciclo.', mark: '✔', hasFiche: false },
    { ticker: 'SK Hynix', name: 'SK hynix Inc.', sector: 'Memoria y almacenamiento', date: 'Oct–nov 2026', metric: 'P/E forward 4–10x · PEG ≈ 0* 🟡', finding: 'Artefacto clásico de pico de ciclo de memoria: crecimiento explosivo desde base baja rompe el PEG*.', mark: '⚠', hasFiche: false },
    { ticker: 'NVDA', name: 'NVIDIA Corp.', sector: 'Lógica y diseño', date: '23-nov-2026', metric: '$165.05 · Cap ~$4.00T 🔵 · Q3 $115.8B (+103% ✔) · Z 34.85* · Beta ~2.35 🚩', finding: 'Rebotó desde $125.53 (20-nov) el 23-nov; Z-Score extremo es artefacto*; guía Q4 $130B ± 3% ✔.', mark: '✔', hasFiche: false },
    { ticker: 'NVTS', name: 'Navitas Semiconductor', sector: 'Lógica y diseño', date: 'Corte previo 2026', metric: 'Altman Z-Score 48* 🟡', finding: 'Museo de Trampas: Z-Score >15–20 distorsionado por deuda casi nula + capitalización.', mark: '⚠', hasFiche: false },
    { ticker: 'HIMX', name: 'Himax Technologies', sector: 'Lógica y diseño', date: 'Corte previo 2026', metric: 'PEG inservible* 🟡', finding: 'Crecimiento negativo o pérdidas inutilizan el cálculo del PEG.', mark: '⚠', hasFiche: false },
    { ticker: 'STM', name: 'STMicroelectronics', sector: 'Lógica y diseño', date: 'Corte previo 2026', metric: 'PEG 27.28 🚩', finding: 'Ejemplo de PEG genuinamente alto (no un mero error de fórmula).', mark: '⚠', hasFiche: false },
    { ticker: 'KLAC', name: 'KLA Corp.', sector: 'Equipos y materiales', date: 'Corte previo 2026', metric: 'ROE ~95%* 🔵', finding: 'ROE amplificado por recompras sostenidas que achican el patrimonio contable*.', mark: '⚠', hasFiche: false },
    { ticker: 'AEHR', name: 'Aehr Test Systems', sector: 'Equipos y materiales', date: 'Corte previo 2026', metric: 'Precio +1,060% vs Ingresos −15% 🚩', finding: 'Divergencia extrema entre narrativa/precio y fundamentales operativos.', mark: '⚠', hasFiche: false },
    { ticker: 'TER', name: 'Teradyne Inc.', sector: 'Equipos y materiales', date: 'Corte previo 2026', metric: 'Precio +268% vs Utilidad +2% 🚩', finding: 'Expansión de múltiplo muy por delante del crecimiento real de utilidades.', mark: '⚠', hasFiche: false },
    { ticker: 'PLTR', name: 'Palantir Technologies', sector: 'Infraestructura y software de IA', date: '23-nov-2026', metric: '$159.36 · Cap ~$370B 🔵 · Ventas +96% ✔ · TCV +6%* · Z 128* · Beta ~1.65 🚩', finding: 'Valuación extrema (>90x† BPA anualiz. / ~43x† ventas 2026) con TCV +6% y margen FCF 63%→53%.', mark: '✔', hasFiche: true },
    { ticker: 'APP', name: 'AppLovin Corp.', sector: 'Infraestructura y software de IA', date: 'Corte previo 2026', metric: 'ROE ~204%* 🔵', finding: 'Ejemplo de ROE inflado por recompras agresivas y apalancamiento del patrimonio*.', mark: '⚠', hasFiche: false },
    { ticker: 'GOOG', name: 'Alphabet Inc.', sector: 'BigTech e internet', date: '23-nov-2026', metric: '$279.53 · P/E 14.6x†* · FCF −$9.1B · P/FCF ~164–174x · Beta 1.21 🟡', finding: 'Ingreso no operativo ($127.5B) > EBIT ($121.0B†) en 9m 2026. Capex $51.4B en T3.', mark: '✔', hasFiche: true },
    { ticker: 'AAPL', name: 'Apple Inc.', sector: 'BigTech e internet', date: '23-nov-2026', metric: '$349.83 · Cap ~$5.08T 🔵 · P/E 39.0x† 🟡 · ROE 142%†* · D/C 41.7%†* · Beta ~1.10 🟡', finding: 'Deuda/Cap amarilla pero con ~$57B† de caja neta. Guía margen bruto 45–46% por costos de memoria.', mark: '✔', hasFiche: true },
    { ticker: 'META', name: 'Meta Platforms', sector: 'BigTech e internet', date: '23-nov-2026', metric: '$597.60 · Cap ~$1.50T 🔵 · P/E ~19–20x⚠ · EBIT 20.1%* · FCF −$2.1B · Beta ~1.16 🟡', finding: 'Cargo legal $9.89B bajó EBIT de ~35% a 20.1%; discrepancia BPA $3.83 vs consenso $3.57 ⚠.', mark: '⚠', hasFiche: true },
    { ticker: 'ROKU', name: 'Roku Inc.', sector: 'BigTech e internet', date: 'Corte previo 2026', metric: 'PEG 174.73* 🟡', finding: 'Artefacto matemático en PEG por base de crecimiento diminuta.', mark: '⚠', hasFiche: false },
    { ticker: 'SPOT', name: 'Spotify Technology', sector: 'BigTech e internet', date: 'Corte previo 2026', metric: 'Precio −25% con balance sano 🟡', finding: 'Ejemplo de divergencia temporal entre caída de cotización y salud del balance.', mark: '⚠', hasFiche: false },
    { ticker: 'UBER', name: 'Uber Technologies', sector: 'BigTech e internet', date: 'Corte previo 2026', metric: 'Precio −31% por narrativa de robotaxis 🟡', finding: 'Ilustra cómo el miedo a disrupción futura comprime el múltiplo antes de verse en ventas.', mark: '⚠', hasFiche: false },
    { ticker: 'RKLB', name: 'Rocket Lab', sector: 'Aeroespacial y defensa', date: 'Corte previo 2026', metric: 'Altman Z-Score 32* 🟡', finding: 'Z-Score extremo (>15–20) dominado por relación capitalización/pasivo*.', mark: '⚠', hasFiche: false },
    { ticker: 'OSCR', name: 'Oscar Health', sector: 'Otros', date: 'Corte previo 2026', metric: 'Altman Z-Score: no aplica* 🟡', finding: 'Aseguradora: el modelo Altman Z-Score no aplica a bancos ni aseguradoras*.', mark: '⚠', hasFiche: false },
    { ticker: 'PPLI', name: 'PPLI (caso Z bajo)', sector: 'Otros', date: 'Corte previo 2026', metric: 'Altman Z-Score 1.19 🚩', finding: 'Caso real de Altman Z-Score bajo (≤3) donde la alerta sí requiere escrutinio real de solvencia.', mark: '⚠', hasFiche: false }
  ];

  var ATLAS_ARCHIVED = [
    { ticker: 'SMCI', status: 'Historial, sin refrescar', note: 'Sin métricas actualizadas en este corte congelado.' },
    { ticker: 'NBIS', status: 'Historial, sin refrescar', note: 'Sin métricas actualizadas en este corte congelado.' },
    { ticker: 'AAOI', status: 'Historial, sin refrescar', note: 'Sin métricas actualizadas en este corte congelado.' },
    { ticker: 'JKS', status: 'Historial, sin refrescar', note: 'Sin métricas actualizadas en este corte congelado.' },
    { ticker: 'ABOS', status: 'Historial, sin refrescar', note: 'Sin métricas actualizadas en este corte congelado.' },
    { ticker: 'ACON', status: 'Historial, sin refrescar', note: 'Sin métricas actualizadas en este corte congelado.' },
    { ticker: '8058.T', status: 'Historial, sin refrescar', note: 'Sin métricas actualizadas en este corte congelado.' },
    { ticker: 'SPCX', status: 'Historial, sin refrescar', note: 'Sin métricas actualizadas en este corte congelado.' }
  ];

  global.FundamentaCases = {
    cases: CASES,
    atlasActive: ATLAS_ACTIVE,
    atlasArchived: ATLAS_ARCHIVED
  };
})(window);

/* ==========================================================================
   FUNDAMENTA · Datos Interactivos para Unidades 1–4 y Radiografía
   ========================================================================== */
(function (global) {
  'use strict';

  /* ---------------- UNIDAD 1: 6 Categorías (Lynch) + 12 Empresas ---------------- */
  var LYNCH_CATEGORIES = [
    { id: 'bajo', name: 'Bajo crecimiento', expect: 'Crecimiento cercano al PIB (2–5%) y dividendos constantes.', mistake: 'Pagar múltiplos de alto crecimiento o esperar que duplique rápido.', example: 'Eléctrica regulada o telefónica madura.' },
    { id: 'estable', name: 'Estables (Stalwarts)', expect: 'Crecimiento sólido de ~10–12% anual y buena defensa en desaceleraciones.', mistake: 'Mantenerlas cuando su P/E sube muy por encima de su historia sin revisar expectativas.', example: 'Gigante de consumo masivo o tecnológica con ingresos recurrentes consolidados.' },
    { id: 'alto', name: 'Alto crecimiento', expect: 'Expansión >20% anual replicando un formato exitoso con balance sano.', mistake: 'Ignorar señales de saturación (como Sensormatic) o deuda excesiva.', example: 'Cadena regional exitosa con espacio para multiplicarse o software en rápida adopción.' },
    { id: 'ciclica', name: 'Cíclicas', expect: 'Ventas y utilidades oscilan fuerte con precios de materias primas o capacidad de industria.', mistake: 'Comprarlas porque su P/E se ve bajísimo (4–11x) justo en el pico del ciclo.', example: 'Fabricantes de memoria (Micron, Sandisk), automotrices, aerolíneas.' },
    { id: 'recuperable', name: 'Recuperables (Turnarounds)', expect: 'Empresas golpeadas que reestructuran deuda/costos para evitar quiebra y volver a ser rentables.', mistake: 'Entrar sin verificar si la caja alcanza para sobrevivir la reestructura.', example: 'Minorista o industrial tras cambio de gerencia y venta de divisiones deficitarias.' },
    { id: 'oculto', name: 'Activos ocultos', expect: 'Poseen terrenos, efectivo, patentes o participaciones que valen casi toda la empresa.', mistake: 'Desesperarse si no hay catalizador o confundir valor contable inflado con valor real.', example: 'Empresa con inmuebles históricos en libros o inventario de metales preciosos subvaluado.' }
  ];

  var CLASSIFIER_ITEMS = [
    { id: 'c1', text: 'Compañía eléctrica regional que crece 3% al año, opera bajo tarifas reguladas y reparte 65% de su utilidad en dividendos.', cat: 'bajo', why: 'Negocio maduro, baja expansión y retorno apoyado en dividendo.' },
    { id: 'c2', text: 'Fabricante de chips DRAM/NAND cuyas ventas subieron +256% en un año tras caer −49.5% tres años antes.', cat: 'ciclica', why: 'Oscilación extrema ligada a precios de memoria y ciclos de oferta/demanda (patrón tipo Micron).' },
    { id: 'c3', text: 'Cadena de cafeterías con 120 sucursales muy rentables en 4 estados, cero deuda y crecimiento de ventas de +28% anual.', cat: 'alto', why: 'Modelo probado con amplia pista geográfica y crecimiento >20%.' },
    { id: 'c4', text: 'Multinacional de bebidas y alimentos presente en 150 países que crece utilidades 10% anual con gran estabilidad.', cat: 'estable', why: 'Compañía grande, reconocida y resistente con crecimiento moderado constante.' },
    { id: 'c5', text: 'Aerolínea que perdió dinero dos años por deuda alta, vendió aviones viejos, renegoció bonos y acaba de volver a flujo positivo.', cat: 'recuperable', why: 'Tesis centrada en supervivencia financiera y restauración de rentabilidad.' },
    { id: 'c6', text: 'Ferroviaria antigua cuyos terrenos urbanos céntricos valen en mercado más que toda su capitalización bursátil.', cat: 'oculto', why: 'El valor principal reside en bienes reales subvaluados en balance.' },
    { id: 'c7', text: 'Fabricante automotriz cuyas ganancias se triplican cuando las tasas bajan y se desploman en recesiones.', cat: 'ciclica', why: 'Demanda de bienes duraderos atada al ciclo económico y crédito.' },
    { id: 'c8', text: 'Empresa de telecomunicaciones con 90% del mercado ya cubierto, ventas +2.5% anual y flujo enfocado en dividendo.', cat: 'bajo', why: 'Mercado saturado con expansión mínima y perfil defensivo de dividendo.' },
    { id: 'c9', text: 'Plataforma de software empresarial que crece +45% anual expandiendo módulos dentro de clientes existentes con balance sin deuda.', cat: 'alto', why: 'Crecimiento acelerado >20% con economía unitaria fuerte.' },
    { id: 'c10', text: 'Minorista que cometió errores de expansión, cerró 30% de tiendas no rentables y redujo inventario a la mitad para sanear caja.', cat: 'recuperable', why: 'Reestructura operativa clara buscando salir de zona de peligro.' },
    { id: 'c11', text: 'Conglomerado industrial con $18 por acción en caja neta y participaciones en filiales cotizadas mientras su acción cotiza en $22.', cat: 'oculto', why: 'El efectivo y participaciones ocultas respaldan casi todo el precio.' },
    { id: 'c12', text: 'Gigante de tecnología y servicios con base instalada global leal que crece ventas entre 10% y 15% anual con fuerte generación de caja.', cat: 'estable', why: 'Negocio consolidado de gran escala con crecimiento constante de doble dígito moderado.' }
  ];

  /* ---------------- UNIDAD 2: 12 Puntos Calientes del Estado de Resultados ---------------- */
  var INCOME_HOTSPOTS = [
    { id: 'h1', line: '1. Ingresos y mezcla de segmentos', value: '$127.6B (+25%)', subtotal: false, badge: 'Punto #1 y #3', what: 'Compara contra consenso (sorpresa) y abre el desglose por segmento.', real: 'GOOG (T3 2026, 28-oct): ventas +25% con Cloud +103% ($30.7B), pero Search desaceleró de +16.8% en T2 a +12.0% ✔. El mercado reacciona a la sorpresa, no al número absoluto.' },
    { id: 'h2', line: '2. (−) Costo de ventas → Margen bruto', value: '47.9%* (guía 45–46%)', subtotal: false, badge: 'Punto #4 y #9', what: 'Mide cuánto cuesta producir cada dólar vendido y detecta efectos puntuales o inflación de componentes.', real: 'AAPL (T4 FY26, 2-nov): margen bruto de 47.9% incluyó ~1 pt y $0.05 de BPA por reembolsos únicos de aranceles ✔; la guía de diciembre bajó a 45–46% (vs ~47% esperado) por costos de memoria «sin precedentes».' },
    { id: 'h3', line: '3. (=) Utilidad bruta', value: '$54.8B (AAPL T4)', subtotal: true, badge: 'Base operativa', what: 'Dinero disponible tras producción directa para pagar ingeniería, ventas, administración y generar utilidad.', real: 'Si la utilidad bruta crece más rápido que ventas, hay apalancamiento; si se estrecha, revisa insumos o descuentos.' },
    { id: 'h4', line: '4. (−) Gastos operativos (R&D, SG&A, cargos legales)', value: 'Cargo legal $9.89B*', subtotal: false, badge: 'Punto #8 (únicos)', what: 'Incluye I+D, administración, compensación en acciones (SBC) y multas/cargos extraordinarios.', real: 'META (T3 2026, 22-oct): un cargo legal único de $9.89B desplomó el margen operativo GAAP de ~35% a 20.1%*. PLTR: $318.9M trimestrales de SBC explican la brecha entre 47% GAAP y 62% ajustado ✔.' },
    { id: 'h5', line: '5. (=) UTILIDAD OPERATIVA (EBIT)', value: '33.3% (GOOG 12m)', subtotal: true, badge: 'Punto #5 · Lectura limpia', what: 'La línea reina para evaluar el negocio central: excluye inversiones ajenas, intereses e impuestos.', real: 'GOOG (12m a sep-26): EBIT margin 33.3% ✔. Te protege de creer que el margen neto de ~50% (inflado por inversiones) proviene del buscador o la nube.' },
    { id: 'h6', line: '6. (+/−) Ingresos / gastos no operativos', value: '+$127.5B (GOOG 9m*)', subtotal: false, badge: 'Punto #7 · Trampa', what: 'Revaluaciones de acciones de otras empresas, venta de filiales e intereses.', real: 'GOOG (9m 2026): ingreso no operativo $127.5B > utilidad operativa $121.0B† (por eso P/E 14.5x engaña). WDC: P/E GAAP ~13.8x vs ~30x ajustado por ganancias de Sandisk.' },
    { id: 'h7', line: '7. (−) Impuestos sobre la renta', value: 'Base −$18.95B (META*)', subtotal: false, badge: 'Punto #8 · Fiscal', what: 'Tasas efectivas anómalas o créditos fiscales distorsionan el crecimiento interanual de utilidad neta.', real: 'META (T3 2026): BPA de $3.83 comparado contra un año previo distorsionado por un cargo fiscal de $18.95B*.' },
    { id: 'h8', line: '8. (=) Utilidad neta y BPA (GAAP vs. Ajustado)', value: '$2.12 GAAP vs ~$2.67†', subtotal: true, badge: 'Punto #6 · Peras/manzanas', what: 'Compara siempre bases homogéneas: GAAP con GAAP o ajustado con consenso ajustado.', real: 'GOOG T3: BPA GAAP $2.12 incluyó pérdida de inversiones de ~$0.55; el comparable era ~$2.67† vs consenso ~$3.02 (−12%, no −30% como dijeron titulares ✖).' },
    { id: 'h9', line: '9. (÷) Número de acciones (Recompras vs. Dilución)', value: '−$86.4B / +$62B†', subtotal: false, badge: 'Punto #10', what: 'Recomprar acciones eleva el BPA sin vender más; emitir acciones diluye tu participación.', real: 'AAPL recompró $86.4B en FY26 ✔; GOOG emitió ~$62B netos en acciones (jun–sep 2026)† para financiar infraestructura IA.' },
    { id: 'h10', line: '10. Flujo de caja libre (FCF = Flujo op. − Capex)', value: '−$9.1B (GOOG T3)', subtotal: false, badge: 'Punto #11', what: 'Muestra si las utilidades contables se convierten en efectivo libre después del capex.', real: 'GOOG T3: flujo operativo $42.3B − capex $51.4B = −$9.1B ✔. FCF 12m cayó de $73.3B (2025) a $19.7B (Precio/FCF ~174x vs 52x).' },
    { id: 'h11', line: '11. Señales del balance (Inventarios, CxC, Depósitos, Backlog)', value: 'CxC ×3.9† (MU)', subtotal: false, badge: 'Punto #12', what: 'Anticipan problemas o visibilidad antes de que aparezcan en el estado de resultados.', real: 'MU FY26: cuentas por cobrar de $36.2B (×3.9†) y $12.7B en depósitos estratégicos ✔; inventarios creciendo más rápido que ventas alertan sobre futuras rebajas.' },
    { id: 'h12', line: '12. Guía futura (Guidance)', value: 'Patrón 2026 ⚠', subtotal: false, badge: 'Punto #2 · El detonador', what: 'La expectativa del próximo trimestre pesa más que el resultado que acaba de cerrar.', real: 'Patrón 2026 (buen trimestre + guía cautelosa o dudas): AAPL −7.4%⚠ (julio), WDC −13% a −17.7%⚠ (agosto), META −7.0%⚠ (22-oct), GOOG −12.3%⚠ (29-oct), SNDK ~−9%⚠ pese a subir guía.' }
  ];

  var HISTORICAL_TIMELINE = [
    { era: '1972–1974', title: 'La era Nifty Fifty (McDonald\'s, Avon, Polaroid, EDS)', text: 'Grandes empresas llegaron a cotizar a 50x, 64x e incluso 500x utilidades. Lección (paráfrasis de Lynch): una empresa extraordinaria comprada al precio equivocado puede ser una pésima inversión durante años.' },
    { era: 'Años 70–80', title: 'Xerox: gran negocio golpeado por competencia y diversificación', text: 'Incluso un líder admirado vio destruirse su precio cuando llegaron competidores asiáticos y la gerencia distrajo capital hacia adquisiciones fuera de foco.' },
    { era: '1987', title: 'El Crash de octubre de 1987', text: 'El mercado cayó más de 20% en un solo día sin que las utilidades de los negocios desaparecieran esa mañana. Mostró la diferencia entre pánico de liquidez y deterioro fundamental.' },
    { era: 'Años 80–90', title: 'Sensormatic y Bildner\'s: saturación y clonación sin validar', text: 'Paráfrasis de Lynch: Sensormatic cayó de ~$42 a ~$6 cuando su nicho se saturó y el crecimiento se frenó; Bildner\'s fracasó por clonar un éxito local con deuda sin probar si funcionaba en otras plazas.' },
    { era: '1990–2001', title: 'Contabilidad creativa (Westinghouse, Enron) y crítica de Munger', text: 'Opciones sobre acciones sin registrar como gasto, «EBITDA» usado para esconder capex real (Munger lo cuestionaba con dureza), supuestos optimistas de pensiones, provisiones insuficientes (Westinghouse) y derivados opacos (Enron).' },
    { era: '1999–2000', title: 'Burbuja Puntocom', text: 'Empresas sin utilidades alcanzaban valuaciones gigantescas. Hacer la aritmética simple de qué utilidades exigiría multiplicar ×10 el market cap aterrizaba la euforia.' },
    { era: 'Octubre 2026', title: 'Castigo al capex en IA y tasas >5%', text: 'Contexto fechado (semana 12–16 oct y cierres oct–nov 2026): semiconductores −11.4%, bono del Tesoro a 10 años en ~5.1–5.3% y reacción severa del mercado contra empresas cuyo capex en IA vuelve negativo el FCF.' }
  ];

  var PROTOCOL_6 = [
    '1. Ingresos y crecimiento (YoY y secuencial) frente a lo esperado.',
    '2. Mezcla de segmentos: ¿crece el motor principal o solo una división pequeña?',
    '3. BPA (EPS) contra trimestre previo, año anterior y consenso — separando GAAP de ajustado.',
    '4. Margen bruto y margen operativo (la lectura limpia): detectar costos de insumos o cargos únicos.',
    '5. Flujo de caja libre (flujo op. − capex), recompras vs. emisión de acciones y balance.',
    '6. Guía futura (Guidance) y cierre obligado: «qué tendría que cumplirse» (nunca precio objetivo).'
  ];

  /* ---------------- RADIOGRAFÍA: 4 Trimestres Interactivos para el Lente ---------------- */
  var XRAY_CASES = [
    {
      id: 'xr-goog',
      title: 'Caso 1 · Hiperescalador con Cloud +103% que cayó −12.3%⚠',
      subtitle: 'Inspirado en datos congelados de Alphabet T3 2026 (28–30 oct 2026) · Uso educativo',
      reaction: 'Caída de −12.3%⚠ el día siguiente',
      culpritIdx: 5,
      lines: [
        { label: 'Ingresos totales', val: '$127.6B (+25% YoY)', note: 'Fuerte en total, pero Search desaceleró de +16.8% a +12.0%.' },
        { label: 'Google Cloud (segmento)', val: '$30.7B (+103% YoY)', note: 'Excelente tracción con $11.1B de utilidad operativa.' },
        { label: 'Utilidad operativa (EBIT)', val: '$40.6B† (31.8% margen)', note: 'La operación central sigue sana; esta línea NO causó el desplome.' },
        { label: 'Ingresos / pérdidas no operativas', val: '−$0.55/acción en T3*', note: 'Distorsionó el BPA GAAP ($2.12 vs ~$2.67† comparable), engañando a titulares.' },
        { label: 'Emisión neta de acciones (jun–sep)', val: '~$62B netos† (0 recompras)', note: 'Financiamiento dilutivo + deuda LP ×2.7 desde dic-25.' },
        { label: 'Flujo de caja libre (Op. $42.3B − Capex $51.4B)', val: '−$9.1B (FCF 12m: $19.7B)', note: 'DETONADOR PRINCIPAL: segundo trimestre con FCF negativo por capex IA de $51.4B y guía de mayor capex en 2027 (P/FCF ~174x).' }
      ]
    },
    {
      id: 'xr-aapl',
      title: 'Caso 2 · Récord anual superando consenso, pero con presión de guía',
      subtitle: 'Inspirado en datos congelados de Apple T4 FY26 (2-nov-2026) · Uso educativo',
      reaction: 'Presión de mercado tras guía (patrón similar al −7.4%⚠ de julio)',
      culpritIdx: 5,
      lines: [
        { label: 'Ingresos T4 FY26', val: '$114.5B (+11.7% ✔)', note: 'Superó consenso (~$113.4B) y cerró año récord de $478.8B.' },
        { label: 'Margen bruto reportado T4', val: '47.9%* (+~1 pt aranceles)', note: 'Incluye reembolsos únicos de aranceles; sin ellos sería ~46.9%†.' },
        { label: 'Utilidad operativa T4', val: '$35.6B (31.1%†)', note: 'Sólida y consistente; Servicios alcanzó máximo histórico.' },
        { label: 'BPA diluido T4', val: '$2.10* (vs ~$1.99 esp.)', note: 'Superó consenso, aunque $0.05 vinieron del reembolso puntual de aranceles.' },
        { label: 'Flujo de caja libre FY26', val: '$136.1B† ($102.1B devueltos)', note: 'Máquina de efectivo con ~$57B† de caja neta.' },
        { label: 'Guía margen bruto diciembre', val: '45%–46% (vs ~47% esperado)', note: 'DETONADOR PRINCIPAL: costos de memoria «sin precedentes» comprimen el margen guiado con un P/E exigente de 37.7x 🟡.' }
      ]
    },
    {
      id: 'xr-meta',
      title: 'Caso 3 · Ingresos +26%, pero margen operativo cae a 20.1% y FCF negativo',
      subtitle: 'Inspirado en datos congelados de Meta T3 2026 (22-oct-2026) · Uso educativo',
      reaction: 'Caída de −7.0%⚠ el 22-oct-2026',
      culpritIdx: 4,
      lines: [
        { label: 'Ingresos T3 2026', val: '$64.6B (+26% YoY)', note: 'Crecimiento publicitario sólido; no fue el problema.' },
        { label: 'Cargo legal extraordinario', val: '−$9.89B*', note: 'Golpe único que bajó el margen operativo aparente de ~35% a 20.1%.' },
        { label: 'Utilidad operativa reportada', val: '20.1% GAAP (≈35% limpio*)', note: 'Al quitar el cargo legal el negocio central sigue muy rentable.' },
        { label: 'BPA T3 vs consenso', val: '$3.83 vs $3.57 ⚠', note: 'Comparado contra un año con impuesto anómalo de $18.95B; discrepancia marcada ⚠.' },
        { label: 'Capex T3 y Flujo de caja libre', val: 'Capex $34.9B → FCF −$2.1B', note: 'DETONADOR PRINCIPAL: capex disparado vuelve negativo el FCF y despierta dudas sobre el retorno de la inversión en IA.' },
        { label: 'Lectura de expectativas', val: 'Modo castigo al capex IA', note: 'El mercado exigió evidencia de monetización antes de premiar más gasto.' }
      ]
    },
    {
      id: 'xr-pltr',
      title: 'Caso 4 · Ventas +96% y guía al alza, pero la acción cae ~10%',
      subtitle: 'Inspirado en datos congelados de Palantir T3 2026 (2-nov-2026) · Uso educativo',
      reaction: 'Retroceso de ~−10% pese a resultados récord',
      culpritIdx: 4,
      lines: [
        { label: 'Ingresos T3 2026', val: '$2.313B (+96% ✔)', note: 'Superó holgadamente ~$2.18B esperado; US Commercial +148%.' },
        { label: 'Margen operativo GAAP', val: '47% ($1.085B ✔)', note: 'El margen ajustado (62%) excluye $318.9M de compensación en acciones.' },
        { label: 'Utilidad neta y BPA', val: '$1.128B · $0.44 GAAP ✔', note: 'Rentabilidad GAAP robusta y balance con $10.4B en caja/Treasuries.' },
        { label: 'Margen de FCF ajustado', val: '53% (bajando desde 63%)', note: 'Compresión de 10 puntos en conversión a caja respecto al nivel previo.' },
        { label: 'TCV (contratos cerrados) + Valuación', val: 'TCV +6% · ~261x P/E · ~61x ventas', note: 'DETONADOR PRINCIPAL: a ~261x utilidades, ver que TCV crece solo +6% frente a ingresos +96% y menor margen de caja enciende alertas de desaceleración.' },
        { label: 'Guía FY26', val: '$8.530–$8.534B (+91%) ✔', note: 'Muy fuerte, pero en múltiplos extremos el mercado exige perfección en todas las métricas adelantadas.' }
      ]
    }
  ];

  /* ---------------- UNIDAD 3: Museo de Trampas + 15 "¿Artefacto o riesgo real?" ---------------- */
  var TRAP_MUSEUM = [
    { id: 't1', title: 'Altman Z-Score extremo (>15–20)', cases: 'NVDA 34.85 · PLTR 128 · NVTS 48 · RKLB 32 · AAPL ≈12.6† · MU ≈13.8† (fuentes: 4–23)', contrast: 'No aplica a bancos ni aseguradoras (OSCR). Caso real de Z bajo: PPLI 1.19 🚩.', demoType: 'zscore', why: 'El componente (0.6 × Market Cap ÷ Pasivos totales) se dispara al infinito cuando una empresa tiene deuda mínima y capitalización gigante.' },
    { id: 't2', title: 'ROE inflado por recompras o contabilidad', cases: 'AAPL 142%† · KLAC ~95% · APP ~204% · WDC 131%* → ~78% limpio', contrast: 'Contrasta siempre con el ROA y revisa cuánto patrimonio se retiró en recompras.', demoType: 'roe', why: 'Las recompras reducen el patrimonio contable (denominador), multiplicando el ROE sin que la planta o producto haya cambiado.' },
    { id: 't3', title: 'Deuda/Capital «amarilla» con caja neta', cases: 'AAPL: Deuda/Capital 41.7%† 🟡, pero tiene $136.9B en caja/valores vs $80.1B deuda → ~$57B† caja neta', contrast: 'Nunca evalúes deuda bruta sin restar caja e inversiones líquidas.', demoType: 'netcash', why: 'Empresas riquísimas emiten deuda barata por eficiencia fiscal mientras conservan más efectivo que deuda.' },
    { id: 't4', title: 'PEG inservible', cases: 'HIMX (crecimiento negativo/pérdidas) · ROKU 174.73 (artefacto) · MU y SK Hynix (≈0 desde base baja)', contrast: 'Frente a STM 27.28 🚩, que sí es un PEG genuinamente alto.', demoType: 'peg', why: 'Dividir entre crecimientos negativos, diminutos o rebotes de +800% rompe por completo la matemática del PEG.' },
    { id: 't5', title: 'Cobertura de intereses negativa con caja neta', cases: 'Empresas sin deuda financiera que cobran intereses por su tesorería (ej. PLTR cobra $88.9M en T3)', contrast: 'Es signo de fortaleza de liquidez, NO de incapacidad de pago.', demoType: 'coverage', why: 'Al dividir EBIT entre un «gasto financiero neto negativo» (ingreso neto), algunos portales imprimen un número negativo que asusta al novato.' },
    { id: 't6', title: 'Precio y fundamentales divergen', cases: 'AEHR (+1,060% precio, ingresos −15%) · TER (+268%, utilidad +2%) · PLTR (−10% con récords) · SPOT (−25% balance sano) · UBER (−31% narrativa robotaxis)', contrast: 'El precio a corto plazo descuenta narrativas futuras, no solo el trimestre reportado.', demoType: 'divergence', why: 'Usar el precio reciente como termómetro de salud operativa te lleva a comprar euforia o temer caídas sin cambio operativo.' },
    { id: 't7', title: 'Memoria en pico de ciclo', cases: 'MU, SNDK, SK Hynix, WDC: P/E forward 4–10x y PEG ≈ 0 son espejismos de utilidades pico', contrast: 'MU ganó $8.7B en FY22 → perdió $5.8B en FY23 (−49.5% ventas). A utilidades FY25 ($8.5B), P/E de hoy sería ~114x†.', demoType: 'cycle', why: 'En industrias cíclicas de capital intensivo, el múltiplo más bajo aparece justo cuando los márgenes están en máximos históricos.' },
    { id: 't8', title: 'Ingresos aceleran, contratos no', cases: 'PLTR (T3 2026): ingresos +96% YoY vs TCV +6% YoY; margen FCF ajustado cayó de 63% → 53%', contrast: 'Vigila siempre métricas adelantadas (TCV, RPO, backlog) junto al crecimiento actual.', demoType: 'tcv', why: 'Los ingresos de hoy reflejan contratos firmados antes; si la firma de contratos nuevos se frena, el futuro puede moderarse.' }
  ];

  var ARTIFACT_GAME = [
    { id: 'a1', text: 'PLTR muestra un Altman Z-Score de 128.', isArtifact: true, explain: 'Artefacto: deuda casi nula y capitalización muy grande disparan el término Market Cap ÷ Pasivos.' },
    { id: 'a2', text: 'PPLI registra un Altman Z-Score de 1.19.', isArtifact: false, explain: 'Riesgo real: está muy por debajo de 3 en una empresa donde el indicador sí señala tensión financiera.' },
    { id: 'a3', text: 'AAPL presenta Deuda/Capital de 41.7%† pero posee ~$57B† de caja neta.', isArtifact: true, explain: 'Artefacto / matiz: la deuda bruta supera 30%, pero su caja e inversiones cubren holgadamente toda la deuda.' },
    { id: 'a4', text: 'AAPL reporta un ROE de 142%† tras recomprar $86.4B de acciones en FY26.', isArtifact: true, explain: 'Artefacto de estructura de capital: las recompras encogieron el patrimonio contable (denominador).' },
    { id: 'a5', text: 'GOOG tiene un P/E trailing de 14.5x porque $127.5B de ganancias no operativas superaron su EBIT de $121.0B†.', isArtifact: true, explain: 'Artefacto contable: el P/E luce engañosamente bajo por inversiones no operativas; su Precio/FCF es ~174x.' },
    { id: 'a6', text: 'GOOG registra FCF negativo (−$9.1B en T3) mientras su capex salta a $51.4B y emite ~$62B netos en acciones†.', isArtifact: false, explain: 'Riesgo real a vigilar: el ciclo de inversión en IA consume más efectivo del que genera la operación y requiere financiamiento externo.' },
    { id: 'a7', text: 'MU presenta un PEG de ~0.01 tras pasar de $7.59 a $74.33 de BPA.', isArtifact: true, explain: 'Artefacto: crecimiento explosivo desde una base baja de ciclo hace matemáticamente inservible el PEG.' },
    { id: 'a8', text: 'MU tiene cuentas por cobrar que se multiplicaron ×3.9† ($36.2B) en el pico de ciclo de memoria.', isArtifact: false, explain: 'Señal real del balance a monitorear: exige revisar plazos de cobro y riesgo de normalización de precios DRAM/NAND.' },
    { id: 'a9', text: 'OSCR (aseguradora de salud) arroja un Altman Z-Score bajo en un agregador automático.', isArtifact: true, explain: 'Artefacto de aplicabilidad: la fórmula de Altman Z-Score no aplica a bancos ni aseguradoras.' },
    { id: 'a10', text: 'STM muestra un PEG de 27.28 con crecimiento lento y múltiplo elevado.', isArtifact: false, explain: 'Riesgo/valuación real: en el tablero del proyecto, STM (27.28) es ejemplo de PEG genuinamente alto.' },
    { id: 'a11', text: 'ROKU arroja un PEG de 174.73 en un portal financiero.', isArtifact: true, explain: 'Artefacto matemático: una tasa de crecimiento esperada diminuta dispara el cociente P/E ÷ crecimiento.' },
    { id: 'a12', text: 'Una empresa sin deuda bancaria muestra cobertura de intereses negativa porque gana intereses por su caja.', isArtifact: true, explain: 'Artefacto de signo: ingreso neto por intereses genera denominador negativo, lo que indica liquidez y no riesgo.' },
    { id: 'a13', text: 'WDC luce un P/E GAAP de ~13.8x cuando su P/E ajustado es ~30x por ganancias de Sandisk.', isArtifact: true, explain: 'Artefacto de partida no recurrente: el P/E GAAP subestima lo que realmente pagas por la operación recurrente.' },
    { id: 'a14', text: 'PLTR crece ingresos +96%, pero su TCV solo sube +6% y su margen de FCF ajustado baja de 63% a 53% con valuación ~261x P/E.', isArtifact: false, explain: 'Riesgo real de expectativas: a múltiplos extremos, una desaceleración en contratación nueva y caja pesa mucho.' },
    { id: 'a15', text: 'AEHR sube +1,060% en bolsa mientras sus ingresos caen −15%.', isArtifact: false, explain: 'Riesgo real de valuación/divergencia: la cotización se despegó por completo de la facturación actual.' }
  ];

  global.FundamentaInteractives = {
    lynchCategories: LYNCH_CATEGORIES,
    classifierItems: CLASSIFIER_ITEMS,
    incomeHotspots: INCOME_HOTSPOTS,
    historicalTimeline: HISTORICAL_TIMELINE,
    protocol6: PROTOCOL_6,
    xrayCases: XRAY_CASES,
    trapMuseum: TRAP_MUSEUM,
    artifactGame: ARTIFACT_GAME
  };
})(window);

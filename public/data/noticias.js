/* ==========================================================================
   FUNDAMENTA · Noticias Financieras Fechadas + Mini-Ejercicio por Noticia
   Verificadas contra búsqueda web (noviembre 2026) y comunicados SEC 2026.
   Funciona 100% sin servidor abriendo el HTML directo desde disco (file://).
   ========================================================================== */
(function (global) {
  'use strict';

  var NOTICIAS = [
    {
      id: 'news-fed-ai-offbalance',
      title: 'La Reserva Federal advierte sobre más de $3 billones en compromisos fuera de balance para centros de datos de IA',
      summary: 'En su Reporte de Estabilidad Financiera de noviembre de 2026, la Fed dedicó un apartado especial al apalancamiento detrás de los centros de datos, señalando contratos de arrendamiento pre-firmados y acuerdos «take-or-pay» que no siempre saltan a la vista en una lectura rápida del balance.',
      date: 'Noviembre 2026',
      source: 'Reporte de Estabilidad Financiera de la Fed / prensa financiera (nov-2026)',
      url: 'https://www.federalreserve.gov/publications/financial-stability-report.htm',
      category: 'Regulatorio y Macro',
      unit: 4,
      unitLink: 'unidad-4.html',
      lesson: 'Enseña por qué el balance tradicional no siempre cuenta toda la deuda económica: arrendamientos a largo plazo y compromisos contractuales («off-balance-sheet») reducen la flexibilidad futura.',
      exercise: {
        question: 'Si una empresa firma miles de millones en compromisos de centros de datos y luego la demanda se frena, ¿qué líneas financieras reciben el golpe primero?',
        options: [
          'El gasto operativo / costo de infraestructura y el flujo de caja libre, porque los pagos fijos continúan aunque los ingresos crezcan menos.',
          'Únicamente el precio de las acciones, sin tocar jamás los estados financieros.',
          'El número de acciones diluidas se reduce automáticamente.',
          'La tasa fiscal efectiva baja a cero de inmediato.'
        ],
        answer: 0,
        explanation: 'Los compromisos fijos («take-or-pay» y arrendamientos) elevan costos fijos y absorben caja operativa; si el ingreso no acompaña, comprimen el margen operativo y el flujo de caja libre.'
      }
    },
    {
      id: 'news-hyperscalers-capex-800b',
      title: 'El gasto de capital en IA de los hiperescaladores ronda los $800B en 2026 y Wall Street exige retorno sobre la inversión',
      summary: 'Alphabet, Meta, Amazon, Microsoft y Oracle aceleraron el gasto en infraestructura al punto de superar el flujo de caja operativo en varios trimestres (como Alphabet con −$9.1B de FCF y Meta con −$2.1B en T3). El mercado pasó de premiar el tamaño del gasto a cuestionar cuándo llegará la rentabilidad.',
      date: 'Octubre–Noviembre 2026',
      source: 'Comunicados 8-K T3 2026 y cobertura Reuters / CNBC (nov-2026)',
      url: 'https://www.sec.gov/edgar/searchedgar/companysearch',
      category: 'Capex e IA',
      unit: 2,
      unitLink: 'unidad-2.html',
      lesson: 'Ilustra la regla #11 de la Unidad 2: una empresa puede reportar utilidad neta alta y al mismo tiempo quemar efectivo si el capex supera al flujo operativo (FCF = flujo operativo − capex).',
      exercise: {
        question: 'Cuando el capex trimestral de un hiperescalador supera su flujo operativo, ¿qué indicador del estado de flujo de efectivo se vuelve negativo de inmediato?',
        options: [
          'El margen bruto GAAP.',
          'El flujo de caja libre (FCF = flujo operativo − compras de propiedad y equipo).',
          'Los ingresos totales del trimestre.',
          'El dividendo por acción.'
        ],
        answer: 1,
        explanation: 'El capex no aparece completo como gasto el mismo día en el estado de resultados (se deprecia en varios años), pero sí sale en efectivo de inmediato en el flujo de caja libre.'
      }
    },
    {
      id: 'news-nvda-q3fy27',
      title: 'NVIDIA supera $115.8B de ingresos en su Q3 FY27 (+103%) y guía $130B mientras cambia de liderazgo y el sector corrige',
      summary: 'El 17 de noviembre de 2026, NVIDIA reportó ingresos de $115.8B (Data Center $107.6B, +110%), margen bruto GAAP de 74.8% y guía Q4 de $130.0B ± 3% con margen bruto guiado de 71.0–72.0%. Pese a las cifras récord, noviembre registró fuerte volatilidad en semiconductores ante transición de CEO y nuevas restricciones de exportación.',
      date: '17-nov-2026',
      source: 'NVIDIA Form 8-K Exhibit 99.1 (SEC EDGAR) y prensa financiera',
      url: 'https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm',
      category: 'Reportes y Guía',
      unit: 2,
      unitLink: 'unidad-2.html',
      lesson: 'Incluso en empresas que duplican ventas, el mercado observa con lupa la trayectoria del margen bruto guiado (74.8% → 71.0–72.0%), la concentración en Data Center (93%† de ventas) y el riesgo regulatorio.',
      exercise: {
        question: 'En el comunicado Q3 FY27 de NVIDIA, los ingresos guiados suben de $115.8B a $130.0B, pero el margen bruto guiado baja de 74.8% a 71.0–72.0%. ¿Qué línea del estado de resultados presiona esa caída de margen?',
        options: [
          'El costo de ventas (Cost of revenue) crece proporcionalmente más rápido que los ingresos.',
          'El gasto por impuestos federales.',
          'El número de acciones recompradas.',
          'Los dividendos pagados en efectivo.'
        ],
        answer: 0,
        explanation: 'Margen bruto = (Ingresos − Costo de ventas) ÷ Ingresos. Si el margen bruto cae ~3 puntos, significa que el costo directo de fabricar y escalar la nueva arquitectura (Vera Rubin) pesa más por cada dólar vendido.'
      }
    },
    {
      id: 'news-treasury-5pct-fed',
      title: 'Los bonos del Tesoro a 10 años superan el 5% y enfrían los múltiplos de las acciones de alto crecimiento',
      summary: 'Con inflación persistente y expectativas de una Reserva Federal más restrictiva rumbo a diciembre de 2026, el rendimiento del bono a 10 años rondó 5.1–5.3%. Al subir la tasa libre de riesgo, los flujos de efectivo prometidos a muchos años valen menos hoy.',
      date: 'Octubre–Noviembre 2026',
      source: 'Notas de contexto macro del proyecto y cobertura financiera (nov-2026)',
      url: 'https://www.federalreserve.gov/monetarypolicy.htm',
      category: 'Regulatorio y Macro',
      unit: 1,
      unitLink: 'unidad-1.html',
      lesson: 'Explica por qué el ciclo macro y las tasas de interés importan en valuación: tasas más altas elevan el estándar mínimo que un inversionista exige a las acciones, comprimiendo los múltiplos P/E altos.',
      exercise: {
        question: 'Si el rendimiento del bono del Tesoro a 10 años sube hacia ~5.2% y la Fed mantiene una postura restrictiva, ¿qué tipo de empresas suelen resentir más la compresión de múltiplos?',
        options: [
          'Empresas con valuaciones muy altas (P/E elevado) cuyas ganancias principales se esperan muy lejos en el futuro o que financian capex con deuda nueva.',
          'Únicamente empresas sin deuda y con caja neta en efectivo que ganan intereses.',
          'Empresas que no cotizan en bolsa.',
          'Solo negocios con margen bruto menor a 5%.'
        ],
        answer: 0,
        explanation: 'Una tasa de descuento más alta reduce el valor presente de flujos lejanos y encarece el refinanciamiento de deuda, golpeando especialmente múltiplos exigentes y proyectos intensivos en capital.'
      }
    },
    {
      id: 'news-aapl-memory-margin',
      title: 'Apple logra ventas récord de $478.8B en FY26, pero alerta sobre costos de memoria «sin precedentes»',
      summary: 'El 2 de noviembre de 2026 Apple reportó $114.5B en el T4 (+11.7%) y BPA de $2.10, incluyendo un impulso único de ~1 punto de margen bruto y $0.05 en BPA por reembolsos de aranceles. Su guía de margen bruto de 45–46% para diciembre quedó debajo del ~47% esperado.',
      date: '2-nov-2026',
      source: 'Apple Form 8-K Exhibit 99.1 (SEC EDGAR, 2-nov-2026)',
      url: 'https://www.sec.gov/Archives/edgar/data/320193/000032019326000024/a8-kex991q4202609262026.htm',
      category: 'Reportes y Guía',
      unit: 2,
      unitLink: 'unidad-2.html',
      lesson: 'Muestra dos reglas simultáneas: (1) siempre resta efectos puntuales (reembolsos de aranceles) para ver el margen real; (2) el auge de precios de memoria (que beneficia a MU y SNDK) es un costo directo para clientes de hardware como Apple.',
      exercise: {
        question: 'Si eliminamos el beneficio puntual de ~1 punto porcentual por reembolsos de aranceles del margen bruto de 47.9% de Apple en T4 FY26, ¿qué línea refleja el costo real de la memoria al entrar al siguiente trimestre?',
        options: [
          'Ingresos no operativos por inversiones.',
          'Costo de ventas de Productos, comprimiendo el margen bruto guiado hacia 45–46%.',
          'Gastos de investigación y desarrollo exclusivamente.',
          'Impuesto sobre la renta diferido.'
        ],
        answer: 1,
        explanation: 'Los chips de memoria son componentes directos de iPhone, Mac y iPad: al subir su precio, aumenta el Costo de ventas de Productos y se comprime el margen bruto.'
      }
    },
    {
      id: 'news-sndk-split-cycle',
      title: 'Sandisk dispara sus ventas +378% y anuncia split 8 por 1, pero la acción retrocede ~9%⚠ por miedo al pico de ciclo',
      summary: 'El 29 de octubre de 2026, Sandisk reportó ingresos de $11.0B en Q1 FY27 con margen bruto GAAP de 85.0% (frente a 29.8% un año antes) y guió $12.2–$12.6B para el Q2, además de un split accionario 8 por 1. Aun superando y subiendo guía, el mercado reaccionó con cautela.',
      date: '29-oct-2026',
      source: 'Sandisk Form 8-K Exhibit 99.1 (SEC EDGAR, 29-oct-2026)',
      url: 'https://www.sec.gov/Archives/edgar/data/2023554/000162828026068243/sndkq1-27ex991xpressrelease.htm',
      category: 'Memoria e IA',
      unit: 3,
      unitLink: 'unidad-3.html',
      lesson: 'Un stock split (8 por 1) NO cambia el valor ni la capitalización de la empresa (solo parte el pastel en más rebanadas). Además, un salto de margen bruto de 29.8% a 85.0% grita «pico de ciclo» que el mercado descuenta por adelantado.',
      exercise: {
        question: '¿Cómo afecta el split accionario 8 por 1 de Sandisk a su capitalización de mercado (Market Cap) y a la utilidad neta total de la empresa?',
        options: [
          'Multiplica por 8 la capitalización de mercado y la utilidad neta.',
          'No cambia la capitalización total ni la utilidad neta: multiplica el número de acciones por 8 y divide el precio y el BPA entre 8.',
          'Reduce la deuda total en 87.5%.',
          'Aumenta el margen bruto GAAP en 8 puntos.'
        ],
        answer: 1,
        explanation: 'Como confirma el propio 8-K de Sandisk, un split no altera el valor total de la compañía ni el porcentaje de propiedad de cada accionista.'
      }
    },
    {
      id: 'news-pltr-tcv-divergence',
      title: 'Palantir supera $2.31B trimestrales (+96%), pero los contratos cerrados (TCV) apenas suben +6%',
      summary: 'El 2 de noviembre de 2026 Palantir reportó crecimiento récord de ingresos (+96%) y margen operativo GAAP de 47% (62% ajustado excluyendo $318.9M de compensación en acciones). Sin embargo, el contraste entre ingresos (+96%) y TCV (+6%) junto a una valuación de ~261x utilidades generó toma de utilidades.',
      date: '2-nov-2026',
      source: 'Palantir Form 8-K Exhibit 99.1 (SEC EDGAR, 2-nov-2026)',
      url: 'https://www.sec.gov/Archives/edgar/data/1321655/000132165526000045/a2026q3ex991pressrelease.htm',
      category: 'Reportes y Guía',
      unit: 3,
      unitLink: 'unidad-3.html',
      lesson: 'Las señales adelantadas (TCV, RDV, backlog/RPO) importan tanto como el ingreso del trimestre pasado. Además, siempre compara margen GAAP contra ajustado para medir el costo real de la compensación en acciones (SBC).',
      exercise: {
        question: '¿Por qué el margen operativo ajustado de Palantir (62%) es 15 puntos porcentuales más alto que su margen operativo GAAP (47%) en T3 2026?',
        options: [
          'Porque el margen ajustado excluye la compensación en acciones ($318.9M) y sus impuestos de nómina asociados ($23.1M).',
          'Porque el margen ajustado no resta el costo de ventas.',
          'Porque el margen GAAP incluye los dividendos pagados.',
          'Por un error aritmético en el comunicado.'
        ],
        answer: 0,
        explanation: 'La conciliación GAAP a Non-GAAP del 8-K muestra exactamente $318.9M de SBC y $23.1M de impuestos relacionados sumados de vuelta para llegar a $1,426.8M (62%).'
      }
    },
    {
      id: 'news-goog-nonop-trap',
      title: 'Alphabet cae 12.3%⚠ tras T3 2026: Cloud duplica ventas (+103%), pero la caja libre entra en negativo',
      summary: 'A pesar de un salto de +103% en Google Cloud ($30.7B) y un margen operativo sólido de 31.8%, Alphabet reportó flujo de caja libre de −$9.1B por $51.4B de capex en T3, emitió ~$62B netos en acciones† y vio desacelerar Search a +12.0%.',
      date: '29–30 oct 2026',
      source: 'Alphabet T3 2026 (8-K/10-Q) y ficha piloto del proyecto (30-oct-2026)',
      url: 'https://www.sec.gov/edgar/searchedgar/companysearch',
      category: 'Capex e IA',
      unit: 2,
      unitLink: 'unidad-2.html',
      lesson: 'Nunca te quedes con el titular del BPA GAAP ($2.12 vs consenso $3.02): la pérdida de inversiones (~$0.55) distorsionó la comparación, mientras en 9 meses las ganancias de inversión ($127.5B) maquillaron el P/E a 14.5x.',
      exercise: {
        question: 'En Alphabet (T3 2026), ¿qué línea del estado de resultados causó que el BPA GAAP ($2.12) se viera 30% abajo del consenso ($3.02) cuando la brecha operativa comparable era de ~12%?',
        options: [
          'Ingresos / pérdidas no operativas por valuación de inversiones (~$0.55 por acción).',
          'Una caída del 30% en los ingresos de Google Cloud.',
          'Un aumento del costo de ventas de Search.',
          'El pago del dividendo trimestral de $0.22.'
        ],
        answer: 0,
        explanation: 'Al sumar de vuelta los ~$0.55 de pérdida no operativa en inversiones, el BPA comparable era ~$2.67† frente al consenso de ~$3.02 (−12%), evitando comparar peras GAAP con manzanas ajustadas.'
      }
    }
  ];

  global.FundamentaNews = NOTICIAS;
})(window);

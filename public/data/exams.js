/* ==========================================================================
   FUNDAMENTA · Banco de Exámenes (16 por Unidad + 40 Examen Final)
   Reglas estrictas: 1 sola respuesta correcta, 3 distractores plausibles,
   tipos variados (mcq, tf, calc, artifact, order, match), cálculos verificados.
   ========================================================================== */
(function (global) {
  'use strict';

  var UNIT_EXAMS = {
    /* ========================== UNIDAD 1 (16 preguntas) ========================== */
    1: [
      {
        id: 'u1-q1', unit: 1, type: 'mcq',
        prompt: 'Dos empresas tienen exactamente las mismas utilidades anuales ($1,000M). La Empresa A cotiza a $50 con 400M acciones y la Empresa B cotiza a $500 con 20M acciones. ¿Cuál tiene mayor capitalización de mercado?',
        options: [
          'La Empresa A ($20,000M frente a $10,000M de la Empresa B).',
          'La Empresa B, porque el precio por acción es diez veces mayor.',
          'Ambas valen exactamente lo mismo porque ganan $1,000M.',
          'No se puede saber sin conocer su Beta.'
        ],
        answer: 0,
        hint: 'Multiplica precio × número de acciones en cada empresa.',
        explanation: 'Market Cap A = $50 × 400M = $20,000M; Market Cap B = $500 × 20M = $10,000M. El precio unitario por sí solo no dice nada del tamaño ni de si está cara o barata.'
      },
      {
        id: 'u1-q2', unit: 1, type: 'calc',
        prompt: 'Una acción cotiza en $180 y su BPA diluido de los últimos 12 meses es $7.50. ¿Cuál es su P/E trailing?',
        unitLabel: 'veces (x)', placeholder: 'Escribe tu resultado (ej. 15.0)', answer: 24, tolerance: 0.1,
        hint: 'P/E trailing = Precio ÷ BPA de 12 meses.',
        explanation: '$180 ÷ $7.50 = 24.0x.'
      },
      {
        id: 'u1-q3', unit: 1, type: 'tf',
        prompt: 'Verdadero o falso: Aunque una Beta de 2.40 (como Micron) marca alerta de alta volatilidad (>1.5 🚩) según el consenso CAPM/Investopedia, ese semáforo mide oscilación de precio frente al mercado y NO riesgo de quiebra.',
        answer: true,
        hint: 'Distingue entre volatilidad bursátil y solvencia del negocio.',
        explanation: 'Verdadero. El semáforo de Beta (<1.0 ✅ · 1.0–1.5 🟡 · >1.5 🚩) alerta sobre mayor oscilación de precio, pero la salud financiera se evalúa en el balance (deuda, cobertura, caja neta).'
      },
      {
        id: 'u1-q4', unit: 1, type: 'mcq',
        prompt: '¿Qué estado financiero muestra el efectivo real que entró y salió del banco durante un periodo?',
        options: [
          'El estado de flujo de efectivo.',
          'Únicamente el balance general.',
          'El estado de resultados.',
          'El informe de capitalización diaria.'
        ],
        answer: 0,
        hint: 'Distingue entre utilidad contable y movimientos reales de dinero.',
        explanation: 'El estado de flujo de efectivo registra las entradas y salidas reales de caja en operación, inversión y financiamiento.'
      },
      {
        id: 'u1-q5', unit: 1, type: 'mcq',
        prompt: 'Según la clasificación de 6 categorías (paráfrasis de Lynch), ¿en cuál suele ocurrir la trampa de que el P/E luce más bajo justo en el momento más peligroso (el pico)?',
        options: [
          'Cíclicas.',
          'Bajo crecimiento.',
          'Estables (Stalwarts).',
          'Activos ocultos.'
        ],
        answer: 0,
        hint: 'Piensa en semiconductores de memoria, automotrices o materias primas.',
        explanation: 'En las cíclicas, las utilidades máximas del pico hacen que el P/E caiga a niveles muy bajos justo antes de que los precios del sector puedan normalizarse.'
      },
      {
        id: 'u1-q6', unit: 1, type: 'mcq',
        prompt: '¿Cuál es el error más común al usar «la ventaja del aficionado» (notar un producto exitoso en tu vida diaria)?',
        options: [
          'Comprar la acción solo porque te gusta el producto sin revisar balance, márgenes ni valuación.',
          'Abrir el reporte anual 10-K en SEC EDGAR antes de decidir.',
          'Preguntar qué porcentaje de las ventas totales representa ese producto.',
          'Mantener la observación dentro de tu círculo de competencia.'
        ],
        answer: 0,
        hint: 'Observar un producto es el punto de partida, nunca el final del análisis.',
        explanation: 'Notar un gran producto sirve para generar ideas, pero siempre hay que verificar cuánto pesa en las ventas totales, su rentabilidad y qué exige el precio actual.'
      },
      {
        id: 'u1-q7', unit: 1, type: 'mcq',
        prompt: '¿Qué diferencia al P/E trailing del P/E forward?',
        options: [
          'El trailing usa las utilidades reportadas de los últimos 12 meses; el forward usa las utilidades estimadas para los próximos 12 meses.',
          'El trailing usa ventas y el forward usa deuda total.',
          'El forward siempre es más alto que el trailing en todas las empresas.',
          'El trailing solo existe para empresas sin dividendos.'
        ],
        answer: 0,
        hint: '«Trailing» mira hacia atrás; «forward» mira hacia adelante.',
        explanation: 'Trailing divide el precio entre el BPA real de los últimos 12 meses; forward lo divide entre el consenso estimado futuro.'
      },
      {
        id: 'u1-q8', unit: 1, type: 'artifact',
        prompt: 'Una empresa anuncia un split accionario 8 por 1 (como Sandisk en oct-2026) y el precio por acción baja de $800 a $100. Un principiante afirma que la empresa «ahora es 8 veces más barata». ¿Qué está pasando realmente?',
        options: [
          'Es una ilusión óptica: el número de acciones se multiplicó por 8, por lo que la capitalización y el P/E permanecen iguales.',
          'La empresa efectivamente redujo su P/E a la octava parte.',
          'La utilidad neta total se multiplicó por 8 ese día.',
          'La deuda del balance desapareció en un 87.5%.'
        ],
        answer: 0,
        hint: 'Partir una pizza en 8 rebanadas en vez de 1 no crea más pizza.',
        explanation: 'Un split divide precio y BPA por el mismo factor mientras multiplica las acciones; el valor total del negocio y tu porcentaje de propiedad no cambian.'
      },
      {
        id: 'u1-q9', unit: 1, type: 'match',
        prompt: 'Empareja cada estado financiero con la pregunta central que responde:',
        pairs: [
          { left: 'Estado de resultados', right: '¿Cuánto vendió y ganó contablemente en el periodo?' },
          { left: 'Balance general', right: '¿Qué posee y cuánto debe en una fecha específica?' },
          { left: 'Flujo de efectivo', right: '¿Cuánto efectivo real entró y salió del negocio?' }
        ],
        hint: 'Película contable vs foto patrimonial vs dinero en banco.',
        explanation: 'Los tres estados se complementan: resultados mide desempeño contable, balance fotografía solvencia y flujo de efectivo valida la caja real.'
      },
      {
        id: 'u1-q10', unit: 1, type: 'mcq',
        prompt: 'En la historia de Avon (1972–74) dentro del gráfico de «Precio vs. Beneficios» (efecto Lynch), ¿qué lección dejó?',
        options: [
          'Cuando el precio se despega demasiado de las utilidades (P/E extremo), tarde o temprano tiende a realinearse con ellas.',
          'Las acciones de calidad nunca caen si sus ventas crecen.',
          'El precio y las utilidades se mueven idénticos cada semana.',
          'Los múltiplos altos garantizan mayores retornos futuros.'
        ],
        answer: 0,
        hint: 'Observa qué ocurrió cuando el P/E de ~64x se encontró con crecimiento más moderado.',
        explanation: 'A largo plazo el precio tiende a seguir la línea de beneficios; pagar excesos enormes por encima de esa línea suele cobrar factura.'
      },
      {
        id: 'u1-q11', unit: 1, type: 'tf',
        prompt: 'Verdadero o falso: Al calcular el BPA conviene usar las acciones diluidas en lugar de las básicas porque contemplan opciones y valores convertibles que pueden diluir tu participación.',
        answer: true,
        hint: 'Piensa en la compensación en acciones de empleados.',
        explanation: 'Verdadero. El BPA diluido refleja el escenario más conservador y realista de entre cuántas acciones se reparten las utilidades.'
      },
      {
        id: 'u1-q12', unit: 1, type: 'calc',
        prompt: 'Apple cerró el 2-nov-2026 en $338.32 con BPA diluido FY26 de $8.98. Calcula su P/E trailing (redondeado a 1 decimal).',
        unitLabel: 'veces (x)', placeholder: 'Escribe tu resultado (ej. 18.5)', answer: 37.7, tolerance: 0.15,
        hint: 'Divide 338.32 entre 8.98.',
        explanation: '$338.32 ÷ $8.98 = 37.67x ≈ 37.7x (zona amarilla 🟡 en el semáforo de Fundamenta).'
      },
      {
        id: 'u1-q13', unit: 1, type: 'mcq',
        prompt: '¿Qué categoría de acciones corresponde a una empresa con terrenos urbanos históricos valuados en libros a una fracción de su precio real de mercado?',
        options: [
          'Activos ocultos.',
          'Alto crecimiento.',
          'Recuperable (Turnaround).',
          'Bajo crecimiento.'
        ],
        answer: 0,
        hint: 'El valor está escondido dentro del balance.',
        explanation: 'Las empresas de activos ocultos poseen bienes tangibles, efectivo o participaciones cuyo valor real supera ampliamente lo que refleja la contabilidad histórica.'
      },
      {
        id: 'u1-q14', unit: 1, type: 'order',
        prompt: 'Ordena los 4 pasos lógicos de análisis inicial cuando descubres una empresa en tu círculo de competencia:',
        items: [
          'Entender cómo gana dinero el negocio y clasificar su categoría.',
          'Revisar los 3 estados financieros (resultados, balance y caja).',
          'Evaluar qué expectativas ya descuenta el precio actual.',
          'Formular «qué tendría que cumplirse» y qué podría salir mal.'
        ],
        hint: 'Primero el negocio, luego las cuentas, después el precio y al final los supuestos.',
        explanation: 'El orden disciplinado evita enamorarse del precio antes de entender el modelo de negocio y su salud financiera.'
      },
      {
        id: 'u1-q15', unit: 1, type: 'mcq',
        prompt: 'En Fundamenta nunca damos «precios objetivo» ni decimos «compra o vende». ¿Cuál es la pregunta correcta con la que cerramos cada análisis?',
        options: [
          '«Qué tendría que cumplirse» en el negocio para sostener o superar la valuación actual.',
          '«Cuál será el precio exacto dentro de 90 días».',
          '«Qué acción subió más la semana pasada».',
          '«Qué recomienda el titular más viral del día».'
        ],
        answer: 0,
        hint: 'Regla inamovible de la metodología de Fundamenta.',
        explanation: 'Traducir la valuación a condiciones operativas concretas («qué tendría que cumplirse») entrena el juicio propio y evita pronósticos engañosos.'
      },
      {
        id: 'u1-q16', unit: 1, type: 'mcq',
        prompt: '¿Cómo se conectan el estado de resultados y el balance general cuando una empresa genera utilidades y no reparte todo en dividendos?',
        options: [
          'La utilidad retenida incrementa el patrimonio (capital contable) en el balance general.',
          'La utilidad neta se suma directamente al pasivo a largo plazo.',
          'No tienen ninguna relación contable entre sí.',
          'El estado de resultados borra las cuentas por cobrar del balance.'
        ],
        answer: 0,
        hint: 'Piensa en la cuenta de Utilidades Retenidas (Retained earnings).',
        explanation: 'Las ganancias que no se pagan como dividendo pasan a Utilidades Retenidas dentro del patrimonio de los accionistas en el balance.'
      }
    ],

    /* ========================== UNIDAD 2 (16 preguntas) ========================== */
    2: [
      {
        id: 'u2-q1', unit: 2, type: 'order',
        prompt: 'Ordena el flujo correcto del estado de resultados de arriba hacia abajo:',
        items: [
          'Ingresos (Ventas)',
          'Costo de ventas → Utilidad bruta',
          'Gastos operativos → Utilidad operativa (EBIT)',
          'Partidas no operativas e impuestos → Utilidad neta y BPA'
        ],
        hint: 'Empieza por lo que entra en ventas y termina en el BPA.',
        explanation: 'Ingresos − Costo de ventas = Utilidad bruta − OpEx = Utilidad operativa ± No operativos − Impuestos = Utilidad neta ÷ acciones = BPA.'
      },
      {
        id: 'u2-q2', unit: 2, type: 'mcq',
        prompt: '¿Qué línea del estado de resultados llamamos «la lectura limpia» del desempeño del negocio central?',
        options: [
          'La utilidad operativa (EBIT) y el margen operativo.',
          'Los otros ingresos no operativos por inversiones.',
          'El BPA GAAP sin revisar impuestos.',
          'El dividendo declarado.'
        ],
        answer: 0,
        hint: 'Está antes de ganancias de inversiones, intereses e impuestos.',
        explanation: 'La utilidad operativa aísla la rentabilidad del negocio principal sin contaminarse con revaluaciones de cartera ni cambios fiscales.'
      },
      {
        id: 'u2-q3', unit: 2, type: 'calc',
        prompt: 'En T3 2026, Alphabet generó $42.3B de flujo operativo y gastó $51.4B en compras de propiedad y equipo (capex). ¿Cuál fue su Flujo de Caja Libre (FCF) en miles de millones de dólares?',
        unitLabel: '$B', placeholder: 'Incluye signo si es negativo (ej. -3.5)', answer: -9.1, tolerance: 0.15,
        hint: 'FCF = Flujo operativo − Capex.',
        explanation: '$42.3B − $51.4B = −$9.1B ✔. Por eso un negocio rentable contablemente puede quemar caja en un ciclo de capex masivo.'
      },
      {
        id: 'u2-q4', unit: 2, type: 'artifact',
        prompt: 'Titulares dijeron que el BPA de Alphabet en T3 2026 ($2.12) «falló por 30%» frente al consenso (~$3.02). ¿Cuál fue el error de comparación?',
        options: [
          'Compararon BPA GAAP (que incluía una pérdida de inversiones de ~$0.55) contra un consenso que excluye inversiones; el comparable era ~$2.67† (−12%).',
          'Sumaron el BPA de dos trimestres distintos.',
          'Dividieron los ingresos entre el precio de la acción.',
          'Ignoraron que Alphabet tuvo cero ingresos en Google Cloud.'
        ],
        answer: 0,
        hint: 'Compara peras con peras: quita la pérdida no operativa de ~$0.55.',
        explanation: 'Al ajustar la pérdida no operativa de ~$0.55, el BPA comparable era ~$2.67† frente a ~$3.02 (−12%†), no −30%.'
      },
      {
        id: 'u2-q5', unit: 2, type: 'mcq',
        prompt: '¿Por qué el P/E trailing de 14.5x y el margen neto de ~50% de Alphabet (30-oct-2026) engañan sobre su valuación real?',
        options: [
          'Porque en 9 meses de 2026 el ingreso no operativo ($127.5B) superó a la utilidad operativa ($121.0B†), inflando la utilidad neta.',
          'Porque Alphabet no cobra impuestos.',
          'Porque el precio de cierre era $0.',
          'Porque Google Cloud tuvo pérdidas de $100B.'
        ],
        answer: 0,
        hint: 'Compara ingreso no operativo contra utilidad operativa en los 9m de 2026.',
        explanation: 'Más de la mitad de la ganancia contable vino de inversiones no operativas; mientras tanto, sobre flujo de caja libre el mercado pagaba ~174x.'
      },
      {
        id: 'u2-q6', unit: 2, type: 'mcq',
        prompt: 'En el T4 FY26 de Apple (2-nov-2026), el margen bruto fue 47.9% y el BPA $2.10, pero la guía de margen bruto para diciembre bajó a 45–46%. ¿Qué dos factores clave explican esa brecha?',
        options: [
          'Un reembolso único de aranceles (~1 pt de margen y $0.05 de BPA) en T4 y costos de memoria «sin precedentes» presionando el siguiente trimestre.',
          'La eliminación total del segmento Services.',
          'Una multa antimonopolio de $100B en T4.',
          'La emisión de 5,000 millones de acciones nuevas.'
        ],
        answer: 0,
        hint: 'Revisa los puntos #4 y #9 de la Unidad 2.',
        explanation: 'El T4 se vio favorecido por reembolsos puntuales de aranceles, mientras el alza en memoria encarece el costo de ventas de diciembre.'
      },
      {
        id: 'u2-q7', unit: 2, type: 'mcq',
        prompt: 'En Meta (T3 2026, 22-oct), el margen operativo GAAP cayó a 20.1%. ¿Qué partida explicó casi toda la caída frente a su ~35% subyacente?',
        options: [
          'Un cargo legal extraordinario de $9.89B.',
          'Una caída del 40% en ingresos publicitarios.',
          'El pago de dividendos en acciones.',
          'Un split accionario.'
        ],
        answer: 0,
        hint: 'Revisa el punto #8 de la Unidad 2.',
        explanation: 'El cargo legal único de $9.89B redujo el margen operativo GAAP de ~35% a 20.1% en el T3 2026.'
      },
      {
        id: 'u2-q8', unit: 2, type: 'tf',
        prompt: 'Verdadero o falso: Cuando una empresa supera el consenso del trimestre recién cerrado, la acción siempre sube ese día sin importar lo que diga la guía futura.',
        answer: false,
        hint: 'Recuerda el patrón observado en 2026 (AAPL, WDC, GOOG, META, SNDK).',
        explanation: 'Falso. La guía futura y las expectativas implícitas pesan más que el trimestre pasado; en 2026 varios reportes que superaron el trimestre cayeron por guía cautelosa o capex.'
      },
      {
        id: 'u2-q9', unit: 2, type: 'mcq',
        prompt: '¿Qué señal del balance suele anticipar presión en márgenes o descuentos futuros en el estado de resultados?',
        options: [
          'Inventarios creciendo mucho más rápido que las ventas.',
          'Caja neta creciendo por encima de la deuda.',
          'Disminución sostenida de cuentas por cobrar respecto a ventas.',
          'Reducción de gastos administrativos.'
        ],
        answer: 0,
        hint: 'Si fabricas más rápido de lo que vendes, ¿dónde se acumula la mercancía?',
        explanation: 'Un exceso de inventarios frente al ritmo de ventas suele obligar después a bajar precios o registrar rebajas contables.'
      },
      {
        id: 'u2-q10', unit: 2, type: 'mcq',
        prompt: '¿Por qué Charlie Munger veía el «EBITDA» con fuerte escepticismo?',
        options: [
          'Porque al ignorar depreciación y amortización finge que el desgaste y reposición de activos (capex) no cuesta dinero real.',
          'Porque incluye el impuesto sobre la renta dos veces.',
          'Porque solo puede calcularse en empresas con pérdidas.',
          'Porque exige usar el precio de cierre diario.'
        ],
        answer: 0,
        hint: 'Piensa en servidores, fábricas o maquinaria que se desgastan y deben reemplazarse.',
        explanation: 'El gasto de capital es real en casi todos los negocios físicos o tecnológicos; ignorar la depreciación maquilla la verdadera generación de efectivo.'
      },
      {
        id: 'u2-q11', unit: 2, type: 'mcq',
        prompt: 'En WDC (T1 FY27), el P/E GAAP lucía en ~13.8x mientras el P/E ajustado era ~30x. ¿Qué causó esa diferencia?',
        options: [
          'Ganancias extraordinarias ligadas a Sandisk inflaron la utilidad GAAP de 12 meses.',
          'WDC tenía el doble de acciones en el cálculo ajustado.',
          'El P/E GAAP usa ingresos en vez de utilidades.',
          'Una caída de ventas de −55%.'
        ],
        answer: 0,
        hint: 'Revisa el punto #7 sobre ganancias únicas que inflan el denominador del P/E.',
        explanation: 'Las ganancias contables ligadas a la separación/participación de Sandisk abultaron temporalmente la utilidad GAAP, bajando artificialmente el P/E.'
      },
      {
        id: 'u2-q12', unit: 2, type: 'mcq',
        prompt: '¿Cómo afectan las recompras de acciones frente a la emisión neta de acciones al BPA (EPS) si la utilidad neta se mantiene igual?',
        options: [
          'Las recompras reducen el divisor y suben el BPA; la emisión aumenta el divisor y diluye el BPA.',
          'Ambas aumentan el BPA en la misma proporción.',
          'Ninguna afecta el BPA porque solo tocan el balance.',
          'La emisión de acciones aumenta la utilidad operativa.'
        ],
        answer: 0,
        hint: 'BPA = Utilidad neta ÷ Número de acciones.',
        explanation: 'Menos acciones en el denominador suben la ganancia por acción (recompras); más acciones la diluyen (emisión como los ~$62B netos de GOOG en 2026†).'
      },
      {
        id: 'u2-q13', unit: 2, type: 'calc',
        prompt: 'Ejercicio «Puntocom.com»: Una empresa sin deuda vale $50B en bolsa hoy. Si alguien espera que valga 10 veces más ($500B) a un P/E maduro razonable de 20x, ¿cuántos miles de millones de USD de utilidad neta anual necesitaría generar?',
        unitLabel: '$B', placeholder: 'Escribe tu resultado (ej. 12.0)', answer: 25, tolerance: 0.2,
        hint: 'Utilidad necesaria = Market Cap futuro ($500B) ÷ P/E (20).',
        explanation: '$500B ÷ 20 = $25B de utilidad neta al año. Hacer esta aritmética simple frena el entusiasmo irreal en burbujas.'
      },
      {
        id: 'u2-q14', unit: 2, type: 'mcq',
        prompt: '¿Qué lección histórica dejaron Sensormatic (de ~$42 a ~$6) y Bildner\'s (paráfrasis de Lynch)?',
        options: [
          'La saturación de mercado destruye múltiplos de alto crecimiento, y clonar un éxito local sin validar ni cuidar deuda puede quebrar el modelo.',
          'Nunca hay que invertir en empresas con tiendas físicas.',
          'Los múltiplos de 50x siempre se mantienen tras la saturación.',
          'Solo las empresas grandes sufren competencia.'
        ],
        answer: 0,
        hint: 'Recuerda la línea de tiempo histórica de la Unidad 2.',
        explanation: 'Sensormatic mostró el golpe cuando el mercado se satura; Bildner\'s ilustró el peligro de expandirse apresuradamente sin probar la economía unitaria.'
      },
      {
        id: 'u2-q15', unit: 2, type: 'match',
        prompt: 'Empareja cada caso del 2026 con su distorsión principal en el estado de resultados:',
        pairs: [
          { left: 'Alphabet (9m 2026)', right: 'Ganancias no operativas ($127.5B) > utilidad operativa' },
          { left: 'Meta (T3 2026)', right: 'Cargo legal único ($9.89B) e impuesto previo anómalo' },
          { left: 'Apple (T4 FY26)', right: 'Reembolso puntual de aranceles (~1 pt margen y $0.05 BPA)' }
        ],
        hint: 'Asocia cada empresa con su línea afectada.',
        explanation: 'Cada caso real del 2026 enseña a limpiar una línea distinta antes de concluir sobre la salud recurrente.'
      },
      {
        id: 'u2-q16', unit: 2, type: 'tf',
        prompt: 'Verdadero o falso: En el registro de verificación de Fundamenta, las cifras de reacción intradía (como −12.3% en GOOG o −7.0% en META) se marcan con ⚠ cuando las fuentes pueden diferir según horario o metodología.',
        answer: true,
        hint: 'Regla de verificación de la Unidad 2.',
        explanation: 'Verdadero. Las caídas intradía varían entre post-mercado, apertura y cierre; marcarlas ⚠ mantiene la transparencia editorial.'
      }
    ],

    /* ========================== UNIDAD 3 (16 preguntas) ========================== */
    3: [
      {
        id: 'u3-q1', unit: 3, type: 'mcq',
        prompt: 'Según los umbrales exactos de Fundamenta, ¿qué semáforo recibe una empresa con P/E de 37.7x (como Apple al 2-nov-2026)?',
        options: [
          '🟡 Amarillo (entre 30x y 40x).',
          '✅ Verde (<30x).',
          '🚩 Rojo (>40x).',
          '🔵 Azul (rentabilidad).'
        ],
        answer: 0,
        hint: 'P/E: <30x ✅ · 30–40x 🟡 · >40x 🚩.',
        explanation: '37.7x cae exactamente en el rango 30–40x (🟡), invitando a revisar qué crecimiento y márgenes se requieren.'
      },
      {
        id: 'u3-q2', unit: 3, type: 'mcq',
        prompt: '¿Qué métricas reciben el distintivo azul 🔵 cuando superan su umbral en la Tabla 2 (Rentabilidad)?',
        options: [
          'EBIT margin (>20%) y ROE (>15%).',
          'P/E (<30x) y Beta (<1.0).',
          'Altman Z-Score (>3) y Deuda/Capital (<30%).',
          'Únicamente el precio de cierre.'
        ],
        answer: 0,
        hint: 'Revisa los umbrales de la Tabla 2: EBIT, ROE y ROA.',
        explanation: 'En la Tabla 2, EBIT margin >20% y ROE >15% marcan 🔵, mientras ROA >8% marca ✅.'
      },
      {
        id: 'u3-q3', unit: 3, type: 'artifact',
        prompt: 'Palantir presenta un Altman Z-Score de 128 y Nvidia de 34.85, mientras PPLI registra 1.19. ¿Cuál es la lectura correcta?',
        options: [
          'Los valores extremos de PLTR y NVDA son artefactos de deuda casi nula + market cap enorme; PPLI (1.19) sí es un caso real de Z bajo.',
          'PLTR es exactamente 107 veces más segura que PPLI y no puede bajar en bolsa.',
          'El Z-Score solo sirve cuando supera 100.',
          'Los tres números son errores de captura.'
        ],
        answer: 0,
        hint: 'Museo de las Trampas #1: Z-Score extremo (>15–20).',
        explanation: 'Por arriba de 15–20 el Z-Score está dominado por el peso de la capitalización frente a pasivos pequeños; en cambio 1.19 (≤3) sí alerta vulnerabilidad real.'
      },
      {
        id: 'u3-q4', unit: 3, type: 'mcq',
        prompt: '¿En qué tipo de empresas NO aplica la fórmula estándar del Altman Z-Score (como el caso de OSCR)?',
        options: [
          'Bancos y aseguradoras.',
          'Fabricantes de semiconductores exclusivamente.',
          'Empresas con ingresos mayores a $100B.',
          'Empresas que pagan dividendo.'
        ],
        answer: 0,
        hint: 'Su estructura de balance (depósitos, reservas técnicas) es completamente distinta.',
        explanation: 'El modelo de Altman fue diseñado para empresas industriales/no financieras y no aplica a bancos ni aseguradoras (OSCR).'
      },
      {
        id: 'u3-q5', unit: 3, type: 'calc',
        prompt: 'Calcula Deuda / Capital total (%) si una empresa tiene $80.1B de deuda total y $112.1B de patrimonio contable (cifras de Apple FY26, redondea a 1 decimal).',
        unitLabel: '%', placeholder: 'Porcentaje con 1 decimal (ej. 22.5)', answer: 41.7, tolerance: 0.25,
        hint: 'Deuda ÷ (Deuda + Patrimonio) × 100.',
        explanation: '80.1 ÷ (80.1 + 112.1) = 80.1 ÷ 192.2 = 41.68% ≈ 41.7%†. Pese al semáforo 🟡 (>30%), Apple tiene ~$57B† de caja neta*.'
      },
      {
        id: 'u3-q6', unit: 3, type: 'calc',
        prompt: 'Ejemplo didáctico tipo Ford (caja neta por acción): Si una compañía tiene $8,350M de caja neta y 511M de acciones en circulación, ¿cuál es su caja neta por acción (redondeado a 2 decimales)?',
        unitLabel: 'USD/acción', placeholder: 'Monto con 2 decimales (ej. 9.45)', answer: 16.34, tolerance: 0.1,
        hint: 'Divide $8,350 entre 511.',
        explanation: '$8,350M ÷ 511M = $16.34/acción (~$16.30)†, usado como «piso» analítico en el enfoque de Lynch.'
      },
      {
        id: 'u3-q7', unit: 3, type: 'calc',
        prompt: 'Aplica la fórmula de Lynch: (Crecimiento esperado % + Rendimiento por dividendo %) ÷ P/E. Si una empresa crece 18% anual, rinde 2% en dividendo y cotiza a P/E de 10x, ¿qué resultado obtienes?',
        unitLabel: 'ratio', placeholder: 'Ratio con 1 decimal (ej. 1.4)', answer: 2.0, tolerance: 0.05,
        hint: '(18 + 2) ÷ 10.',
        explanation: '(18 + 2) ÷ 10 = 2.0, que cumple el criterio de ≥2 «atractivo» (>1.5 aceptable) como filtro preliminar.'
      },
      {
        id: 'u3-q8', unit: 3, type: 'mcq',
        prompt: 'Micron cotiza a ~$0.97T de capitalización (3-nov-2026) con P/E trailing de 11.5x sobre utilidades récord FY26 ($85.0B). Si sus utilidades volvieran al nivel de FY25 ($8.5B), ¿qué sucedería con su P/E ilustrativo?',
        options: [
          'Saltaría a ~114x†, ilustrando el riesgo del pico de ciclo en memoria.',
          'Bajaría a 1.1x porque las ventas serían más estables.',
          'Se mantendría en 11.5x automáticamente.',
          'Se volvería cero.'
        ],
        answer: 0,
        hint: 'Divide $970B entre $8.5B.',
        explanation: '$970B ÷ $8.5B ≈ 114x†. Por eso en cíclicas de memoria (MU, SNDK, SK Hynix) un P/E de 4–11x en pico de ciclo exige cautela extrema.'
      },
      {
        id: 'u3-q9', unit: 3, type: 'mcq',
        prompt: '¿Cuál de los siguientes casos del Museo de las Trampas representa un PEG genuinamente alto (y NO un artefacto de fórmula)?',
        options: [
          'STM (PEG de 27.28 🚩).',
          'HIMX (crecimiento negativo / pérdidas).',
          'MU (PEG ≈ 0.01 por rebote explosivo desde base baja).',
          'ROKU (PEG de 174.73 por base diminuta).'
        ],
        answer: 0,
        hint: 'Revisa los 4 ejemplos de PEG en la Unidad 3.',
        explanation: 'HIMX, ROKU y MU son casos donde el PEG se rompe por fórmula o base; STM (27.28) refleja un múltiplo realmente exigente frente a su crecimiento.'
      },
      {
        id: 'u3-q10', unit: 3, type: 'tf',
        prompt: 'Verdadero o falso: Si no existe consenso confiable de Revenue CAGR a 5 años para una empresa, lo correcto es inventar una proyección a 5 años sin avisar para rellenar la tabla.',
        answer: false,
        hint: 'Regla inamovible: nunca inventar cifras.',
        explanation: 'Falso. Nunca se inventan cifras: se declara que no hay consenso a 5 años y se usa como referencia marcada con * el crecimiento histórico o la guía 1–3 años (o ⚪ si no existe dato verificable).'
      },
      {
        id: 'u3-q11', unit: 3, type: 'mcq',
        prompt: '¿Por qué el ROE de Apple (142%†), KLA (~95%) y AppLovin (~204%) alcanza cifras tan elevadas?',
        options: [
          'Por recompras sostenidas de acciones que reducen el patrimonio contable (denominador).',
          'Porque no tienen costos de ventas.',
          'Porque su ROA también es superior a 200%.',
          'Porque nunca pagan impuestos.'
        ],
        answer: 0,
        hint: 'ROE = Utilidad neta ÷ Patrimonio.',
        explanation: 'Al recomprar acciones con efectivo, baja el patrimonio en el balance y el cociente ROE se dispara artificialmente.'
      },
      {
        id: 'u3-q12', unit: 3, type: 'mcq',
        prompt: 'Si una empresa sin deuda bancaria reporta «cobertura de intereses negativa» en un portal financiero, ¿qué significa normalmente?',
        options: [
          'Un artefacto: tiene caja neta positiva y cobra más intereses de los que paga.',
          'Está a punto de declararse en quiebra ese trimestre.',
          'Su utilidad operativa es exactamente igual a cero.',
          'Sus ventas cayeron más de 50%.'
        ],
        answer: 0,
        hint: 'Si ganas intereses en vez de pagarlos, el gasto financiero neto tiene signo opuesto.',
        explanation: 'Una cobertura negativa con caja neta positiva es un artefacto de signo, no un riesgo de impago.'
      },
      {
        id: 'u3-q13', unit: 3, type: 'mcq',
        prompt: '¿Qué combinación de la Tabla 3 corresponde a un crecimiento de ingresos a 5 años «Excelente» según Fundamenta?',
        options: [
          'Revenue CAGR 5 años > 15% (>10% ya cumple ✅).',
          'Revenue CAGR 5 años > 3%.',
          'Revenue CAGR 5 años igual a la inflación.',
          'Cualquier tasa siempre que el P/E sea <30x.'
        ],
        answer: 0,
        hint: 'Umbrales de Revenue CAGR 5a: >10% ✅ y >15% «Excelente».',
        explanation: 'Superar 10% anual compuesto cumple ✅ y superar 15% califica como «Excelente».'
      },
      {
        id: 'u3-q14', unit: 3, type: 'calc',
        prompt: 'Alphabet tuvo EBIT de $40.8B y gasto por intereses de $1.28B en T2-26. Calcula su cobertura de intereses (redondea al entero más cercano).',
        unitLabel: 'veces (x)', placeholder: 'Número entero aproximado (ej. 14)', answer: 32, tolerance: 0.5,
        hint: 'Cobertura = EBIT ÷ Gasto por intereses.',
        explanation: '$40.8B ÷ $1.28B = 31.88x ≈ 32x† ✅ (>8x), aunque bajó desde 121x en T4-25 por la nueva deuda.'
      },
      {
        id: 'u3-q15', unit: 3, type: 'match',
        prompt: 'Empareja cada empresa del Museo de Trampas con su divergencia o distorsión documentada:',
        pairs: [
          { left: 'AEHR', right: 'Precio +1,060% mientras ingresos cayeron −15%' },
          { left: 'UBER', right: 'Precio −31% por narrativa de robotaxis' },
          { left: 'WDC', right: 'ROE 131% inflado frente a ~78% limpio' }
        ],
        hint: 'Repasa las tarjetas del Museo de las Trampas.',
        explanation: 'Identificar la fuente exacta de cada divergencia evita tomar decisiones apresuradas por un solo número.'
      },
      {
        id: 'u3-q16', unit: 3, type: 'mcq',
        prompt: '¿Por qué es tan útil revisar el ROA (>8% ✅) junto al ROE (>15% 🔵)?',
        options: [
          'Porque el ROA divide entre todos los activos y no se infla fácilmente con recompras o apalancamiento.',
          'Porque el ROA siempre es mayor que el ROE.',
          'Porque el ROA ignora la utilidad neta.',
          'Porque el ROA reemplaza el flujo de caja libre.'
        ],
        answer: 0,
        hint: 'Compara los denominadores: Activos totales vs Patrimonio.',
        explanation: 'Si el ROE es 142% y el ROA es 34.6% (AAPL), ambos confirman buena rentabilidad, pero el ROA te muestra la escala real sin la amplificación de recompras.'
      }
    ],

    /* ========================== UNIDAD 4 (16 preguntas) ========================== */
    4: [
      {
        id: 'u4-q1', unit: 4, type: 'mcq',
        prompt: '¿Qué tres elementos esenciales debe contener una «historia de 2 minutos» bien construida?',
        options: [
          'Categoría del negocio, qué tiene que pasar para que prospere y qué puede salir mal.',
          'Un precio objetivo a 6 meses, la Beta semanal y el color del logotipo.',
          'Únicamente las 3 noticias más optimistas de la última semana.',
          'Una predicción de la tasa de la Reserva Federal para el próximo mes.'
        ],
        answer: 0,
        hint: 'De los números a la narrativa verificable (paráfrasis de Lynch).',
        explanation: 'Una historia de 2 minutos ordena categoría, motores operativos necesarios y riesgos capaces de romper la tesis.'
      },
      {
        id: 'u4-q2', unit: 4, type: 'mcq',
        prompt: '¿A qué se refiere el término «diworsification» (diempeoración) acuñado por Peter Lynch?',
        options: [
          'Cuando una empresa gasta efectivo en adquirir negocios ajenos a su giro que empeoran su rentabilidad y foco.',
          'Cuando un inversionista tiene más de 3 acciones en su portafolio.',
          'Cuando una empresa reduce su deuda bancaria.',
          'Cuando una firma separa una división en una escisión.'
        ],
        answer: 0,
        hint: 'Juego de palabras entre «diversification» y «worse» (peor).',
        explanation: 'Lynch usó «diworsification» para criticar adquisiciones caras fuera del negocio central que destruyen valor.'
      },
      {
        id: 'u4-q3', unit: 4, type: 'mcq',
        prompt: '¿Por qué las compras de acciones por parte de «insiders» (directivos con dinero propio) suelen ser una señal más informativa que sus ventas?',
        options: [
          'Porque pueden vender por muchas razones personales (impuestos, liquidez), pero normalmente compran en mercado abierto porque creen que el negocio vale más.',
          'Porque los directivos tienen prohibido vender acciones.',
          'Porque garantizan que la acción subirá al día siguiente.',
          'Porque equivalen a compensación gratuita en opciones.'
        ],
        answer: 0,
        hint: 'Piensa en la asimetría de motivos entre comprar y vender.',
        explanation: 'Las ventas pueden responder a diversificación o impuestos; poner dinero propio en el mercado suele reflejar convicción real (aunque no es garantía).'
      },
      {
        id: 'u4-q4', unit: 4, type: 'mcq',
        prompt: '¿Qué demostraron casos históricos como Radice, Penn Central, Handy & Harman y Coca-Cola Enterprises (paráfrasis de Lynch)?',
        options: [
          'Que el valor contable y la utilidad reportada pueden engañar en ambos sentidos: activos deteriorados sobrevaluados o activos/flujos reales subestimados.',
          'Que siempre conviene comprar cualquier empresa debajo de su valor en libros.',
          'Que la amortización siempre infla las utilidades.',
          'Que los terrenos nunca cambian de valor.'
        ],
        answer: 0,
        hint: 'Revisa la sección de balance y activos ocultos de la Unidad 4.',
        explanation: 'Hay que abrir qué hay detrás del valor en libros y de la amortización: en Coca-Cola Enterprises la amortización subestimaba el efectivo real; en Radice el valor contable sobreestimaba activos problemáticos.'
      },
      {
        id: 'u4-q5', unit: 4, type: 'mcq',
        prompt: '¿Qué significa la metáfora de la «bola rápida» en la filosofía de Charlie Munger?',
        options: [
          'Esperar con paciencia una oportunidad clara dentro de tu círculo de competencia porque en bolsa nadie te obliga a hacer swing a todo.',
          'Operar intradía lo más rápido posible antes que los algoritmos.',
          'Comprar únicamente acciones que subieron rápido el mes anterior.',
          'Invertir en la mayor cantidad posible de empresas cada semana.'
        ],
        answer: 0,
        hint: 'Paciencia + decisión concentrada cuando el lanzamiento es claro.',
        explanation: 'A diferencia del béisbol, el mercado no te marca strike por dejar pasar ideas confusas.'
      },
      {
        id: 'u4-q6', unit: 4, type: 'mcq',
        prompt: '¿Cómo se aplica el principio de «inversión» («invertir el problema») de Munger al analizar una empresa?',
        options: [
          'Preguntando primero qué tendría que pasar para perder dinero de forma permanente y buscando cómo evitarlo.',
          'Comprando exactamente lo contrario a los estados financieros auditados.',
          'Volteando las gráficas de precio de cabeza.',
          'Ignorando el balance general.'
        ],
        answer: 0,
        hint: '«Dime dónde voy a morir para nunca ir allí».',
        explanation: 'Invertir el problema obliga a listar los escenarios de fracaso (deuda impagable, saturación, disrupción, fraude) antes de ilusionarse.'
      },
      {
        id: 'u4-q7', unit: 4, type: 'mcq',
        prompt: 'Un analista cuyo banco cobra comisiones por emitir acciones de una empresa publica un informe muy optimista con un precio objetivo alto. ¿Qué sesgo de Munger debes activar de inmediato?',
        options: [
          'Sesgo de incentivos (preguntar quién gana si te convencen).',
          'Aversión a la pérdida.',
          'Efecto de amortización.',
          'Saturación de inventario.'
        ],
        answer: 0,
        hint: '«Muéstrame el incentivo y te mostraré el resultado».',
        explanation: 'Los incentivos moldean opiniones incluso de buena fe; por eso Fundamenta exige verificar en fuente primaria (SEC EDGAR) y nunca depender de precios objetivo.'
      },
      {
        id: 'u4-q8', unit: 4, type: 'tf',
        prompt: 'Verdadero o falso: Quien fabrica una tecnología nueva siempre captura más valor económico a largo plazo que las empresas que adoptan esa tecnología para mejorar sus costos y servicio.',
        answer: false,
        hint: 'Paráfrasis de Lynch/Munger: usuario vs. fabricante de tecnología.',
        explanation: 'Falso. Muchas veces la competencia feroz entre fabricantes reduce sus márgenes, mientras los usuarios que integran la tecnología a bajo costo capturan retornos duraderos.'
      },
      {
        id: 'u4-q9', unit: 4, type: 'mcq',
        prompt: '¿Por qué es peligroso basar una decisión en «no vender hasta recuperar el precio al que compré»?',
        options: [
          'Es aversión a la pérdida: al mercado no le importa tu precio de entrada y el negocio puede seguir deteriorándose.',
          'Porque los impuestos prohíben vender con pérdida.',
          'Porque todas las acciones siempre regresan a su máximo histórico.',
          'Porque el P/E deja de funcionar cuando pierdes.'
        ],
        answer: 0,
        hint: 'Uno de los sesgos psicológicos clave de Munger.',
        explanation: 'La decisión correcta depende del valor y perspectivas futuras hoy, jamás del precio histórico que pagaste.'
      },
      {
        id: 'u4-q10', unit: 4, type: 'mcq',
        prompt: 'En el escenario «qué tiene que cumplirse» para Alphabet a $278.22 (30-oct-2026), con capex de ~$200B/año, ¿qué flujo operativo aproximado necesitaría para volver a su FCF de 2025 ($73.3B)?',
        options: [
          'Alrededor de ~$273B† (cerca de 52% por encima de sus $179.6B de los últimos 12 meses).',
          'Alrededor de $73.3B.',
          'Menos de $100B.',
          'Cero, porque el capex no afecta el FCF.'
        ],
        answer: 0,
        hint: 'Flujo operativo necesario = Capex (~$200B) + FCF objetivo ($73.3B).',
        explanation: '$200B + $73.3B = $273.3B ≈ ~$273B†. Es un cálculo ilustrativo de qué exige el precio actual, no una proyección.'
      },
      {
        id: 'u4-q11', unit: 4, type: 'calc',
        prompt: 'Micron cerró el 3-nov-2026 en $855.10 y guió BPA ajustado FQ1 de $38.15. Si anualizas esa guía ($38.15 × 4 = $152.60), ¿qué P/E forward ilustrativo paga el mercado (redondea a 1 decimal)?',
        unitLabel: 'veces (x)', placeholder: 'Múltiplo con 1 decimal (ej. 18.2)', answer: 5.6, tolerance: 0.1,
        hint: 'Divide 855.10 entre 152.60.',
        explanation: '$855.10 ÷ $152.60 = 5.60x† (coincide con la ficha de MU). Un múltiplo tan bajo indica que el mercado descuenta que esas utilidades de pico de ciclo no se sostendrán indefinidamente.'
      },
      {
        id: 'u4-q12', unit: 4, type: 'mcq',
        prompt: '¿Cuál de los siguientes atributos es una SEÑAL DE ALERTA (qué evitar) según el marco de Lynch?',
        options: [
          'Prometer ser «la próxima X» con dependencia de un solo cliente y compras fuera de su giro.',
          'Negocio aburrido con baja cobertura de analistas y caja neta.',
          'Productos de compra repetitiva en un nicho rentable.',
          'Escisión reciente con gerencia incentivada y balance sano.'
        ],
        answer: 0,
        hint: 'Distingue atributos atractivos de banderas rojas.',
        explanation: '«La próxima X», la dependencia de un cliente y la diempeoración son señales clásicas de cautela.'
      },
      {
        id: 'u4-q13', unit: 4, type: 'mcq',
        prompt: '¿Por qué importa distinguir deuda bancaria a corto plazo de bonos consolidados a largo plazo en el balance?',
        options: [
          'La deuda bancaria suele tener vencimientos cercanos y cláusulas que pueden exigir pago rápido en una crisis.',
          'La deuda bancaria no genera intereses.',
          'Los bonos a largo plazo nunca aparecen en el balance.',
          'La deuda bancaria aumenta el margen bruto.'
        ],
        answer: 0,
        hint: 'Piensa en qué pasa si llega una recesión justo cuando vence un crédito bancario.',
        explanation: 'Un calendario cómodo de vencimientos largos da margen para atravesar ciclos adversos; deuda bancaria corta puede provocar crisis de liquidez.'
      },
      {
        id: 'u4-q14', unit: 4, type: 'match',
        prompt: 'Empareja cada sesgo psicológico con su manifestación bursátil típica:',
        pairs: [
          { left: 'Prueba social', right: 'Comprar una acción de moda en máximos porque todos hablan de ella' },
          { left: 'Sesgo de incentivos', right: 'Confiar ciegamente en un reporte pagado por un colocador' },
          { left: 'Exceso de optimismo', right: 'Asumir que los márgenes del pico de ciclo durarán para siempre' }
        ],
        hint: 'Conecta el mecanismo mental con el error práctico.',
        explanation: 'Reconocer estos sesgos en tu propia lista de verificación reduce errores costosos.'
      },
      {
        id: 'u4-q15', unit: 4, type: 'order',
        prompt: 'Ordena las 4 piezas del Proyecto Final de Fundamenta:',
        items: [
          'Elegir un caso cerrado con fecha y confirmar fuentes primarias',
          'Construir las 3 Tablas con semáforos y matices (*)',
          'Redactar la historia de 2 minutos y «qué tendría que cumplirse»',
          'Documentar el registro de verificación (✔ ✖ ⚠)'
        ],
        hint: 'Datos → Tablas → Juicio narrativo → Auditoría honesta.',
        explanation: 'El proyecto final integra cuantitativo, cualitativo y honestidad intelectual sobre lo verificado y lo pendiente.'
      },
      {
        id: 'u4-q16', unit: 4, type: 'tf',
        prompt: 'Verdadero o falso: Usar una lista de verificación escrita (checklist) solo sirve para principiantes y estorba a los analistas experimentados.',
        answer: false,
        hint: 'Recuerda por qué pilotos, cirujanos y Charlie Munger defienden las checklists.',
        explanation: 'Falso. Munger insistía en que incluso expertos cometen omisiones bajo presión emocional; la checklist protege contra puntos ciegos.'
      }
    ]
  };

  /* ========================== EXAMEN FINAL (40 preguntas) ========================== */
  // Combina 28 preguntas selectas de las 4 unidades + 12 preguntas integradoras exclusivas = 40 exactas
  var FINAL_EXTRA = [
    {
      id: 'fin-1', unit: 4, type: 'mcq',
      prompt: '[Integración] Una empresa de semiconductores de memoria tiene P/E trailing de 11.5x, ROE de 88%†, Deuda/Cap de 3.6%† y cuentas por cobrar ×3.9† tras un salto de ventas de +256%. ¿Cuál es el diagnóstico más riguroso?',
      options: [
        'Balance y rentabilidad actuales sobresalientes, pero con alto riesgo de pico de ciclo: hay que analizar qué tendría que cumplirse para sostener precios de DRAM/NAND.',
        'Es una oportunidad garantizada de compra porque todas las luces están en verde.',
        'Está al borde de la quiebra por tener cuentas por cobrar altas.',
        'Su ROE de 88% demuestra que es una empresa de bajo crecimiento.'
      ],
      answer: 0,
      hint: 'Aplica a la vez Unidad 1 (cíclicas), Unidad 2 (balance) y Unidad 3 (pico de ciclo).',
      explanation: 'Combina las tres lecturas: fortaleza financiera hoy + vigilancia de ciclo y cuentas por cobrar + enfoque de condiciones necesarias sin recomendación.'
    },
    {
      id: 'fin-2', unit: 2, type: 'calc',
      prompt: '[Cálculo SEC] En FY26 (8-K oficial), Apple reportó flujo operativo de $145,097M y compras de propiedad y equipo de $9,041M. ¿Cuál fue su flujo de caja libre en miles de millones ($B, 1 decimal)?',
      unitLabel: '$B', placeholder: 'Miles de millones con 1 decimal (ej. 48.5)', answer: 136.1, tolerance: 0.15,
      hint: '(145,097 − 9,041) ÷ 1,000.',
      explanation: '$145,097M − $9,041M = $136,056M ≈ $136.1B† ✔.'
    },
    {
      id: 'fin-3', unit: 3, type: 'calc',
      prompt: '[Cálculo SEC] En T3 2026 (8-K oficial), Palantir reportó ingresos de $2,313.4M y utilidad operativa GAAP de $1,084.8M. ¿Cuál fue su margen operativo GAAP (%) redondeado a 1 decimal?',
      unitLabel: '%', placeholder: 'Porcentaje con 1 decimal (ej. 24.3)', answer: 46.9, tolerance: 0.25,
      hint: '(1,084.8 ÷ 2,313.4) × 100.',
      explanation: '1,084.8 ÷ 2,313.4 = 46.89% ≈ 46.9%† (el comunicado lo redondea a 47% ✔).'
    },
    {
      id: 'fin-4', unit: 2, type: 'mcq',
      prompt: '[EDGAR] Quieres verificar directamente en sec.gov el comunicado de resultados trimestrales más reciente de una empresa de EE. UU. ¿Qué formulario y anexo debes abrir primero?',
      options: [
        'Form 8-K (Item 2.02) y dentro abrir el Exhibit 99.1.',
        'Form 20-F de hace cinco años.',
        'Únicamente el logotipo en la portada de la web.',
        'Un hilo de redes sociales que cite el consenso.'
      ],
      answer: 0,
      hint: 'Revisa la mini-guía de SEC EDGAR en el Glosario.',
      explanation: 'Las emisoras estadounidenses publican su comunicado de resultados en el Exhibit 99.1 del Form 8-K, seguido días después por el Form 10-Q completo.'
    },
    {
      id: 'fin-5', unit: 3, type: 'artifact',
      prompt: '[Auditoría] Un agregador gratuito muestra FCF de $29.1B para Micron, pero al abrir el comunicado oficial FY26 ves flujo operativo $89.68B y compras de propiedad y equipo $30.71B. ¿Qué debes hacer?',
      options: [
        'Usar el cálculo del comunicado oficial ($59.0B†) y documentar la discrepancia con marca ✖ en tu registro de verificación.',
        'Promediar ambos números ($44B) sin avisar.',
        'Confiar en el agregador porque es más rápido.',
        'Eliminar el flujo de caja libre del análisis.'
      ],
      answer: 0,
      hint: 'Caso real documentado en la ficha de MU (3-nov-2026).',
      explanation: 'La fuente primaria (SEC / comunicado oficial) siempre manda sobre un agregador desactualizado, y la diferencia se registra con ✖.'
    },
    {
      id: 'fin-6', unit: 2, type: 'mcq',
      prompt: '[Caso real] ¿Por qué la ficha de Meta (T3 2026, 22-oct) marca con ⚠ la comparación entre el BPA de $3.83 y el consenso de $3.57?',
      options: [
        'Porque existe una discrepancia sin resolver sobre la base comparable y sirve de ejemplo de por qué se verifica con dos fuentes.',
        'Porque Meta no publicó ingresos ese trimestre.',
        'Porque el símbolo ⚠ significa «compra inmediata».',
        'Porque $3.83 es menor que $3.57.'
      ],
      answer: 0,
      hint: 'Regla de honestidad editorial del proyecto.',
      explanation: 'Cuando dos fuentes no coinciden en la base comparable (GAAP vs ajustado), lo riguroso es marcar ⚠ y explicarlo en lugar de disimularlo.'
    },
    {
      id: 'fin-7', unit: 3, type: 'calc',
      prompt: '[Cálculo SEC] En FY26 (8-K oficial), Apple tenía caja y valores negociables (corrientes + no corrientes) por $136.9B† y deuda total (papel comercial + deuda a plazo) por $80.1B†. ¿Cuál era su caja neta aproximada en $B (1 decimal)?',
      unitLabel: '$B', placeholder: 'Miles de millones con 1 decimal (ej. 19.4)', answer: 56.8, tolerance: 0.4,
      hint: 'Caja y valores ($136.9B) − Deuda total ($80.1B).',
      explanation: '$136.9B − $80.1B = $56.8B (~$57B† de caja neta), el matiz esencial detrás de su Deuda/Capital de 41.7%†.'
    },
    {
      id: 'fin-8', unit: 4, type: 'mcq',
      prompt: '[Macro 2026] La Reserva Federal alertó en noviembre 2026 sobre más de $3 billones en compromisos fuera de balance para centros de datos de IA. ¿Por qué le importa esto a un analista fundamental?',
      options: [
        'Porque arrendamientos pre-firmados y contratos «take-or-pay» funcionan como obligaciones fijas similares a deuda que presionan márgenes y caja si la demanda falla.',
        'Porque esos contratos garantizan márgenes brutos del 90% por 20 años.',
        'Porque reducen la Beta a cero.',
        'Porque eliminan la necesidad de revisar el 10-K.'
      ],
      answer: 0,
      hint: 'Conecta la noticia de nov-2026 con balance y deuda económica.',
      explanation: 'Los compromisos contractuales fuera de balance representan deuda económica real que debe considerarse al evaluar riesgo financiero.'
    },
    {
      id: 'fin-9', unit: 1, type: 'mcq',
      prompt: '[Categorías] Una empresa tecnológica madura crece 12–15% anual, genera $136B de FCF y devuelve 75% a accionistas, pero su guía sufre 1–2 puntos por costos de componentes. ¿Qué error cometería un analista al ver su P/E de 37.7x?',
      options: [
        'Asumir que por ser una empresa excelente el múltiplo de 37.7x no importa y omitir analizar qué tendría que cumplirse.',
        'Revisar el impacto de costos de memoria en el margen bruto.',
        'Separar el reembolso único de aranceles del resultado recurrente.',
        'Confirmar su caja neta antes de juzgar la Deuda/Capital.'
      ],
      answer: 0,
      hint: 'Une la lección de Nifty Fifty con el caso AAPL.',
      explanation: 'Incluso las empresas más sólidas exigen disciplina de expectativas cuando cotizan en zona amarilla (30–40x).'
    },
    {
      id: 'fin-10', unit: 2, type: 'mcq',
      prompt: '[Contabilidad] En el Q3 FY27 de NVIDIA (17-nov-2026), la nota de Non-GAAP explica que desde Q1 FY27 sus medidas ajustadas YA NO excluyen la compensación basada en acciones (SBC). ¿Por qué es positivo ese cambio?',
      options: [
        'Porque trata la compensación en acciones como el costo económico real que es, haciendo el margen Non-GAAP mucho más honesto y cercano al GAAP.',
        'Porque infla artificialmente la utilidad ajustada.',
        'Porque permite omitir el costo de ventas.',
        'Porque duplica el flujo de caja libre.'
      ],
      answer: 0,
      hint: 'Revisa cómo Munger y la Unidad 2 evalúan la compensación en acciones.',
      explanation: 'Incluir el SBC dentro de las métricas ajustadas evita ocultar la dilución y acerca el resultado ajustado a la realidad económica.'
    },
    {
      id: 'fin-11', unit: 3, type: 'calc',
      prompt: '[Cálculo SEC] En FY26, Micron cerró con $5.2B de deuda total y $138.4B de patrimonio contable. Calcula su Deuda / Capital total (%) redondeado a 1 decimal.',
      unitLabel: '%', placeholder: 'Porcentaje con 1 decimal (ej. 18.5)', answer: 3.6, tolerance: 0.15,
      hint: '5.2 ÷ (5.2 + 138.4) × 100.',
      explanation: '5.2 ÷ 143.6 = 3.62% ≈ 3.6%† ✅ (<30%).'
    },
    {
      id: 'fin-12', unit: 4, type: 'mcq',
      prompt: '[Juicio] Al terminar tu investigación de una empresa real, encuentras que 2 datos históricos no pudieron confirmarse en SEC EDGAR y una nota difiere entre dos portales. ¿Qué distingue a un analista profesional?',
      options: [
        'Marcar los datos no confirmados con ⚠, la discrepancia con ✖, fechar toda cifra y nunca presentar recomendaciones ni precios objetivo.',
        'Borrar las marcas para que el reporte se vea más limpio.',
        'Rellenar los huecos con cifras aproximadas inventadas.',
        'Agregar «Compra fuerte» al final para darle contundencia.'
      ],
      answer: 0,
      hint: 'Aplica las reglas inamovibles de Fundamenta.',
      explanation: 'La transparencia radical sobre fechas, límites y verificación es la base de todo análisis fundamental serio.'
    }
  ];

  // Construir banco de exactamente 40 preguntas para Examen Final (7 de cada unidad + 12 exclusivas)
  var FINAL_EXAM = []
    .concat(UNIT_EXAMS[1].slice(0, 7))
    .concat(UNIT_EXAMS[2].slice(0, 7))
    .concat(UNIT_EXAMS[3].slice(0, 7))
    .concat(UNIT_EXAMS[4].slice(0, 7))
    .concat(FINAL_EXTRA);

  global.FundamentaExams = {
    units: UNIT_EXAMS,
    finalExam: FINAL_EXAM
  };
})(window);

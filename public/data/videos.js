/* ==========================================================================
   FUNDAMENTA · Videoteca Curada (URLs verificadas o búsquedas explícitas)
   Regla estricta: cero URLs inventadas. Cuando un video de terceros cambia
   con frecuencia, se enlaza una búsqueda de YouTube y se indica en el copy.
   ========================================================================== */
(function (global) {
  'use strict';

  var VIDEOS = [
    {
      id: 'vid-khan-fs',
      title: 'Contabilidad y los tres estados financieros (Curso Finance & Capital Markets)',
      channel: 'Khan Academy',
      level: 1,
      topic: 'Estados financieros',
      duration: 'Serie modular · ~10 min por lección',
      language: 'Inglés (subtítulos disponibles)',
      why: 'Construye desde cero la intuición de cómo se conectan el estado de resultados, el balance general y el flujo de efectivo sin jerga innecesaria.',
      url: 'https://www.khanacademy.org/economics-finance-domain/core-finance',
      urlType: 'verified',
      urlNote: 'Enlace oficial verificado al portal de Khan Academy.'
    },
    {
      id: 'vid-lynch-1994',
      title: 'Conferencia en el National Press Club (1994): cómo entender negocios antes de mirar gráficas',
      channel: 'Peter Lynch · Archivo oficial C-SPAN',
      level: 1,
      topic: 'Categorías y círculo de competencia',
      duration: '~58 min (con preguntas y respuestas)',
      language: 'Inglés',
      why: 'Una de las mejores clases magistrales sobre por qué las acciones siguen a las utilidades a largo plazo, cómo usar tu ventaja de observador cotidiano y por qué investigar la historia detrás de los números.',
      url: 'https://www.c-span.org/video/?60722-1/us-economic-investments',
      urlType: 'verified',
      urlNote: 'Enlace oficial verificado en el archivo de C-SPAN.'
    },
    {
      id: 'vid-lynch-yt-search',
      title: 'Entrevistas de Peter Lynch sobre las 6 categorías de acciones y el «story» de 2 minutos',
      channel: 'Búsqueda curada en YouTube',
      level: 1,
      topic: 'Categorías y círculo de competencia',
      duration: 'Clips de 8–25 min',
      language: 'Inglés / Subtitulado al español',
      why: 'Útil para escuchar de viva voz cómo distingue empresas estables, cíclicas, de alto crecimiento y recuperables.',
      url: 'https://www.youtube.com/results?search_query=Peter+Lynch+stock+categories+two+minute+drill+subtitulado',
      urlType: 'search',
      urlNote: 'Enlace de búsqueda de YouTube (los videos de archivo de terceros rotan con frecuencia).'
    },
    {
      id: 'vid-investopedia-fa',
      title: 'Guías visuales de análisis fundamental, P/E, márgenes y estados financieros',
      channel: 'Investopedia',
      level: 2,
      topic: 'Estado de resultados y métricas',
      duration: 'Cápsulas de 2–6 min',
      language: 'Inglés',
      why: 'Referencia rápida y clara para repasar la definición exacta de margen bruto, EBIT, GAAP vs Non-GAAP y flujo de caja libre.',
      url: 'https://www.investopedia.com',
      urlType: 'verified',
      urlNote: 'Enlace oficial verificado al portal educativo de Investopedia (usa su buscador interno para cada término).'
    },
    {
      id: 'vid-es-resultados',
      title: 'Cómo leer un estado de resultados y un 10-Q paso a paso en español',
      channel: 'Búsqueda curada en YouTube (canales en español)',
      level: 2,
      topic: 'Estado de resultados y métricas',
      duration: '15–30 min',
      language: 'Español',
      why: 'Complementa la Unidad 2 con recorridos prácticos de reportes reales en español y terminología contable latinoamericana y estadounidense.',
      url: 'https://www.youtube.com/results?search_query=como+leer+estado+de+resultados+analisis+fundamental+10-Q+SEC',
      urlType: 'search',
      urlNote: 'Enlace de búsqueda de YouTube en español (explícitamente señalado para evitar enlaces rotos).'
    },
    {
      id: 'vid-damodaran-channel',
      title: 'Curso completo de Valuación y Finanzas Corporativas (NYU Stern)',
      channel: 'Aswath Damodaran (Canal oficial)',
      level: 3,
      topic: 'Valuación, múltiplos y FCF',
      duration: 'Listas de reproducción completas · 15–75 min',
      language: 'Inglés',
      why: 'El estándar universitario mundial en valuación. En su pestaña de Playlists encuentras cursos ordenados sobre múltiplos, costo de capital, historias vs números y trampas contables.',
      url: 'https://www.youtube.com/@AswathDamodaranonValuation',
      urlType: 'verified',
      urlNote: 'Enlace oficial verificado al canal de YouTube de Aswath Damodaran.'
    },
    {
      id: 'vid-es-ratios',
      title: 'Trampas de ROE, P/E, PEG y deuda neta explicadas en español',
      channel: 'Búsqueda curada en YouTube (canales en español)',
      level: 3,
      topic: 'Valuación, múltiplos y FCF',
      duration: '12–25 min',
      language: 'Español',
      why: 'Refuerza el Museo de las Trampas de la Unidad 3 viendo ejemplos de cómo las recompras inflan el ROE y por qué la deuda bruta debe compararse con la caja.',
      url: 'https://www.youtube.com/results?search_query=analisis+fundamental+ROE+PER+flujo+de+caja+libre+trampas+contables',
      urlType: 'search',
      urlNote: 'Enlace de búsqueda de YouTube en español (se indica explícitamente por política de enlaces verificados).'
    },
    {
      id: 'vid-munger-harvard',
      title: 'The Psychology of Human Misjudgment (Charla completa en Harvard, 1995)',
      channel: 'Charlie Munger · YouTube',
      level: 4,
      topic: 'Psicología, incentivos y juicio',
      duration: '~1 h 15 min',
      language: 'Inglés',
      why: 'Imprescindible para la Unidad 4: explica los sesgos de incentivos, prueba social, aversión a la pérdida y exceso de optimismo que hacen tropezar incluso a analistas brillantes.',
      url: 'https://www.youtube.com/watch?v=eqdZ0z999Ig',
      urlType: 'verified',
      urlNote: 'Enlace verificado durante la curaduría del proyecto.'
    },
    {
      id: 'vid-berkshire-archive',
      title: 'Reuniones anuales de Berkshire Hathaway (archivo completo con video y transcripciones)',
      channel: 'CNBC Warren Buffett Archive',
      level: 4,
      topic: 'Psicología, incentivos y juicio',
      duration: 'Sesiones de 3–5 horas y clips temáticos',
      language: 'Inglés (con transcripción buscable)',
      why: 'Décadas de preguntas y respuestas de Warren Buffett y Charlie Munger sobre ventajas competitivas («moats»), contabilidad honesta, círculo de competencia y paciencia.',
      url: 'https://buffett.cnbc.com',
      urlType: 'verified',
      urlNote: 'Enlace oficial verificado al archivo de CNBC.'
    },
    {
      id: 'vid-es-ciclos',
      title: 'Empresas cíclicas y por qué el P/E bajo en pico de ciclo es una trampa',
      channel: 'Búsqueda curada en YouTube (canales en español)',
      level: 4,
      topic: 'Ciclos y narrativa',
      duration: '10–20 min',
      language: 'Español',
      why: 'Complementa la regla del ciclo de memoria (MU) y la Unidad 4 sobre cómo analizar industrias de semiconductores y materias primas.',
      url: 'https://www.youtube.com/results?search_query=acciones+ciclicas+PER+bajo+pico+de+ciclo+Peter+Lynch+analisis+fundamental',
      urlType: 'search',
      urlNote: 'Enlace de búsqueda de YouTube en español.'
    }
  ];

  global.FundamentaVideos = VIDEOS;
})(window);

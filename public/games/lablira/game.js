/* ============================================================
   LabLira 8-Bit — lógica bioquímica sin reflejos
   HTML + CSS + JavaScript puro. Sin dependencias externas.
   ============================================================ */
'use strict';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const SAVE_KEY = 'lablira8bit-save-v1';

/* ------------------------- SPRITES 8 BIT ------------------------- */
const PAL = {
  H: '#2b1b2e', S: '#f4c79b', G: '#7fe3d4', W: '#eaf4ff',
  C: '#b9d4e8', A: '#3ad6c0', P: '#3b4a6b', g: '#8fb8d8',
  L: '#39c9a8', Y: '#ffcd5c'
};

const SCIENTIST = [
  '................',
  '....HHHHHHHH....',
  '...HHHHHHHHHH...',
  '...HHHHHHHHHH...',
  '...HSSSSSSSSH...',
  '...HGGSSSSGGH...',
  '...HGGSSSSGGH...',
  '....SSAASSSS....',
  '....WWWWWWWW....',
  '...WWWWCCWWWW...',
  '..WWWWWWWWWWWW..',
  '..WWWWWWWWWWWW..',
  '..WWWAAAAAAWWW..',
  '...WWWWWWWWWW...',
  '...PPPPPPPPPP...',
  '..PPPP....PPPP..'
];

const FLASK = [
  '............',
  '.....gg.....',
  '.....gg.....',
  '....WWWW....',
  '....WLLW....',
  '...WLLLLW...',
  '...WL YLW...',
  '..WLLLLLLW..',
  '..WLLLLLLW..',
  '..WLLLLLLW..',
  '...WWWWWW...',
  '............'
];

function makeSprite(art, scale, host) {
  const cols = Math.max(...art.map(r => r.length));
  const el = document.createElement('div');
  el.className = 'sprite';
  el.style.setProperty('--cols', cols);
  el.style.setProperty('--px', scale + 'px');
  art.forEach(row => {
    const line = row.padEnd(cols, '.');
    for (const ch of line) {
      const pixel = document.createElement('i');
      if (PAL[ch]) pixel.style.background = PAL[ch];
      el.appendChild(pixel);
    }
  });
  host.appendChild(el);
  return el;
}

/* ------------------------- AUDIO ------------------------- */
let audioCtx = null;
let muted = false;
function beep(freq = 440, dur = .08, type = 'square', vol = .035) {
  if (muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.0001, audioCtx.currentTime + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (e) { /* audio opcional */ }
}
function soundOk() { beep(660, .07); setTimeout(() => beep(880, .12), 80); }
function soundBad() { beep(210, .14, 'sawtooth', .025); }
function soundClick() { beep(520, .035, 'triangle', .02); }

/* ------------------------- UTILIDADES ------------------------- */
function seedOf(str) {
  let h = 0;
  for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h || 1;
}
function shuffle(arr, seed) {
  const a = [...arr];
  let s = seed || 1;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function fmtTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return m + ':' + s;
}

/* ------------------------- CAPÍTULOS ------------------------- */
const CHAPTERS = [
  { name: 'ETIQUETAS', badge: 'ESTACIÓN 1/5', line: '«Cada enzima reconoce a su sustrato como una llave reconoce su cerradura.»' },
  { name: 'BALANZA', badge: 'ESTACIÓN 2/5', line: '«La materia no desaparece: si hay seis carbonos al entrar, seis deben salir.»' },
  { name: 'INCUBADOR', badge: 'ESTACIÓN 3/5', line: '«Una proteína es como un origami: demasiado calor y se despliega para siempre.»' },
  { name: 'RUTAS', badge: 'ESTACIÓN 4/5', line: '«En bioquímica, el orden no es un detalle: es el mecanismo.»' },
  { name: 'PURIFICACIÓN', badge: 'ESTACIÓN 5/5', line: '«Cada técnica separa por una propiedad distinta. Hay que elegir la pregunta correcta.»' }
];

const TYPE_LABEL = {
  match: 'EMPAREJAR', balance: 'BALANCEAR', conditions: 'CONDICIONES',
  order: 'ORDENAR', method: 'PURIFICAR'
};

/* ------------------------- PUZZLES ------------------------- */
const PUZZLES = [
  /* ===== ESTACIÓN 1: EMPAREJAR ===== */
  {
    id: 'm1', chapter: 0, type: 'match',
    title: 'Las etiquetas caídas',
    brief: 'Haz clic en una enzima y después en su sustrato. Empieza por las tres más evidentes: el nombre de la enzima suele delatar su trabajo.',
    hint: 'El sufijo «-asa» casi siempre indica sobre qué actúa: amilasa → almidón, lipasa → lípidos, proteasa → proteínas.',
    lesson: 'Las enzimas son catalizadores específicos: su sitio activo solo encaja con determinado sustrato. Por eso sus nombres suelen derivar del sustrato o del tipo de reacción.',
    pairs: [
      { a: 'Amilasa', b: 'Almidón', note: 'Rompe enlaces α-1,4 del almidón.' },
      { a: 'Lipasa', b: 'Triglicéridos', note: 'Libera ácidos grasos y glicerol.' },
      { a: 'Proteasa', b: 'Proteínas', note: 'Hidroliza enlaces peptídicos.' }
    ]
  },
  {
    id: 'm2', chapter: 0, type: 'match',
    title: 'El armario de enzimas',
    brief: 'Cuatro parejas esta vez. Piensa en dónde actúa cada una y en qué residuo transforma.',
    hint: 'La lactosa es el azúcar de la leche; la urea es un residuo nitrogenado; el peróxido de hidrógeno es un oxidante que hay que descomponer; la ligasa «liga» fragmentos.',
    lesson: 'La especificidad enzimática permite reacciones distintas en el mismo compartimento celular sin que se mezclen los caminos.',
    pairs: [
      { a: 'Lactasa', b: 'Lactosa', note: 'Glucosa + galactosa como resultado.' },
      { a: 'Ureasa', b: 'Urea', note: 'Produce amonio y CO₂.' },
      { a: 'Catalasa', b: 'Peróxido de hidrógeno', note: 'La catalasa protege de radicales.' },
      { a: 'ADN ligasa', b: 'Fragmentos de ADN', note: 'Sella la columna del ADN.' }
    ]
  },
  {
    id: 'm3', chapter: 0, type: 'match',
    title: 'Etiquetas de nivel avanzado',
    brief: 'Cinco parejas. Algunas enzimas se nombran por la reacción que catalizan, no por el sustrato. Usa la lógica.',
    hint: ['La hexoquinasa fosforila glucosa; la PFK fosforila fructosa-6-fosfato.', 'La transcriptasa inversa copia ARN en ADN; la carbono anhidrasa interviene en el equilibrio CO₂/H₂O; la celulasa degrada celulosa.'],
    lesson: 'Muchas enzimas se clasifican por su función (quinasa, deshidrogenasa, ligasa…). Combinar sustrato y tipo de reacción permite identificarlas sin memorizar.',
    pairs: [
      { a: 'Hexoquinasa', b: 'Glucosa', note: 'Primer paso de la glucólisis.' },
      { a: 'Fosfofructoquinasa', b: 'Fructosa-6-fosfato', note: 'Paso de control de la glucólisis.' },
      { a: 'Transcriptasa inversa', b: 'ARN', note: 'Copia el ARN en ADN.' },
      { a: 'Carbono anhidrasa', b: 'CO₂ + H₂O', note: 'Acelera el equilibrio con bicarbonato.' },
      { a: 'Celulasa', b: 'Celulosa', note: 'Rompe enlaces β-1,4.' }
    ]
  },

  /* ===== ESTACIÓN 2: BALANCEAR ===== */
  {
    id: 'b1', chapter: 1, type: 'balance',
    title: 'Fermentación láctica',
    brief: 'La glucosa se convierte en ácido láctico durante la fermentación. Ajusta los coeficientes hasta que el carbono, el hidrógeno y el oxígeno coincidan.',
    hint: 'La glucosa tiene 6 carbonos y el lactato solo 3. ¿Cuántas moléculas de lactato necesitas para conservar los 6 carbonos?',
    lesson: 'La fermentación láctica regenera NAD⁺ para que la glucólisis continúe sin oxígeno. El balance atómico exige dos lactatos por glucosa.',
    items: [
      { label: 'Glucosa', formula: 'C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>', atoms: { C: 6, H: 12, O: 6 }, side: 'L', start: 1, max: 9 },
      { label: 'Ácido láctico', formula: 'C<sub>3</sub>H<sub>6</sub>O<sub>3</sub>', atoms: { C: 3, H: 6, O: 3 }, side: 'R', start: 1, max: 9 }
    ]
  },
  {
    id: 'b2', chapter: 1, type: 'balance',
    title: 'La catalasa al rescate',
    brief: 'La catalasa descompone el peróxido de hidrógeno en agua y oxígeno. Usa la tabla de átomos para encontrar los coeficientes.',
    hint: 'Empieza por el oxígeno: si pones 2 peróxidos tienes 4 oxígenos; 2 aguas aportan 2 y el O₂ aporta los otros 2.',
    lesson: 'La catalasa es una de las enzimas más rápidas que se conocen: evita que el H₂O₂ dañe proteínas y ADN.',
    items: [
      { label: 'Peróxido', formula: 'H<sub>2</sub>O<sub>2</sub>', atoms: { H: 2, O: 2 }, side: 'L', start: 1, max: 9 },
      { label: 'Agua', formula: 'H<sub>2</sub>O', atoms: { H: 2, O: 1 }, side: 'R', start: 1, max: 9 },
      { label: 'Oxígeno', formula: 'O<sub>2</sub>', atoms: { O: 2 }, side: 'R', start: 1, max: 9 }
    ]
  },
  {
    id: 'b3', chapter: 1, type: 'balance',
    title: 'La ureasa y el nitrógeno',
    brief: 'La ureasa convierte urea en amonio y dióxido de carbono. Ahora aparece el nitrógeno: vigila también ese elemento.',
    hint: 'La urea tiene 2 nitrógenos y el amonio solo 1. El carbono de la urea acaba en el CO₂.',
    lesson: 'La ureasa permite a muchos microorganismos usar la urea como fuente de nitrógeno; también se emplea en pruebas clínicas de Helicobacter.',
    items: [
      { label: 'Urea', formula: 'CH<sub>4</sub>N<sub>2</sub>O', atoms: { C: 1, H: 4, N: 2, O: 1 }, side: 'L', start: 1, max: 9 },
      { label: 'Agua', formula: 'H<sub>2</sub>O', atoms: { H: 2, O: 1 }, side: 'L', start: 1, max: 9 },
      { label: 'Amonio', formula: 'NH<sub>3</sub>', atoms: { N: 1, H: 3 }, side: 'R', start: 1, max: 9 },
      { label: 'Dióxido de carbono', formula: 'CO<sub>2</sub>', atoms: { C: 1, O: 2 }, side: 'R', start: 1, max: 9 }
    ]
  },
  {
    id: 'b4', chapter: 1, type: 'balance',
    title: 'Respiración celular',
    brief: 'La ecuación definitiva: glucosa más oxígeno da dióxido de carbono y agua. Coeficientes grandes, misma lógica de siempre.',
    hint: 'Primero iguala el carbono: 6 CO₂. Después el hidrógeno: 6 H₂O. Finalmente cuenta los oxígenos del lado derecho y descubre cuántos O₂ hacen falta.',
    lesson: 'La respiración aeróbica libera mucha más energía que la fermentación porque el oxígeno es el aceptor final de electrones.',
    items: [
      { label: 'Glucosa', formula: 'C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>', atoms: { C: 6, H: 12, O: 6 }, side: 'L', start: 1, max: 12 },
      { label: 'Oxígeno', formula: 'O<sub>2</sub>', atoms: { O: 2 }, side: 'L', start: 1, max: 12 },
      { label: 'Dióxido de carbono', formula: 'CO<sub>2</sub>', atoms: { C: 1, O: 2 }, side: 'R', start: 1, max: 12 },
      { label: 'Agua', formula: 'H<sub>2</sub>O', atoms: { H: 2, O: 1 }, side: 'R', start: 1, max: 12 }
    ]
  },

  /* ===== ESTACIÓN 3: CONDICIONES ===== */
  {
    id: 'c1', chapter: 2, type: 'conditions',
    title: 'Demasiado fría para la Taq',
    brief: 'La ADN-polimerasa de Thermus aquaticus procede de fuentes termales. El buffer ya está fijado en pH 7,5: ajusta solo la temperatura.',
    hint: 'Thermus aquaticus vive en aguas de 70–80 °C. A 37 °C la enzima apenas trabaja; por encima de 95 °C se desnaturaliza.',
    lesson: 'Las enzimas termófilas tienen estructuras rígidas y puentes iónicos extra. Su resistencia al calor revolucionó la PCR.',
    protein: 'Taq ADN-polimerasa',
    locked: 'pH FIJADO POR EL BUFFER: 7,5',
    controls: [
      { key: 'temp', label: 'Temperatura', min: 40, max: 100, step: 1, start: 40, target: [70, 78], unit: ' °C', span: 35, decimals: 0 }
    ]
  },
  {
    id: 'c2', chapter: 2, type: 'conditions',
    title: 'El estómago de la pepsina',
    brief: 'La pepsina digiere proteínas en el estómago. Ajusta pH y temperatura para devolverle su conformación nativa.',
    hint: 'El jugo gástrico es muy ácido (cerca de pH 2) y el cuerpo está a unos 37 °C. Un pH neutro la inactiva, no la desnaturaliza igual que el calor extremo.',
    lesson: 'Cada enzima tiene un pH óptimo ligado a su ambiente. La pepsina funciona en el estómago; la tripsina, en el intestino, a pH alcalino.',
    protein: 'Pepsina',
    controls: [
      { key: 'ph', label: 'pH', min: 1, max: 8, step: .1, start: 7, target: [1.5, 2.5], unit: '', span: 7, decimals: 1 },
      { key: 'temp', label: 'Temperatura', min: 20, max: 70, step: 1, start: 20, target: [34, 40], unit: ' °C', span: 35, decimals: 0 }
    ]
  },
  {
    id: 'c3', chapter: 2, type: 'conditions',
    title: 'Tres muestras, tres ambientes',
    brief: 'El incubador tiene tres muestras mezcladas. Asigna a cada enzima la combinación de pH y temperatura que le conviene.',
    hint: 'Piensa dónde vive o actúa cada enzima: estómago, intestino delgado o bacteria de manantial caliente.',
    lesson: 'La actividad enzimática depende del pH porque altera la carga de los grupos ionizables del sitio activo; la temperatura afecta a la flexibilidad de la estructura.',
    mode: 'assign',
    samples: [
      { name: 'Pepsina', clue: 'Estómago: medio muy ácido, temperatura corporal.', answer: 'pH 2 · 37 °C' },
      { name: 'Tripsina', clue: 'Intestino delgado: medio ligeramente alcalino.', answer: 'pH 8 · 37 °C' },
      { name: 'Taq ADN-polimerasa', clue: 'Bacteria termófila de fuentes calientes.', answer: 'pH 7,5 · 75 °C' }
    ],
    options: ['pH 2 · 37 °C', 'pH 8 · 37 °C', 'pH 7,5 · 75 °C', 'pH 5 · 20 °C', 'pH 10 · 60 °C']
  },

  /* ===== ESTACIÓN 4: ORDENAR ===== */
  {
    id: 'o1', chapter: 3, type: 'order',
    title: 'Glucólisis desordenada',
    brief: 'Haz clic en los pasos en el orden en que ocurren. Puedes devolver un paso con clic o recolocarlo con ▲ ▼.',
    hint: 'Primero se gasta ATP para fosforilar y activar la glucosa; al final se recupera ATP. La aldolasa rompe la molécula por la mitad.',
    lesson: 'La glucólisis invierte 2 ATP al inicio y obtiene 4 al final: balance neto de 2 ATP y 2 NADH por glucosa.',
    steps: [
      { id: 'g1', text: 'La hexoquinasa fosforila la glucosa: nace la glucosa-6-fosfato.', why: 'Fosforilar «atrapa» la glucosa dentro de la célula y la activa.' },
      { id: 'g2', text: 'Se isomeriza la glucosa-6-fosfato a fructosa-6-fosfato.', why: 'La isomeración prepara la molécula para una segunda fosforilación.' },
      { id: 'g3', text: 'La PFK añade otro fosfato: fructosa-1,6-bisfosfato.', why: 'La fosfofructoquinasa es el paso de control principal de la vía.' },
      { id: 'g4', text: 'La aldolasa separa la molécula en dos triosas.', why: 'Seis carbonos se dividen en dos fragmentos de tres carbonos.' },
      { id: 'g5', text: 'Las triosas se oxidan hasta piruvato, con ATP y NADH.', why: 'Aquí se obtiene la energía neta de la glucólisis.' }
    ]
  },
  {
    id: 'o2', chapter: 3, type: 'order',
    title: 'El ciclo de Krebs',
    brief: 'El acetil-CoA entra en el ciclo. Ordena los acontecimientos desde la formación de citrato hasta la regeneración del oxalacetato.',
    hint: 'El ciclo empieza cuando el acetil-CoA se une al oxalacetato; termina cuando el oxalacetato vuelve a estar disponible.',
    lesson: 'El ciclo de Krebs libera CO₂ y genera NADH y FADH₂ por cada acetil-CoA; es el centro del metabolismo energético.',
    steps: [
      { id: 'k1', text: 'El acetil-CoA se une al oxalacetato y se forma citrato.', why: 'Es la entrada de los dos carbonos del acetilo al ciclo.' },
      { id: 'k2', text: 'El citrato se isomeriza a isocitrato.', why: 'La aconitasa reordena el grupo hidroxilo.' },
      { id: 'k3', text: 'Se libera CO₂ y aparece el α-cetoglutarato, con NADH.', why: 'Primera descarboxilación oxidativa del ciclo.' },
      { id: 'k4', text: 'Se forma succinil-CoA y después succinato, con GTP/ATP.', why: 'La ruptura del tioéster del succinil-CoA aporta energía.' },
      { id: 'k5', text: 'Succinato → fumarato → malato → oxalacetato.', why: 'Se regenera la molécula que recibe al siguiente acetil-CoA.' }
    ]
  },
  {
    id: 'o3', chapter: 3, type: 'order',
    title: 'Cadena de transporte de electrones',
    brief: 'Seis eventos en la membrana mitocondrial interna. El orden importa: los electrones pasan de una molécula a la siguiente hasta llegar al oxígeno.',
    hint: 'Los electrones salen del NADH, pasan por la ubiquinona y el citocromo c, y terminan en el oxígeno. El bombeo de protones crea el gradiente que fabrica ATP.',
    lesson: 'El oxígeno es el aceptor final de electrones y se reduce a agua. Sin él, la cadena se detiene y la célula depende de la fermentación.',
    steps: [
      { id: 'e1', text: 'El NADH entrega sus electrones al Complejo I.', why: 'El Complejo I es la puerta de entrada de los electrones del NADH.' },
      { id: 'e2', text: 'La ubiquinona (Q) recibe los electrones y los lleva al Complejo III.', why: 'La ubiquinona es móvil dentro de la membrana.' },
      { id: 'e3', text: 'El citocromo c transporta los electrones al Complejo IV.', why: 'Otro transportador móvil, esta vez en la cara externa.' },
      { id: 'e4', text: 'Los complejos I, III y IV bombean H⁺ fuera de la matriz.', why: 'El gradiente de protones es la energía almacenada en forma de potencial.' },
      { id: 'e5', text: 'El O₂ acepta los electrones y se reduce a H₂O.', why: 'El oxígeno es el aceptor final; por eso necesitamos respirar.' },
      { id: 'e6', text: 'El H⁺ vuelve por la ATP sintasa y se fabrica ATP.', why: 'La quimiosmosis convierte el gradiente en ATP.' }
    ]
  },

  /* ===== ESTACIÓN 5: PURIFICACIÓN ===== */
  {
    id: 'p1', chapter: 4, type: 'method',
    title: 'Primeros pasos del laboratorio',
    brief: 'Lee cada situación y elige la técnica adecuada. Piensa en qué propiedad física se está aprovechando.',
    hint: 'Separar por masa/densidad → centrifugación. Quitar iones pequeños usando una membrana semipermeable → diálisis.',
    lesson: 'Una purificación suele empezar por métodos gruesos (centrifugación) y terminar con métodos de alta resolución.',
    questions: [
      {
        q: '1) El cultivo tiene células, restos de medio y burbujas. ¿Primera separación rápida?',
        clues: ['Quieres separar sólidos de líquido por masa antes de lisar las células.'],
        options: [
          { label: 'Centrifugación diferencial', ok: true, why: 'Las células más densas sedimentan primero según su tamaño y masa.' },
          { label: 'Cromatografía de afinidad', ok: false, why: 'La afinidad requiere una etiqueta o ligandos; es un paso fino, no inicial.' },
          { label: 'Diálisis', ok: false, why: 'La diálisis elimina iones pequeños, no retira células enteras.' },
          { label: 'Electroforesis SDS-PAGE', ok: false, why: 'Es un método analítico, no preparativo de volúmenes grandes.' }
        ]
      },
      {
        q: '2) La proteína ya está aislada, pero la disolución tiene demasiada sal. ¿Cómo la cambias de buffer?',
        clues: ['Hay que retener la proteína y dejar escapar sales y iones pequeños.'],
        options: [
          { label: 'Diálisis', ok: true, why: 'La membrana semipermeable deja pasar iones pequeños y retiene la proteína.' },
          { label: 'Filtración por gel', ok: false, why: 'Separa por tamaño entre macromoléculas; no es el método típico para desalar.' },
          { label: 'Cristalización', ok: false, why: 'Cristalizar sirve para obtener cristales, no para cambiar el buffer.' },
          { label: 'Centrifugación', ok: false, why: 'La sal está disuelta: no sedimenta con una centrifugación normal.' }
        ]
      }
    ]
  },
  {
    id: 'p2', chapter: 4, type: 'method',
    title: 'Elegir la columna',
    brief: 'Tres muestras, tres columnas. Fíjate en la propiedad que destaca de cada caso: afinidad, carga o tamaño.',
    hint: 'Etiqueta His → afinidad con Ni²⁺. Cargas distintas → intercambio iónico. Tamaños distintos → filtración por gel.',
    lesson: 'Cada cromatografía explota una propiedad distinta: unión específica, carga eléctrica o tamaño hidrodinámico.',
    questions: [
      {
        q: '1) Tu enzima lleva una etiqueta de histidinas (His-tag). ¿Qué columna la captura en un paso?',
        clues: ['Las histidinas se unen fuertemente a iones metálicos inmovilizados.'],
        options: [
          { label: 'Cromatografía de afinidad (Ni-NTA)', ok: true, why: 'El Ni²⁺ inmovilizado captura la His-tag y se eluye con imidazol.' },
          { label: 'Intercambio iónico', ok: false, why: 'Separaría por carga global, no por la etiqueta específica.' },
          { label: 'Filtración por gel', ok: false, why: 'Solo distingue tamaños; la etiqueta apenas cambia el tamaño.' },
          { label: 'Centrifugación por gradiente', ok: false, why: 'Separa por densidad, no por afinidad.' }
        ]
      },
      {
        q: '2) Dos proteínas tienen tamaños parecidos pero cargas distintas a pH 7.',
        clues: ['Cambia el pH del buffer y la unión a la columna cambiará.'],
        options: [
          { label: 'Cromatografía de intercambio iónico', ok: true, why: 'Una resina cargada retiene las proteínas según su carga neta.' },
          { label: 'Filtración por gel', ok: false, why: 'Con tamaños parecidos, la exclusión por tamaño no las separa.' },
          { label: 'Cromatografía de afinidad', ok: false, why: 'No hay un ligando específico descrito en el caso.' },
          { label: 'Diálisis', ok: false, why: 'La diálisis no separa dos proteínas entre sí.' }
        ]
      },
      {
        q: '3) Quieres separar proteínas grandes de pequeñas con una columna de poros controlados.',
        clues: ['Las grandes no entran en los poros y salen primero.'],
        options: [
          { label: 'Filtración por gel (exclusión por tamaño)', ok: true, why: 'Las moléculas grandes se excluyen de los poros y eluyen antes.' },
          { label: 'Intercambio iónico', ok: false, why: 'Necesitarías una diferencia de carga, no de tamaño.' },
          { label: 'Electroforesis SDS-PAGE', ok: false, why: 'Es análisis, no una columna preparativa.' },
          { label: 'Afinidad', ok: false, why: 'No hay un ligando específico en este enunciado.' }
        ]
      }
    ]
  },
  {
    id: 'p3', chapter: 4, type: 'method',
    title: 'Control de calidad final',
    brief: 'Última estación. Verifica la muestra, separa orgánulos y deja la enzima lista para almacenar.',
    hint: 'El peso molecular de subunidades se revisa con SDS-PAGE; los orgánulos por densidad, con gradiente; la forma estable y concentrada es un cristal.',
    lesson: 'Un buen protocolo combina técnicas preparativas y analíticas: primero separar, después comprobar y finalmente estabilizar.',
    questions: [
      {
        q: '1) Necesitas confirmar pureza y conocer el peso molecular de cada subunidad.',
        clues: ['El SDS desnaturaliza y da carga negativa proporcional a la masa.'],
        options: [
          { label: 'Electroforesis SDS-PAGE', ok: true, why: 'Las proteínas migran según su masa: permite ver bandas y estimar pesos.' },
          { label: 'Filtración por gel', ok: false, why: 'Da tamaño aparente en disolución, no un perfil de bandas de subunidades.' },
          { label: 'Cristalización', ok: false, why: 'No es un método analítico de pureza ni de peso molecular.' },
          { label: 'Diálisis', ok: false, why: 'Cambia el buffer pero no revela la composición.' }
        ]
      },
      {
        q: '2) Quieres separar núcleos, mitocondrias y ribosomas según su densidad.',
        clues: ['Necesitas un medio con un gradiente de densidad y una centrifugada larga.'],
        options: [
          { label: 'Centrifugación por gradiente de densidad', ok: true, why: 'Cada orgánulo se detiene donde su densidad coincide con la del medio (isopicna).' },
          { label: 'Intercambio iónico', ok: false, why: 'Separa proteínas por carga, no orgánulos por densidad.' },
          { label: 'SDS-PAGE', ok: false, why: 'Destruye la estructura y no separa orgánulos intactos.' },
          { label: 'Cristalización', ok: false, why: 'No separa orgánulos.' }
        ]
      },
      {
        q: '3) La enzima termoestable debe quedar concentrada, estable y almacenable.',
        clues: ['Buscas un estado sólido ordenado, no una disolución diluida.'],
        options: [
          { label: 'Cristalización', ok: true, why: 'Los cristales son una forma concentrada y estable de la proteína.' },
          { label: 'Filtración por gel', ok: false, why: 'Es una separación, no un método de almacenamiento final.' },
          { label: 'Diálisis', ok: false, why: 'Deja la proteína en disolución; no la concentra por sí sola.' },
          { label: 'Centrifugación diferencial', ok: false, why: 'Solo separa por sedimentación; no cristaliza.' }
        ]
      }
    ]
  }
];

/* ------------------------- ESTADO ------------------------- */
const state = {
  screen: 'title',
  idx: 0,
  solved: [],
  attempts: 0,
  hints: 0,
  elapsed: 0,
  finished: false,
  answered: false,
  hintShown: false,
  match: null,
  coeffs: [],
  condOk: false,
  orderSeq: [],
  methodSel: {}
};

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.solved)) return null;
    return data;
  } catch (e) { return null; }
}
function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      solved: state.solved, attempts: state.attempts,
      hints: state.hints, elapsed: state.elapsed
    }));
  } catch (e) { /* almacenamiento no disponible */ }
}
function updateContinueButton() {
  const save = loadSave();
  const btn = $('#continueBtn');
  btn.hidden = !save || save.solved.length === 0;
  if (!btn.hidden) {
    const next = Math.min(save.solved.length + 1, PUZZLES.length);
    btn.textContent = '↻ CONTINUAR · PRUEBA ' + String(next).padStart(2, '0');
  }
}

/* ------------------------- PANTALLAS ------------------------- */
function showScreen(name) {
  $$('.screen').forEach(s => s.classList.remove('active'));
  $('#screen-' + name).classList.add('active');
  state.screen = name;
  if (name === 'title') updateContinueButton();
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

function startGame(resume) {
  const save = resume ? loadSave() : null;
  state.solved = save ? save.solved.filter(id => PUZZLES.some(p => p.id === id)) : [];
  state.attempts = save ? (save.attempts || 0) : 0;
  state.hints = save ? (save.hints || 0) : 0;
  state.elapsed = save ? (save.elapsed || 0) : 0;
  state.finished = false;
  state.idx = Math.min(state.solved.length, PUZZLES.length - 1);
  if (state.solved.length >= PUZZLES.length) { endGame(); return; }
  showScreen('game');
  renderPuzzle();
  beep(440, .1);
}

function nextPuzzle() {
  state.idx++;
  if (state.idx >= PUZZLES.length) { endGame(); return; }
  renderPuzzle();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function endGame() {
  state.finished = true;
  persist();
  const rank = state.attempts <= 6 ? 'CALIFICACIÓN: CIENTÍFICA DE PRECISIÓN ★★★'
    : state.attempts <= 15 ? 'CALIFICACIÓN: INVESTIGADORA METÓDICA ★★☆'
      : 'CALIFICACIÓN: MAESTRA DEL MÉTODO CIENTÍFICO ★★★';
  $('#endStats').innerHTML =
    '<div><b>' + fmtTime(state.elapsed) + '</b><span>TIEMPO TOTAL</span></div>' +
    '<div><b>' + state.attempts + '</b><span>INTENTOS</span></div>' +
    '<div><b>' + state.hints + '</b><span>PISTAS USADAS</span></div>';
  $('#endRank').textContent = rank;
  showScreen('end');
  soundOk();
}

/* ------------------------- FEEDBACK ------------------------- */
function showFeedback(ok, title, text) {
  const box = $('#feedback');
  box.hidden = false;
  box.className = 'feedback ' + (ok ? 'ok' : 'bad');
  box.innerHTML = '<b>' + (ok ? '✓ ' : '✗ ') + title + '</b>' + text;
  box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function complete(ok, lesson, extraTitle) {
  if (state.answered) return;
  if (!ok) {
    state.attempts++;
    persist();
    soundBad();
    showFeedback(false, extraTitle || 'AÚN NO ENCAJA', lesson);
    return;
  }
  state.answered = true;
  if (!state.solved.includes(PUZZLES[state.idx].id)) state.solved.push(PUZZLES[state.idx].id);
  persist();
  soundOk();
  $('#checkBtn').disabled = true;
  $('#hintBtn').disabled = true;
  $('#hintBtn').textContent = state.hintShown ? '✓ PISTA USADA' : '✓ SIN PISTA';
  showFeedback(true, '¡CORRECTO!', lesson);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-primary';
  btn.textContent = state.idx === PUZZLES.length - 1 ? 'VER INFORME FINAL ▶' : 'CONTINUAR ▶';
  btn.addEventListener('click', nextPuzzle);
  $('#feedback').appendChild(btn);
}

/* ------------------------- RENDER PRINCIPAL ------------------------- */
function renderPuzzle() {
  const p = PUZZLES[state.idx];
  const chap = CHAPTERS[p.chapter];
  state.answered = false;
  state.hintShown = false;

  $('#chapterBadge').textContent = chap.badge;
  $('#chapterName').textContent = chap.name;
  $('#counter').textContent = String(state.idx + 1).padStart(2, '0') + '/' + PUZZLES.length;
  $('#progressBar').style.width = (state.solved.length / PUZZLES.length * 100) + '%';
  $('#sceneLine').textContent = chap.line;
  $('#puzzleKicker').textContent = 'PRUEBA ' + (state.idx + 1) + ' DE ' + PUZZLES.length;
  $('#puzzle-title').textContent = p.title;
  $('#puzzleBrief').textContent = p.brief;
  $('#typeBadge').textContent = TYPE_LABEL[p.type];

  const fb = $('#feedback');
  fb.hidden = true; fb.innerHTML = '';
  const hb = $('#hintBox');
  hb.hidden = true; hb.innerHTML = '';
  $('#hintBtn').disabled = false;
  $('#hintBtn').textContent = '💡 PISTA';
  $('#checkBtn').hidden = p.type === 'match';
  $('#checkBtn').disabled = false;
  $('#checkBtn').textContent = '✓ COMPROBAR';

  const body = $('#puzzleBody');
  body.innerHTML = '';

  if (p.type === 'match') renderMatch(p, body);
  else if (p.type === 'balance') renderBalance(p, body);
  else if (p.type === 'conditions') renderConditions(p, body);
  else if (p.type === 'order') renderOrder(p, body);
  else if (p.type === 'method') renderMethod(p, body);
}

/* ------------------------- 1. EMPAREJAR ------------------------- */
function renderMatch(p, body) {
  state.match = { picked: null, done: new Set() };
  const left = shuffle(p.pairs.map((pair, id) => ({ pair, id })), seedOf(p.id + 'izq'));
  const right = shuffle(p.pairs.map((pair, id) => ({ pair, id })), seedOf(p.id + 'der'));

  body.innerHTML =
    '<div class="pill">SELECCIONA UNA ENZIMA Y DESPUÉS SU SUSTRATO · ' + p.pairs.length + ' PAREJAS</div>' +
    '<div class="match-grid">' +
      '<div class="match-col"><div class="match-head">ENZIMA</div>' +
        left.map(x => '<button class="card" type="button" data-side="L" data-id="' + x.id + '">' +
          '<span class="card-icon">E</span><span>' + x.pair.a + '<small>enzima</small></span></button>').join('') +
      '</div>' +
      '<div class="arrow-col" aria-hidden="true">→</div>' +
      '<div class="match-col"><div class="match-head">SUSTRATO</div>' +
        right.map(x => '<button class="card" type="button" data-side="R" data-id="' + x.id + '">' +
          '<span class="card-icon">S</span><span>' + x.pair.b + '<small>sustrato</small></span></button>').join('') +
      '</div>' +
    '</div>';

  body.onclick = ev => {
    const btn = ev.target.closest('.card');
    if (!btn) return;
    handleMatchClick(p, btn);
  };
}

function clearMatchSelection() {
  $$('#puzzleBody .card.selected').forEach(c => c.classList.remove('selected'));
  state.match.picked = null;
}

function handleMatchClick(p, btn) {
  if (state.answered) return;
  const m = state.match;
  const side = btn.dataset.side;
  const id = Number(btn.dataset.id);
  if (m.done.has(id)) return;
  soundClick();

  if (m.picked && m.picked.side === side && m.picked.id === id) { clearMatchSelection(); return; }
  if (!m.picked || m.picked.side === side) {
    clearMatchSelection();
    m.picked = { side, id };
    btn.classList.add('selected');
    return;
  }

  if (m.picked.id === id) {
    m.done.add(id);
    clearMatchSelection();
    $$('#puzzleBody .card[data-id="' + id + '"]').forEach(card => {
      card.classList.add('locked');
      card.disabled = true;
      const small = card.querySelector('small');
      if (small) small.textContent = p.pairs[id].note;
    });
    beep(720, .09);
    if (m.done.size === p.pairs.length) complete(true, p.lesson);
  } else {
    state.attempts++;
    persist();
    soundBad();
    btn.classList.add('wrong');
    const el = btn;
    setTimeout(() => el.classList.remove('wrong'), 420);
    const other = $('#puzzleBody .card.selected');
    if (other) {
      other.classList.add('wrong');
      setTimeout(() => other.classList.remove('wrong'), 420);
    }
    $('#sceneLine').textContent = '«Esas dos no encajan. Mira el nombre de la enzima otra vez.»';
  }
}

/* ------------------------- 2. BALANCEAR ------------------------- */
function renderBalance(p, body) {
  state.coeffs = p.items.map(it => it.start);
  let arrow = false;
  let html = '<div class="pill">LA TABLA CUENTA LOS ÁTOMOS A MEDIDA QUE CAMBIAS LOS COEFICIENTES</div><div class="equation">';
  p.items.forEach((it, i) => {
    if (it.side === 'R' && !arrow) { html += '<span class="op" aria-hidden="true">→</span>'; arrow = true; }
    html += '<div class="molecule">' +
      '<div class="coeff">' +
        '<button type="button" data-act="dec" data-i="' + i + '" aria-label="Bajar coeficiente de ' + it.label + '">−</button>' +
        '<b id="coef-' + i + '">' + state.coeffs[i] + '</b>' +
        '<button type="button" data-act="inc" data-i="' + i + '" aria-label="Subir coeficiente de ' + it.label + '">+</button>' +
      '</div>' +
      '<div class="formula">' + it.formula + '</div>' +
      '<span class="mol-name">' + it.label + '</span>' +
    '</div>';
    if (i < p.items.length - 1 && p.items[i + 1].side === it.side) html += '<span class="op" aria-hidden="true">+</span>';
  });
  html += '</div><table class="atom-table"><thead><tr><th>ELEMENTO</th><th>IZQUIERDA</th><th>DERECHA</th><th>ESTADO</th></tr></thead>' +
    '<tbody id="atomRows"></tbody></table>' +
    '<p class="calc-note">Coeficiente = número de moléculas. El 1 no se escribe en una ecuación, pero aquí se muestra para contar.</p>';
  body.innerHTML = html;
  body.onclick = ev => {
    const btn = ev.target.closest('button[data-act]');
    if (!btn) return;
    const i = Number(btn.dataset.i);
    const dir = btn.dataset.act === 'inc' ? 1 : -1;
    const next = state.coeffs[i] + dir;
    if (next < 1 || next > p.items[i].max) return;
    state.coeffs[i] = next;
    soundClick();
    updateBalance(p);
  };
  updateBalance(p);
}

function countAtoms(p, side) {
  const totals = {};
  p.items.forEach((it, i) => {
    if (it.side !== side) return;
    Object.entries(it.atoms).forEach(([el, n]) => {
      totals[el] = (totals[el] || 0) + n * state.coeffs[i];
    });
  });
  return totals;
}

function updateBalance(p) {
  p.items.forEach((_, i) => { $('#coef-' + i).textContent = state.coeffs[i]; });
  const L = countAtoms(p, 'L');
  const R = countAtoms(p, 'R');
  const order = ['C', 'H', 'O', 'N', 'P', 'S'];
  const elements = order.filter(e => (e in L) || (e in R));
  let allOk = true;
  $('#atomRows').innerHTML = elements.map(el => {
    const a = L[el] || 0, b = R[el] || 0;
    const ok = a === b;
    if (!ok) allOk = false;
    return '<tr><td class="el">' + el + '</td>' +
      '<td class="' + (ok ? 'ok' : 'bad') + '">' + a + '</td>' +
      '<td class="' + (ok ? 'ok' : 'bad') + '">' + b + '</td>' +
      '<td class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'IGUAL ✓' : 'DISTINTO ✗') + '</td></tr>';
  }).join('');
  state.balanceOk = allOk;
}

/* ------------------------- 3. CONDICIONES ------------------------- */
function stability(value, target, span) {
  const [lo, hi] = target;
  if (value >= lo && value <= hi) return 100;
  const d = value < lo ? lo - value : value - hi;
  return Math.max(0, Math.round(100 - (d / span) * 100));
}

function renderConditions(p, body) {
  if (p.mode === 'assign') { renderAssign(p, body); return; }
  state.condMode = 'sliders';
  let html = '<div class="pill">PROTEÍNA: ' + p.protein.toUpperCase() + ' · AJUSTA Y COMPRUEBA</div><div class="cond-grid">';
  html += '<div class="protein-view"><div id="proteinShape" class="protein-shape"></div>' +
    '<div id="proteinState" class="protein-state">CONFORMACIÓN NATIVA</div>' +
    '<div style="font-size:9px;color:var(--muted)">ESTABILIDAD: <span id="stabText">—</span></div></div>';
  html += '<div class="cond-controls">';
  p.controls.forEach(c => {
    const val = c.start.toFixed(c.decimals);
    html += '<div class="ctrl"><div class="ctrl-top"><span>' + c.label.toUpperCase() + '</span>' +
      '<b><span id="val-' + c.key + '">' + val + '</span>' + c.unit + '</b></div>' +
      '<input id="cond-' + c.key + '" type="range" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + c.start + '" aria-label="' + c.label + '">' +
      '<div class="ctrl-scale"><span>' + c.min + c.unit + '</span><span>' + c.max + c.unit + '</span></div>' +
      '<div id="meter-' + c.key + '" class="meter"><i style="width:0%"></i></div></div>';
  });
  if (p.locked) html += '<div class="locked-cond">' + p.locked + '</div>';
  html += '</div></div>';
  body.innerHTML = html;

  p.controls.forEach(c => {
    const input = $('#cond-' + c.key);
    input.addEventListener('input', () => {
      soundClick();
      updateConditions(p);
    });
    input.addEventListener('change', () => updateConditions(p));
  });
  updateConditions(p);
}

function updateConditions(p) {
  let worst = 100;
  let allOk = true;
  p.controls.forEach(c => {
    const v = Number($('#cond-' + c.key).value);
    $('#val-' + c.key).textContent = v.toFixed(c.decimals);
    const s = stability(v, c.target, c.span);
    worst = Math.min(worst, s);
    if (v < c.target[0] || v > c.target[1]) allOk = false;
    const meter = $('#meter-' + c.key);
    meter.firstElementChild.style.width = s + '%';
    meter.className = 'meter' + (s < 60 ? ' denat' : s < 100 ? ' warn' : '');
  });
  const shape = $('#proteinShape');
  const label = $('#proteinState');
  const cls = worst >= 100 ? '' : worst >= 60 ? ' warn' : ' denat';
  shape.className = 'protein-shape' + cls;
  label.className = 'protein-state' + cls;
  label.textContent = worst >= 100 ? 'CONFORMACIÓN NATIVA' : worst >= 60 ? 'ESTRUCTURA TENSIONADA' : 'PROTEÍNA DESNATURALIZADA';
  $('#stabText').textContent = worst + '%';
  state.condOk = allOk;
}

function renderAssign(p, body) {
  state.condMode = 'assign';
  let html = '<div class="pill">SELECCIONA EL AMBIENTE CORRECTO PARA CADA MUESTRA</div><div class="assign-list">';
  p.samples.forEach((s, i) => {
    html += '<div class="assign-row"><div class="sample"><b>' + s.name + '</b><small>' + s.clue + '</small></div>' +
      '<select data-sample="' + i + '" aria-label="Condiciones para ' + s.name + '">' +
      '<option value="">— ELIGE CONDICIONES —</option>' +
      p.options.map(o => '<option value="' + o + '">' + o + '</option>').join('') +
      '</select></div>';
  });
  html += '</div>';
  body.innerHTML = html;
  body.onchange = () => updateAssign(p);
  updateAssign(p);
}

function updateAssign(p) {
  state.condOk = p.samples.every((s, i) => {
    const sel = $('select[data-sample="' + i + '"]');
    return sel && sel.value === s.answer;
  });
}

/* ------------------------- 4. ORDENAR ------------------------- */
function renderOrder(p, body) {
  state.orderSeq = [];
  const ids = p.steps.map(s => s.id);
  state.orderPool = shuffle(ids, seedOf(p.id + 'pasos'));
  drawOrder(p, body);
}

function drawOrder(p, body) {
  const byId = Object.fromEntries(p.steps.map(s => [s.id, s]));
  const poolHtml = state.orderPool.length
    ? state.orderPool.map(id => '<button class="step" type="button" data-act="add" data-id="' + id + '">' +
        '<span class="num">+</span><span class="txt">' + byId[id].text + '</span></button>').join('')
    : '<p class="empty-note">Todos los pasos están colocados.</p>';
  const seqHtml = state.orderSeq.length
    ? state.orderSeq.map((id, idx) => '<div class="step" style="cursor:default">' +
        '<span class="num">' + (idx + 1) + '</span><span class="txt">' + byId[id].text + '</span>' +
        '<span class="mv"><button type="button" data-act="up" data-id="' + id + '" aria-label="Mover arriba">▲</button>' +
        '<button type="button" data-act="remove" data-id="' + id + '" aria-label="Quitar paso">×</button>' +
        '<button type="button" data-act="down" data-id="' + id + '" aria-label="Mover abajo">▼</button></span></div>').join('')
    : '<p class="empty-note">Haz clic en un paso de la izquierda para colocarlo aquí.</p>';

  body.innerHTML =
    '<div class="pill">HAZ CLIC EN LOS PASOS EN ORDEN · USA ▲ ▼ PARA CORREGIR</div>' +
    '<div class="order-cols"><div class="order-col"><h3>PASOS DISPONIBLES</h3>' + poolHtml + '</div>' +
    '<div class="order-col"><h3>SECUENCIA PROPUESTA</h3>' + seqHtml + '</div></div>';

  body.onclick = ev => {
    const btn = ev.target.closest('button[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    const id = btn.dataset.id;
    soundClick();
    if (act === 'add') {
      const i = state.orderPool.indexOf(id);
      if (i >= 0) { state.orderPool.splice(i, 1); state.orderSeq.push(id); }
    } else if (act === 'remove') {
      const i = state.orderSeq.indexOf(id);
      if (i >= 0) { state.orderSeq.splice(i, 1); state.orderPool.push(id); }
    } else if (act === 'up' || act === 'down') {
      const i = state.orderSeq.indexOf(id);
      const j = act === 'up' ? i - 1 : i + 1;
      if (i >= 0 && j >= 0 && j < state.orderSeq.length) {
        [state.orderSeq[i], state.orderSeq[j]] = [state.orderSeq[j], state.orderSeq[i]];
      }
    }
    drawOrder(p, body);
  };
}

/* ------------------------- 5. PURIFICACIÓN ------------------------- */
function renderMethod(p, body) {
  state.methodSel = {};
  let html = '<div class="pill">ELIGE UNA RESPUESTA POR CADA SITUACIÓN</div>';
  p.questions.forEach((q, qi) => {
    html += '<div class="method-q"><h3>' + q.q + '</h3>' +
      '<ul class="clues">' + q.clues.map(c => '<li>' + c + '</li>').join('') + '</ul><div class="opt-grid">' +
      q.options.map((o, oi) => '<button class="opt" type="button" data-q="' + qi + '" data-o="' + oi + '">' + o.label + '</button>').join('') +
      '</div></div>';
  });
  body.innerHTML = html;
  body.onclick = ev => {
    const btn = ev.target.closest('.opt');
    if (!btn) return;
    const qi = Number(btn.dataset.q), oi = Number(btn.dataset.o);
    state.methodSel[qi] = oi;
    soundClick();
    $$('.opt', body).forEach(b => b.classList.remove('picked', 'correct', 'incorrect'));
    btn.classList.add('picked');
  };
}

/* ------------------------- COMPROBAR RESPUESTA ------------------------- */
function checkAnswer() {
  if (state.answered) return;
  const p = PUZZLES[state.idx];
  if (p.type === 'balance') {
    if (!state.balanceOk) {
      const L = countAtoms(p, 'L'), R = countAtoms(p, 'R');
      const bad = Object.keys(L).concat(Object.keys(R)).filter((e, i, a) => a.indexOf(e) === i && L[e] !== R[e]);
      const detail = bad.map(e => e + ': ' + (L[e] || 0) + ' a la izquierda, ' + (R[e] || 0) + ' a la derecha').join('. ');
      complete(false, 'Los átomos todavía no coinciden. ' + detail + '. Ajusta los coeficientes y vuelve a mirar la tabla.', 'RECUENTA LOS ÁTOMOS');
    } else {
      complete(true, p.lesson);
    }
    return;
  }
  if (p.type === 'conditions') {
    if (state.condOk) complete(true, p.lesson);
    else {
      const msg = state.condMode === 'assign'
        ? 'Alguna muestra está en el ambiente equivocado. Recuerda: estómago ácido, intestino alcalino, bacterias termófilas calientes.'
        : 'La proteína sigue tensionada o desnaturalizada. Busca el rango indicado por las pistas y comprueba que la barra llegue al 100 %.';
      complete(false, msg, 'CONDICIONES INCORRECTAS');
    }
    return;
  }
  if (p.type === 'order') {
    const correct = p.steps.map(s => s.id);
    if (state.orderSeq.length !== correct.length) {
      complete(false, 'Coloca todos los pasos antes de comprobar. Te faltan ' + (correct.length - state.orderSeq.length) + '.', 'SECUENCIA INCOMPLETA');
      return;
    }
    const wrongAt = correct.findIndex((id, i) => state.orderSeq[i] !== id);
    if (wrongAt === -1) complete(true, p.lesson);
    else {
      const expected = p.steps[wrongAt];
      complete(false, 'En el paso ' + (wrongAt + 1) + ' esperábamos: «' + expected.text + '». Pista: ' + expected.why, 'EL ORDEN NO ENCAJA');
    }
    return;
  }
  if (p.type === 'method') {
    let firstWrong = null;
    p.questions.forEach((q, qi) => {
      const chosen = state.methodSel[qi];
      if (chosen === undefined || !q.options[chosen].ok) {
        if (!firstWrong) firstWrong = q;
      }
    });
    if (!firstWrong) { complete(true, p.lesson); return; }
    $$('.opt').forEach(b => {
      const q = p.questions[Number(b.dataset.q)];
      const o = q.options[Number(b.dataset.o)];
      b.classList.remove('picked');
      if (o.ok) b.classList.add('correct');
      else if (state.methodSel[Number(b.dataset.q)] === Number(b.dataset.o)) b.classList.add('incorrect');
    });
    const chosen = state.methodSel[p.questions.indexOf(firstWrong)];
    const why = chosen !== undefined && !firstWrong.options[chosen].ok
      ? firstWrong.options[chosen].why
      : 'Ninguna respuesta elegida es correcta.';
    complete(false, why + ' Las respuestas correctas quedan marcadas en verde. Prueba de nuevo.', 'MÉTODO INCORRECTO');
    state.answered = false;
    $('#checkBtn').disabled = false;
    return;
  }
}

/* ------------------------- INICIALIZACIÓN ------------------------- */
makeSprite(SCIENTIST, 3, $('#brandSprite'));
makeSprite(SCIENTIST, 6, $('#titleScientist'));
makeSprite(FLASK, 4, $('#titleFlask'));
makeSprite(SCIENTIST, 3, $('#sceneScientist'));
makeSprite(FLASK, 4, $('#sceneFlask'));
makeSprite(SCIENTIST, 5, $('#endSprite'));

$('#startBtn').addEventListener('click', () => showScreen('story'));
$('#continueBtn').addEventListener('click', () => startGame(true));
$('#enterLabBtn').addEventListener('click', () => startGame(false));
$('#helpBtn').addEventListener('click', () => showScreen('help'));
$('#backTitleEndBtn').addEventListener('click', () => showScreen('title'));
$$('.back-title').forEach(b => b.addEventListener('click', () => showScreen('title')));
$('#menuBtn').addEventListener('click', () => { persist(); showScreen('title'); });
$('#checkBtn').addEventListener('click', checkAnswer);

$('#hintBtn').addEventListener('click', () => {
  if (state.hintShown) return;
  const p = PUZZLES[state.idx];
  state.hints++;
  state.hintShown = true;
  persist();
  const text = Array.isArray(p.hint) ? p.hint.join(' ') : p.hint;
  const box = $('#hintBox');
  box.hidden = false;
  box.innerHTML = '<b>PISTA DE LIRA:</b> ' + text;
  $('#hintBtn').disabled = true;
  $('#hintBtn').textContent = '✓ PISTA USADA';
  beep(700, .06, 'triangle');
});

$('#muteBtn').addEventListener('click', () => {
  muted = !muted;
  $('#muteBtn').textContent = muted ? '🔇' : '🔊';
  $('#muteBtn').setAttribute('aria-label', muted ? 'Activar sonido' : 'Silenciar sonido');
  if (!muted) beep(600, .06);
});

$('#resetBtn').addEventListener('click', () => {
  if (!confirm('¿Borrar todo el progreso guardado?')) return;
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* noop */ }
  state.solved = []; state.attempts = 0; state.hints = 0; state.elapsed = 0;
  updateContinueButton();
  beep(300, .12, 'sawtooth');
});

document.addEventListener('keydown', ev => {
  if (ev.key.toLowerCase() === 'm') $('#muteBtn').click();
  if (state.screen === 'game' && !$('#checkBtn').hidden &&
      (ev.key === 'Enter' && document.activeElement === document.body)) {
    checkAnswer();
  }
});

setInterval(() => {
  if (state.screen === 'game' && !state.finished) {
    state.elapsed++;
    $('#timer').textContent = fmtTime(state.elapsed);
    if (state.elapsed % 15 === 0) persist();
  }
}, 1000);

updateContinueButton();
$('#timer').textContent = '00:00';

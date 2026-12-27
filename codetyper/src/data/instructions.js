// src/data/instructions.js
// ── Contenido del panel de instrucciones ───────────────────────────────────────

export const INSTRUCTION_CARDS = [
  {
    id: "guia-completa",
    title: "Guía completa de CodeTyper",
    description: "Un resumen general de la app y acceso directo a todas las guías",
    color: "#89ddff",
    icon: "🧭",
    isIndex: true,
  },
  {
    id: "como-funciona",
    title: "Cómo funciona CodeTyper",
    description: "Aprende a usar el editor, navegar por niveles y guardar tu progreso",
    color: "#82aaff",
    icon: "⌨",
    content: [
      "CodeTyper valida cada pulsación en tiempo real contra el código del snippet. Un carácter correcto avanza el cursor; uno incorrecto se marca como error sin dejarte avanzar hasta corregirlo.",
      "Elige categoría (Programación, Idiomas, Mentalidad), lenguaje y dificultad desde el menú principal antes de empezar.",
      "Al terminar un snippet ves tus resultados: CPM, precisión y errores. Si has iniciado sesión, el resultado se guarda automáticamente y tu progreso avanza por fases.",
      "¿Te atascas en un carácter? Pulsa Tab para saltarlo: no cuenta como error, pero si saltas más del 10 % no hay nota ni se guarda. Y en el modo editor, si una letra lleva un acento que no está en el teclado español (ä, ř, ș, ß...), escribir la letra sin acento también se da por válido.",
    ],
  },
  {
    id: "acentos-y-caracteres-especiales",
    title: "Acentos y caracteres especiales",
    description: "Qué hacer si te atascas en un acento o símbolo raro: usa Tab para saltarlo y aprende qué acentos se aceptan sin cambiar de teclado",
    color: "#c792ea",
    icon: "🔤",
    content: [
      "Si te quedas atascado en un carácter que no encuentras en tu teclado, pulsa Tab: lo da por escrito y pasas al siguiente. Cuenta como salto, no como error; con más del 10 % de saltos no hay nota ni se guarda.",
      "En el modo editor, los acentos que el teclado español no tiene (ä, ö, ř, š, ș...) se aceptan escribiendo la misma letra sin el acento.",
      "La 'ß' alemana no es una letra rara ni una 'B': es el eszett, equivalente a una 's' fuerte. Tampoco está en el teclado español, así que en el modo editor se acepta una 's'.",
    ],
  },
  {
    id: "modo-audio",
    title: "Modo audio y dictado",
    description: "Activa la voz para que te lea cada línea al llegar a ella. Incluye botón de repetir",
    color: "#4ec994",
    icon: "🔊",
    content: [
      "El modo audio usa la síntesis de voz del navegador para leer en voz alta cada línea del snippet, con una voz del idioma si está disponible.",
      "Es especialmente útil en la categoría Idiomas: escuchas la pronunciación mientras practicas la escritura, reforzando oído y dedos a la vez.",
      "Usa el botón de repetir para volver a escuchar la línea tantas veces como necesites antes de escribirla.",
    ],
  },
  {
    id: "estadisticas-y-progreso",
    title: "Estadísticas y progreso",
    description: "Inicia sesión para guardar tu progreso. El panel de usuario muestra tu evolución por lenguaje",
    color: "#ffcb6b",
    icon: "📊",
  },
  {
    id: "lenguajes-y-colores",
    title: "Lenguajes y colores",
    description: "Qué significa cada color y qué lenguajes de programación e idiomas puedes practicar",
    color: "#ffcb6b",
    icon: "🎨",
    content: [
      "Cada lenguaje tiene un color de acento en el menú y durante la práctica, para que lo identifiques de un vistazo.",
      "En Programación: JavaScript, TypeScript, Python, SQL, Solidity, Java, C#, PowerShell, Bash y Cloud.",
      "En Idiomas: inglés, francés, alemán, portugués, rumano, italiano, japonés, checo, chino, ruso, griego, coreano y ucraniano, organizados por nivel de A1 a C2 y exámenes.",
    ],
  },
  {
    id: "memoria-muscular",
    title: "Por qué funciona este método",
    description: "Leer, interpretar, escribir y repetir. Así es como el cerebro aprende sintaxis de verdad",
    color: "#c792ea",
    icon: "🧠",
    content: [
      "Leer código no es lo mismo que poder escribirlo de memoria. Teclear carácter a carácter obliga al cerebro a procesar la sintaxis, no solo reconocerla.",
      "La repetición espaciada convierte patrones que antes requerían pensar (paréntesis, punto y coma, indentación) en memoria muscular automática.",
      "Por eso el progreso se mide en fases: cada fase representa un nivel real de automatización, no solo de sesiones completadas.",
    ],
  },
  {
    id: "sonido-teclado",
    title: "Sonidos de teclado mecánico",
    description: "Activa el sonido de un teclado mecánico mientras escribes y ajusta su volumen",
    color: "#f78c6c",
    icon: "🎹",
    content: [
      "Cada pulsación puede reproducir el sonido de un teclado mecánico.",
      "Actívalo desde la barra superior, Settings o el panel Audio. De momento hay un perfil disponible: Virtualzero.",
      "Puedes desactivarlo en cualquier momento si prefieres practicar en silencio.",
    ],
  },
  {
    id: "musica-y-ambiente",
    title: "Música y sonido ambiente",
    description: "Música de fondo y lluvia. Elige entre las pistas disponibles",
    color: "#ff5555",
    icon: "🎵",
    content: [
      "Practicar con un fondo sonoro ayuda a mantener el ritmo y la concentración durante sesiones largas.",
      "Elige entre las pistas de música y de lluvia disponibles; puedes combinarlas.",
      "El volumen de la música es independiente del de los sonidos de teclado, así que puedes ajustar cada uno a tu gusto.",
    ],
  },
  {
    id: "como-funciona-el-panel",
    title: "Panel de estadísticas",
    description: "CPM, precisión, fases de aprendizaje y evolución. Pulsa cada lenguaje para ver el detalle",
    color: "#82aaff",
    icon: "📈",
  },
  {
    id: "navegacion-teclado",
    title: "Navegación por teclado",
    description: "Elige y practica sin ratón. Tab para moverte, flechas para navegar, Enter para seleccionar",
    color: "#c792ea",
    icon: "⌨",
  },
  {
    id: "terminal-integrada",
    title: "Terminal integrada",
    description: "Accede directamente a cualquier snippet escribiendo su id, o busca por lenguaje y nivel. Escribe help para ver los comandos",
    color: "#4ec994",
    icon: "$",
  },
  {
    id: "comentarios-explicativos",
    title: "Comentarios explicativos",
    description: "Actívalos para que las líneas más reconocibles del snippet lleven un comentario en inglés explicando qué hacen",
    color: "#56b6c2",
    icon: "💬",
  },
];

export function getInstructionCard(id) {
  return INSTRUCTION_CARDS.find((c) => c.id === id);
}

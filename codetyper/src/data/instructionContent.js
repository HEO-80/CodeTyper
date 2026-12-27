// src/data/instructionContent.js
// ── Contenido detallado de cada página /instrucciones/[id] ────────────────────

export const INSTRUCTION_CONTENT = {
  "guia-completa": {
    intro:
      "Esta es la guía de CodeTyper: cómo funciona el editor, qué modos y ajustes tienes disponibles, y la ciencia detrás del método de práctica. Explora cualquier tema desde aquí abajo o desde el panel de la derecha.",
    sections: [
      {
        title: "Empieza por aquí",
        content:
          "Si es tu primera vez, entra en 'Cómo funciona CodeTyper' y 'Estadísticas y progreso' para entender el flujo básico de práctica y cómo se guarda tu avance.",
      },
      {
        title: "Personaliza tu práctica",
        content:
          "El modo audio, los sonidos de teclado mecánico y la música de ambiente te dejan adaptar la experiencia a como mejor te concentres.",
      },
      {
        title: "Por qué funciona",
        content:
          "'Lenguajes y colores' y 'Por qué funciona este método' explican la lógica visual y el método de aprendizaje detrás de CodeTyper.",
      },
    ],
  },

  "como-funciona": {
    intro:
      "CodeTyper convierte la práctica de sintaxis en un flujo simple de cuatro pasos: eliges qué escribir, lo escribes carácter a carácter, y ves al instante cómo de bien lo hiciste.",
    sections: [
      {
        title: "Selecciona un lenguaje",
        content:
          "Primero eliges la categoría: Programación, Idiomas o Mentalidad. Dentro de cada categoría eliges el lenguaje concreto — desde JavaScript o Python hasta francés o japonés — y el snippet que quieres practicar.",
      },
      {
        title: "Elige la dificultad",
        content:
          "En Programación la dificultad va de beginner a advanced; en Idiomas se mide por nivel real, de A1 a C2, además de un modo examen. Cada nivel ajusta la longitud y complejidad del snippet.",
      },
      {
        title: "Escribe el código",
        content:
          "Escribe carácter a carácter tal y como aparece en pantalla. Tab rellena la sangría del principio de línea y Enter salta de línea. Un error no te deja avanzar hasta que lo corriges, así que la precisión importa tanto como la velocidad.",
        code: "function greet(name) {\n\treturn `Hola, ${name}`;\n}",
        codeLang: "javascript",
      },
      {
        title: "Revisa tus resultados",
        content:
          "Al terminar el snippet ves tu CPM (caracteres por minuto), tu precisión y el tiempo total. Si has iniciado sesión, el resultado se guarda automáticamente y tu progreso avanza por fases.",
      },
      {
        title: "¿Atascado en un carácter? Usa Tab",
        content:
          "Si te quedas parado en un carácter que no encuentras en tu teclado, pulsa Tab: da el carácter por escrito y avanza al siguiente. No cuenta como error, pero sí como salto: si saltas más del 10 % del ejercicio, no hay nota ni se guarda la sesión. La sangría del principio de línea no cuenta.",
      },
      {
        title: "Acentos que no están en el teclado español",
        content:
          "En los snippets de Idiomas puede aparecer una letra con un acento que el teclado español no tiene (como ä, ö, ř, š, ș o ß). En el modo editor no hace falta cambiar de teclado: escribe la misma letra sin el acento y se acepta igual. En el modo terminal hay que escribir el carácter exacto o saltarlo con Tab. Los acentos que sí existen en el teclado español (á, é, í, ó, ú, ü, ñ) siguen pidiéndose tal cual, ya que esos sí puedes escribirlos directamente.",
      },
    ],
  },

  "acentos-y-caracteres-especiales": {
    intro:
      "Al practicar Idiomas te vas a encontrar letras que no existen en el teclado español. CodeTyper tiene dos salidas para que eso nunca sea un obstáculo: saltar el carácter con Tab o, en el modo editor, escribir la letra sin el acento.",
    sections: [
      {
        title: "¿Atascado? Pulsa Tab",
        content:
          "Si no encuentras un símbolo o acento en tu teclado, pulsa Tab: da el carácter por escrito y avanza al siguiente. No cuenta como error, pero sí como salto: si saltas más del 10 % del ejercicio, no hay nota ni se guarda la sesión. La sangría del principio de línea no cuenta.",
      },
      {
        title: "Acentos que no están en el teclado español",
        content:
          "Letras como ř, š o ș no se pueden escribir directamente desde un teclado español. En el modo editor no hace falta cambiar de teclado ni memorizar combinaciones: escribe la misma letra sin el acento (r, s...) y CodeTyper la acepta igual. En el modo terminal esta ayuda no está disponible: usa Tab.",
      },
      {
        title: "Los acentos que sí tiene el teclado español",
        content:
          "Á, é, í, ó, ú, ü, ñ, ¿ y ¡ se piden tal cual, con su acento — el teclado español los escribe directamente, así que no hay atajo para ellos.",
      },
      {
        title: "La 'ß' alemana no es una 'B'",
        content:
          "En los snippets de alemán aparece una letra con forma parecida a una 'B' minúscula: es la 'ß' (eszett), una letra propia del alfabeto alemán equivalente a una 's' fuerte, sin ninguna relación con la 'B'. No está en el teclado español ni en el inglés — igual que con el resto de acentos, en el modo editor escribe una 's' normal y se acepta como correcta.",
      },
    ],
  },

  "modo-audio": {
    intro:
      "El modo audio convierte cada snippet en dictado: escuchas cada línea al llegar a ella, con una voz del idioma si tu navegador la tiene.",
    sections: [
      {
        title: "Activa la voz",
        content:
          "En el modo editor hay un botón VOZ que activa el dictado. Al activarlo, CodeTyper lee en voz alta cada línea justo antes de que la escribas.",
      },
      {
        title: "Repite cuando lo necesites",
        content:
          "Si te pierdes algo, un botón de repetir vuelve a reproducir la línea actual tantas veces como quieras, sin penalizar tu progreso.",
      },
      {
        title: "Compatibilidad de navegador",
        content:
          "El modo audio funciona mejor en Chrome y Edge, que tienen el soporte más completo de síntesis de voz. En otros navegadores puede sonar distinto o no estar disponible.",
      },
      {
        title: "Idiomas con alfabetos distintos",
        content:
          "Los textos de japonés, chino y ruso están escritos en alfabeto latino (romanizados), así que puedes teclearlos y seguir el dictado aunque todavía no leas la escritura original. Griego, coreano y ucraniano usan su propio alfabeto y todavía no tienen voz propia en el dictado.",
      },
    ],
  },

  "estadisticas-y-progreso": {
    intro:
      "Puedes usar CodeTyper sin cuenta, pero si inicias sesión con Google o con email, tus sesiones de práctica se guardan automáticamente y tu progreso te sigue de dispositivo en dispositivo.",
    sections: [
      {
        title: "Cómo iniciar sesión",
        content:
          "Arriba a la izquierda del Navbar hay un botón con tu foto (o un icono si no tienes cuenta). Al pulsarlo se abre el panel de usuario, desde donde puedes entrar con Google o con email.",
      },
      {
        title: "Qué se guarda",
        content:
          "De cada sesión de práctica se guarda el lenguaje, el snippet, el CPM, la precisión, los errores, los caracteres tecleados y la duración. No se guardan los ejercicios en los que saltas más del 10 % con Tab. Si una sesión no se puede guardar, te avisa en los resultados.",
      },
      {
        title: "Tu progreso en cualquier dispositivo",
        content:
          "Las sesiones quedan guardadas en la nube, así que ves tus medias, tus fases y la evolución de tus últimas sesiones desde cualquier dispositivo en el que inicies sesión.",
      },
    ],
  },

  "lenguajes-y-colores": {
    intro:
      "Cada lenguaje tiene un color de acento que lo identifica en el menú y durante la práctica — así lo reconoces de un vistazo sin tener que leer la etiqueta.",
    sections: [
      {
        title: "Lenguajes de programación",
        content:
          "Cada lenguaje de la categoría Programación tiene su color de acento en el menú. Hay más lenguajes que colores, así que algunos lo comparten.",
        swatches: [
          { name: "JavaScript", color: "#ffcb6b" },
          { name: "TypeScript", color: "#82aaff" },
          { name: "Python", color: "#4ec994" },
          { name: "SQL", color: "#f78c6c" },
          { name: "Solidity", color: "#c792ea" },
          { name: "Java", color: "#ff5555" },
          { name: "C#", color: "#82aaff" },
          { name: "PowerShell", color: "#5391FE" },
          { name: "Bash", color: "#4ec994" },
          { name: "Cloud", color: "#f78c6c" },
        ],
      },
      {
        title: "Idiomas",
        content:
          "Los idiomas de la categoría Idiomas también tienen su color de acento, con la misma paleta que los lenguajes de programación.",
        swatches: [
          { name: "Inglés", color: "#4ec994" },
          { name: "Francés", color: "#60a5fa" },
          { name: "Alemán", color: "#ffcb6b" },
          { name: "Italiano", color: "#f78c6c" },
          { name: "Portugués", color: "#4ec994" },
          { name: "Rumano", color: "#c792ea" },
          { name: "Japonés", color: "#f89820" },
          { name: "Checo", color: "#c792ea" },
          { name: "Ruso", color: "#82aaff" },
          { name: "Chino", color: "#ff5555" },
          { name: "Griego", color: "#89ddff" },
          { name: "Coreano", color: "#ff5555" },
          { name: "Ucraniano", color: "#ffcb6b" },
        ],
      },
      {
        title: "Por qué colores fijos",
        content:
          "Muchos recuerdan a la identidad visual de cada tecnología (el amarillo de JavaScript, el azul de TypeScript...), para que reconozcas el lenguaje sin leer la etiqueta.",
      },
    ],
  },

  "memoria-muscular": {
    intro:
      "Escribir código no es solo teclear — es el ejercicio que convierte sintaxis conocida en reflejo automático.",
    sections: [
      {
        title: "Leer activa el córtex visual",
        content:
          "Ver el código resalta patrones y estructuras, pero por sí solo no construye memoria motora — es el primer paso, no el único.",
      },
      {
        title: "Interpretar activa la comprensión",
        content:
          "Reconocer qué hace cada línea obliga al cerebro a procesar la sintaxis en vez de solo reconocerla visualmente, reforzando la comprensión real del lenguaje.",
      },
      {
        title: "Escribir activa la memoria motora",
        content:
          "Teclear carácter a carácter mueve el aprendizaje del córtex visual a la memoria muscular de los dedos — el mismo mecanismo que usan los músicos al practicar escalas.",
      },
      {
        title: "Repetir consolida",
        content:
          "La repetición espaciada convierte patrones que antes exigían pensar (paréntesis, punto y coma, indentación) en automatismo. El syntax highlighting por color ayuda a distinguir tipos de token de un vistazo, y el dictado añade un canal auditivo extra. Con 15–20 minutos diarios, en pocas semanas se nota la diferencia en velocidad y precisión.",
      },
    ],
  },

  "sonido-teclado": {
    intro:
      "El sonido de un teclado mecánico real, sin comprar un teclado mecánico real: activa el feedback sonoro mientras practicas.",
    sections: [
      {
        title: "Virtualzero — Mecánico rápido",
        content:
          "Es el perfil disponible ahora mismo: un teclado mecánico rápido, con sonidos distintos según la tecla.",
      },
      {
        title: "Actívalo desde donde te venga mejor",
        content:
          "Puedes activarlo o desactivarlo con el botón 'teclado' de la barra superior, desde Settings o desde el panel Audio. Los tres controlan el mismo ajuste.",
      },
      {
        title: "Ajusta el volumen",
        content:
          "El volumen del teclado se cambia en el panel Audio y es independiente del de la música y el ambiente.",
      },
      {
        title: "Más perfiles, en camino",
        content:
          "En el panel Audio verás otros perfiles, como Membrana estándar, Keychron K10 Pro o Máquina de escribir, que todavía no se pueden elegir.",
      },
    ],
  },

  "musica-y-ambiente": {
    intro:
      "Un fondo sonoro adecuado ayuda a entrar en flujo y mantener la concentración durante sesiones largas de práctica.",
    sections: [
      {
        title: "Música",
        content:
          "Varias pistas de jazz y ambiente para acompañar la práctica. Puedes elegir una o dejar que se reproduzcan en orden aleatorio.",
      },
      {
        title: "Lluvia suave",
        content:
          "Dos grabaciones de lluvia que suenan aparte de la música, así que puedes combinarlas.",
      },
      {
        title: "Silencio",
        content:
          "Si prefieres practicar sin ningún sonido ambiente, déjalo apagado: la música y el ambiente vienen desactivados por defecto.",
      },
      {
        title: "Cambia cuando quieras",
        content:
          "La música y el ambiente se controlan desde el panel Audio y desde los mini reproductores de la barra superior, incluso a mitad de una sesión. CodeTyper no permite subir tus propias pistas.",
      },
    ],
  },

  "como-funciona-el-panel": {
    intro:
      "El panel de usuario, a la izquierda, muestra un resumen de tu progreso si has iniciado sesión. Se actualiza al guardar cada ejercicio.",
    sections: [
      {
        title: "CPM y precisión global",
        content:
          "En la parte superior del panel ves la media de CPM y precisión de todas tus sesiones, sin importar el lenguaje.",
      },
      {
        title: "Tiempo total",
        content:
          "También se muestra el tiempo total que has dedicado a practicar, estimado a partir de todos los caracteres que has escrito.",
      },
      {
        title: "Progreso por lenguaje",
        content:
          "Cada lenguaje avanza por su propia fase: Descubrimiento → Aprendizaje → Consolidación → Dominio → Interiorizado, según tus sesiones, tu CPM y tu precisión en ese lenguaje concreto.",
      },
      {
        title: "Evolución CPM",
        content:
          "Una pequeña gráfica muestra tus últimas sesiones, para que veas de un vistazo si tu velocidad está mejorando o estancada.",
      },
      {
        title: "Detalle por lenguaje",
        content:
          "Pulsa cualquier lenguaje del panel para expandirlo y ver sus estadísticas detalladas: mejor CPM, CPM medio, consistencia, sesiones totales y una recomendación de cuál es tu siguiente paso para subir de fase.",
      },
    ],
  },

  "navegacion-teclado": {
    intro:
      "CodeTyper está pensado para elegir un ejercicio, practicarlo y volver al menú sin tocar el ratón.",
    sections: [
      {
        title: "Tab — moverse entre secciones",
        content:
          "Presiona Tab para saltar entre las zonas principales de la página (Navbar, panel izquierdo, categorías, lenguajes, dificultades, snippets).",
      },
      {
        title: "Tab dentro del editor — saltar un carácter",
        content:
          "Mientras estás escribiendo un snippet, Tab cambia de función: en vez de moverte por la página, da por escrito el carácter donde estás atascado y pasa al siguiente. Cuenta como salto, no como error. Útil para símbolos o acentos que no encuentras en tu teclado.",
      },
      {
        title: "Flechas — navegar dentro de una sección",
        content:
          "Una vez dentro de una sección, usa las flechas arriba/abajo o izquierda/derecha para moverte entre los botones y opciones.",
      },
      {
        title: "Enter — seleccionar",
        content:
          "Pulsa Enter para activar el botón o elemento enfocado, igual que un click.",
      },
      {
        title: "Escape — cerrar paneles o salir",
        content:
          "Cierra el panel que tengas abierto (instrucciones, audio, ajustes, usuario o la terminal). Si no hay ninguno, sale del ejercicio.",
      },
      {
        title: "Alt + T — abrir terminal",
        content:
          "Atajo directo para abrir la terminal flotante sin usar el ratón. Lo que escribas en ella no afecta al ejercicio.",
      },
    ],
  },

  "terminal-integrada": {
    intro:
      "CodeTyper incluye una terminal integrada (Alt + T) desde la que puedes moverte, cambiar de lenguaje y lanzar cualquier snippet escribiendo comandos, sin tocar el ratón.",
    sections: [
      {
        title: "help — ver todos los comandos",
        content:
          "Escribe help en cualquier momento para ver la lista completa de comandos disponibles, con su sintaxis exacta.",
      },
      {
        title: "cd <lenguaje> y difficulty <nivel>",
        content:
          "cd javascript cambia el lenguaje activo; difficulty intermediate cambia el nivel (en Idiomas, de a1 a c2 o exam). Usa ls para ver qué lenguajes están disponibles.",
      },
      {
        title: "snippets, run <id> y start",
        content:
          "snippets lista los ejercicios disponibles para el lenguaje y nivel actuales; run <id> lanza uno concreto (por ejemplo run js-beg-var-001); start lanza directamente el primero de la lista.",
      },
      {
        title: "mode editor y mode terminal",
        content:
          "Con un ejercicio abierto, cambia entre el editor y el modo terminal. Si no hay ninguno abierto, te lleva a la pantalla de ese modo.",
      },
      {
        title: "status, whoami y clear",
        content:
          "status muestra el estado completo de tu sesión (lenguaje, nivel, snippets disponibles); whoami un resumen rápido; clear limpia la pantalla de la terminal.",
      },
    ],
  },

  "comentarios-explicativos": {
    intro:
      "Cada snippet se puede practicar de dos formas: solo el código, o con comentarios explicativos en inglés encima de las líneas más reconocibles. Actívalo o desactívalo con el botón 'English comments' del menú, o desde el propio editor mientras practicas.",
    sections: [
      {
        title: "Dónde activarlo",
        content:
          "El botón está arriba del todo en el menú principal, junto al selector de categoría, y también dentro del editor mientras practicas — puedes cambiarlo hasta que empieces a escribir. A partir de ahí queda bloqueado para no descolocar tu progreso.",
      },
      {
        title: "Qué añade cada comentario",
        content:
          "Con los comentarios activados, encima de las líneas que CodeTyper reconoce (funciones, clases, condiciones, bucles, sentencias SQL...) aparece una breve frase en inglés que explica qué hacen — por ejemplo 'Define a function' antes de una función, o 'Initialize the instance' antes de un constructor.",
      },
      {
        title: "Por qué en inglés",
        content:
          "El comentario está en inglés a propósito: así practicas la sintaxis del lenguaje de programación y, de paso, el inglés técnico que te vas a encontrar en documentación, código real y entrevistas.",
      },
      {
        title: "Cuándo conviene cada modo",
        content:
          "Con comentarios activados entiendes la estructura del código mientras aprendes un snippet nuevo; con comentarios desactivados practicas solo el código puro, ideal cuando ya conoces el patrón y quieres centrarte en velocidad y precisión.",
      },
    ],
  },
};

export function getInstructionContent(id) {
  return INSTRUCTION_CONTENT[id];
}

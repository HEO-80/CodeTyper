// ─── MÉTRICAS DEL EJERCICIO ───────────────────────────────────────────────────
// Única fuente de CPM, precisión y nota para todas las pantallas.

// Proporción máxima de caracteres saltados para tener nota y guardar la sesión.
const MAX_SKIPPED_RATIO = 0.1;

// typed / skipped: posiciones tecleadas y saltadas con Tab (sin la sangría).
// totalErrors: posiciones con al menos un fallo.
// grade es null cuando se ha saltado demasiado; en ese caso no se guarda.
export function computeMetrics({ typed, skipped, totalErrors, startTime, endTime }) {
  const seconds = Math.max((endTime - startTime) / 1000, 1);
  const cpm = Math.round((typed / seconds) * 60);
  // Hacia abajo: 100 % solo sin errores
  const accuracy = typed > 0 ? Math.floor((typed * 100) / (typed + totalErrors)) : 0;

  const tooManySkips = skipped > 0 && skipped / (typed + skipped) > MAX_SKIPPED_RATIO;
  const grade =
    tooManySkips ? null :
    accuracy >= 98 ? "S" :
    accuracy >= 95 ? "A" :
    accuracy >= 88 ? "B" :
    accuracy >= 75 ? "C" : "D";

  return { cpm, accuracy, grade, tooManySkips };
}

// ─── Registro por posición ────────────────────────────────────────────────────
// marks[i] vale "typed", "skipped" o undefined (pendiente, o sangría puesta por
// Tab). Al ir por posición, borrar y reescribir no cuenta dos veces.
export function countMarks(marks) {
  let typed = 0;
  let skipped = 0;
  for (const mark of marks) {
    if (mark === "typed") typed++;
    else if (mark === "skipped") skipped++;
  }
  return { typed, skipped };
}

export function setMark(marks, index, value) {
  const next = [...marks];
  next[index] = value;
  return next;
}

// Tab avanza hasta el final de los espacios seguidos o, si no hay, un carácter.
export function applyTab(tokens, cursor, marks) {
  let next = cursor;
  while (next < tokens.length && tokens[next].char === " ") next++;
  if (next === cursor) next = cursor + 1;

  let lineStart = cursor;
  while (lineStart > 0 && tokens[lineStart - 1].char !== "\n") lineStart--;
  const isBlank = ({ char }) => char === " " || char === "\t";
  const isIndent = tokens.slice(lineStart, next).every(isBlank);

  const nextMarks = [...marks];
  for (let i = cursor; i < next; i++) nextMarks[i] = isIndent ? undefined : "skipped";
  return { next, marks: nextMarks };
}

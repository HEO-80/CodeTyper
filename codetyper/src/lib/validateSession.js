// ── Validación de lo que llega a POST /api/stats ──────────────────────────────

const RANGES = {
  cpm:        [0, 2000],
  accuracy:   [0, 100],
  errors:     [0, 1_000_000],
  duration:   [0, 7 * 24 * 3600], // segundos
  totalChars: [0, 1_000_000],
};

const isText = (value, max) =>
  typeof value === "string" && value.trim().length > 0 && value.length <= max;

// Devuelve los campos ya limpios, o null si algo no es válido.
export function validateSession(body) {
  if (!body || typeof body !== "object") return null;
  const { language, snippetId, snippetTitle, difficulty } = body;

  // language es la clave de un Map en MongoDB: solo letras, sin "." ni "$"
  if (typeof language !== "string" || !/^[a-zA-Z]{1,30}$/.test(language)) return null;
  if (!isText(snippetId, 100)) return null;
  if (snippetTitle != null && typeof snippetTitle !== "string") return null;
  if (difficulty != null && !isText(difficulty, 30)) return null;

  const clean = {
    language,
    snippetId,
    snippetTitle: snippetTitle?.slice(0, 200),
    difficulty: difficulty ?? undefined,
  };
  for (const [field, [min, max]] of Object.entries(RANGES)) {
    const value = body[field];
    if (!Number.isInteger(value) || value < min || value > max) return null;
    clean[field] = value;
  }
  return clean;
}

import { computeMetrics } from "@/lib/metrics";

// Envía el resultado de un ejercicio a /api/stats.
// Devuelve true solo si el servidor confirma que se ha guardado.
export async function saveSession(result, difficulty) {
  const { snippet, language, typed, totalErrors, startTime, endTime } = result;
  const { cpm, accuracy } = computeMetrics(result);
  try {
    const res = await fetch("/api/stats", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language,
        snippetId:    snippet.id,
        snippetTitle: snippet.title,
        difficulty,
        cpm, accuracy,
        errors:     totalErrors,
        duration:   Math.round((endTime - startTime) / 1000),
        totalChars: typed,
      }),
    });
    if (!res.ok) console.error("Failed to save stats:", res.status);
    return res.ok;
  } catch (err) {
    console.error("Failed to save stats:", err);
    return false;
  }
}

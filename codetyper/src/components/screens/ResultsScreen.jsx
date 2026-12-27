"use client";

import { useEffect, useRef } from "react";
import { LANGUAGE_LABELS } from "@/lib/constants";
import { getNextSnippet } from "@/data/snippets";
import { computeMetrics } from "@/lib/metrics";
import "./ResultsScreen.css";

export default function ResultsScreen({ result, saveFailed, onRepeat, onMenu, onNext, hasNext }) {
  const { tokens, totalErrors, skipped, startTime, endTime, snippet, language } = result;

  const seconds = (endTime - startTime) / 1000;
  const { cpm, accuracy, grade, tooManySkips } = computeMetrics(result);
  const time = Math.round(seconds);

  const gradeColors = {
    S: "var(--hl-yellow)", A: "var(--hl-green)", B: "var(--hl-blue)", C: "var(--hl-orange)", D: "var(--hl-red)",
  };
  const gradeColor = gradeColors[grade];

  const gradeMessages = {
    S: "¡Perfecto! Memoria muscular activada 🔥",
    A: "¡Excelente! Casi sin errores 💪",
    B: "¡Bien! Sigue practicando 👍",
    C: "Vas por buen camino, repite este snippet 🎯",
    D: "No te rindas, la constancia es la clave 🧠",
  };

  // ─── Acciones navegables con teclado (← → para moverse, Enter para elegir) ──
  const actions = [
    hasNext && {
      key: "next",
      label: "siguiente →",
      onClick: onNext,
      style: { borderColor: "var(--hl-green)", color: "var(--hl-green)", fontWeight: "600" },
    },
    { key: "repeat", label: "↺ repetir", onClick: onRepeat, style: { borderColor: "var(--hl-blue)", color: "var(--hl-blue)" } },
    { key: "menu", label: "← elegir otro", onClick: onMenu, style: { borderColor: "var(--bd3)", color: "var(--tx2)" } },
  ].filter(Boolean);

  const btnRefs = useRef([]);

  // Al entrar en la pantalla, foco directo en la primera opción (siguiente, si existe)
  useEffect(() => {
    btnRefs.current[0]?.focus();
  }, []);

  const handleActionsKeyDown = (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const idx = btnRefs.current.findIndex((b) => b === document.activeElement);
    const current = idx === -1 ? 0 : idx;
    const delta = e.key === "ArrowRight" ? 1 : -1;
    const nextIdx = (current + delta + actions.length) % actions.length;
    btnRefs.current[nextIdx]?.focus();
  };

  return (
    <div style={styles.root}>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes popIn {
          0% { transform: scale(0.5); opacity: 0; }
          80% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes resultBtnBlink {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 2px currentColor; }
          50% { opacity: 0.55; box-shadow: 0 0 0 2px transparent; }
        }
        .result-btn:hover { opacity: 0.8; transform: translateY(-1px); }
        .result-btn:focus { outline: none; animation: resultBtnBlink 1s ease-in-out infinite; }
      `}</style>

      <div style={styles.wrap}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.langBadge}>
            {LANGUAGE_LABELS[language] || language} · {snippet.title}
          </div>
          {grade && (
            <>
              <div style={{ ...styles.grade, color: gradeColor }}>
                {grade}
              </div>
              <p style={styles.gradeMsg}>{gradeMessages[grade]}</p>
            </>
          )}
          {skipped > 0 && (
            <p style={styles.skipMsg}>
              Completado con {skipped} {skipped === 1 ? "salto" : "saltos"}
            </p>
          )}
          {saveFailed && (
            <p role="alert" style={styles.saveError}>
              No se ha podido guardar esta sesión en tus estadísticas.
            </p>
          )}
          {tooManySkips && (
            <p style={styles.gradeMsg}>
              Has saltado más del 10 % del ejercicio: no lleva nota y esta sesión no se guarda.
            </p>
          )}
        </div>

        {/* Stats */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={{ ...styles.statNum, color: "var(--hl-blue)" }}>{cpm}</div>
            <div style={styles.statLabel}>CPM</div>
            <div style={styles.statSub}>caracteres por minuto</div>
          </div>
          <div style={styles.statCard}>
            <div style={{
              ...styles.statNum,
              color: accuracy >= 95 ? "var(--hl-green)" : accuracy >= 80 ? "var(--hl-yellow)" : "var(--hl-red)"
            }}>
              {accuracy}%
            </div>
            <div style={styles.statLabel}>Precisión</div>
            <div style={styles.statSub}>{totalErrors} errores cometidos</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statNum, color: "var(--hl-purple)" }}>{time}s</div>
            <div style={styles.statLabel}>Tiempo</div>
            <div style={styles.statSub}>{tokens.length} caracteres totales</div>
          </div>
        </div>

        {/* Actions */}
        <div style={styles.actions} onKeyDown={handleActionsKeyDown}>
          {actions.map((action, i) => (
            <button
              key={action.key}
              ref={(el) => { btnRefs.current[i] = el; }}
              className="result-btn"
              style={{ ...styles.btn, ...action.style }}
              onClick={action.onClick}
              onMouseEnter={(e) => e.currentTarget.focus()}
            >
              {action.label}
            </button>
          ))}
        </div>
        {!hasNext && (
          <p style={styles.completedMsg}>
            ¡Completaste todos los niveles de este idioma/lenguaje! 🏆
          </p>
        )}
      </div>
    </div>
  );
}

const styles = {
  root: {
    width: "100%",
    height: "100%",
    background: "var(--bg)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "var(--font-jetbrains), monospace",
    padding: "24px",
    boxSizing: "border-box",
  },
  wrap: {
    width: "100%",
    maxWidth: "600px",
    animation: "fadeUp 0.5s ease",
  },
  header: {
    textAlign: "center",
    marginBottom: "40px",
  },
  langBadge: {
    fontSize: "12px",
    color: "var(--tx3)",
    letterSpacing: "0.15em",
    textTransform: "uppercase",
    marginBottom: "20px",
  },
  grade: {
    fontFamily: "var(--font-syne), sans-serif",
    fontSize: "97px",
    fontWeight: "800",
    lineHeight: 1,
    animation: "popIn 0.6s cubic-bezier(0.34,1.56,0.64,1)",
    marginBottom: "12px",
  },
  skipMsg: {
    color: "var(--hl-yellow)",
    fontSize: "14px",
    margin: "12px 0",
  },
  saveError: {
    color: "var(--hl-red)",
    fontSize: "14px",
    margin: "12px 0",
  },
  gradeMsg: {
    color: "var(--tx2)",
    fontSize: "14px",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "12px",
    marginBottom: "32px",
  },
  statCard: {
    background: "var(--bg3)",
    border: "1px solid var(--bd)",
    borderRadius: "10px",
    padding: "24px 16px",
    textAlign: "center",
  },
  statNum: {
    fontSize: "37px",
    fontWeight: "700",
    marginBottom: "4px",
  },
  statLabel: {
    fontSize: "11px",
    color: "var(--tx3)",
    textTransform: "uppercase",
    letterSpacing: "0.12em",
    marginBottom: "4px",
  },
  statSub: {
    fontSize: "11px",
    color: "var(--tx4)",
  },
  actions: {
    display: "flex",
    gap: "12px",
    justifyContent: "center",
    flexWrap: "wrap",
  },
  completedMsg: {
    textAlign: "center",
    marginTop: "20px",
    color: "var(--hl-yellow)",
    fontSize: "13px",
    letterSpacing: "0.03em",
  },
  btn: {
    padding: "10px 24px",
    background: "transparent",
    border: "1px solid",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
    fontFamily: "var(--font-jetbrains), monospace",
    letterSpacing: "0.05em",
    transition: "all 0.15s",
  },
};

import { useEffect, useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { useTerminal } from "@/components/ui/LayoutClient";

const MODIFIERS = ["Shift", "Control", "Alt", "AltGraph", "Meta", "CapsLock", "Escape"];

// AltGr escribe caracteres (@ # { [ ~); el resto de combinaciones son atajos.
function isShortcut(e) {
  const altGr = e.getModifierState("AltGraph") || (e.ctrlKey && e.altKey);
  if (altGr) return false;
  // En Mac, Option + tecla escribe símbolos: solo es atajo si llega la letra tal cual
  return e.ctrlKey || e.metaKey || (e.altKey && /^[a-z0-9]$/i.test(e.key));
}

// ─── Teclado del ejercicio (modo editor y modo terminal) ──────────────────────
// Llama a onKey(key, event) solo con lo que va dirigido al ejercicio: descarta
// atajos, lo escrito en la terminal flotante y en campos de los paneles.
//
// Teclas muertas (` ^ ´ ¨ ~): según el navegador, el keydown siguiente trae el
// carácter compuesto o la tecla suelta, pero keypress siempre trae el compuesto.
// Por eso, tras una tecla muerta, se espera a keypress para saber qué se escribió.
export function useTypingKeys(onKey) {
  const { open: terminalOpen } = useTerminal();
  const onKeyRef = useRef(onKey);
  useLayoutEffect(() => { onKeyRef.current = onKey; }, [onKey]);

  useEffect(() => {
    if (terminalOpen) return;

    let deadPending = false;  // se pulsó una tecla muerta y falta la siguiente
    let waitingPress = false; // el carácter llegará por keypress
    let fallback = null;      // tecla a usar si keypress no llega

    const flushFallback = (e) => {
      if (fallback === null) return;
      const key = fallback;
      fallback = null;
      flushSync(() => onKeyRef.current(key, e));
    };

    const isForExercise = (e) =>
      !e.target?.closest?.("input, textarea, select, [contenteditable='true']");

    const handleKeyDown = (e) => {
      if (!isForExercise(e) || MODIFIERS.includes(e.key)) return;
      flushFallback(e);
      waitingPress = false;
      if (isShortcut(e)) return;

      if (e.key === "Dead") {
        waitingPress = deadPending; // dos seguidas escriben los dos símbolos
        deadPending = true;
        return;
      }
      if (deadPending && (e.key.length === 1 || e.key === "Enter")) {
        deadPending = false;
        waitingPress = true;
        fallback = e.key;
        return;
      }
      deadPending = false;
      onKeyRef.current(e.key, e);
    };

    const handleKeyPress = (e) => {
      if (!waitingPress || !isForExercise(e)) return;
      e.preventDefault();
      deadPending = false;
      fallback = null;
      onKeyRef.current(e.key, e);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keypress", handleKeyPress);
    window.addEventListener("keyup", flushFallback);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keypress", handleKeyPress);
      window.removeEventListener("keyup", flushFallback);
    };
  }, [terminalOpen]);
}

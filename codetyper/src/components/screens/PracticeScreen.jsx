"use client";
"use no memo";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { tokenize, getTokenColor } from "@/lib/tokenizer";
import { ProgressBar, TopBar, BottomBar } from "@/components/ui/SharedComponents";
import { useCodeStructure } from "@/hooks/useCodeStructure";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useSpeech, detectSpeechLanguage } from "@/hooks/useSpeech";
import { useAudio, useEscapeToExit, useSettings, useTerminal } from "@/components/ui/LayoutClient";
import { applyTab, computeMetrics, countMarks, setMark } from "@/lib/metrics";
import { useTypingKeys } from "@/hooks/useTypingKeys";
import TerminalMode from "@/components/screens/TerminalMode";
import { KeyboardPanel } from "@/components/ui/KeyboardOverlay";
import { findTranslation, LANGUAGE_CATEGORIES } from "@/data/snippets/languages/translationLoader";
import "./PracticeScreen.css";

// ─── Inject English comments ──────────────────────────────────────────────────
function injectComments(code, language) {
  const lines = code.split("\n");
  const result = [];
  const commentChar = ["sql"].includes(language) ? "--" : "//";
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    const indent = line.match(/^(\s*)/)[1];
    let comment = null;
    if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("--") || trimmed.startsWith("#")) {
      result.push(line); continue;
    }
    if (/^(function\s+\w+|const\s+\w+\s*=\s*(async\s*)?\()/.test(trimmed)) comment = "Define a function";
    else if (/^class\s+/.test(trimmed)) comment = "Define a class";
    else if (/^export default/.test(trimmed)) comment = "Export as default";
    else if (/^constructor/.test(trimmed)) comment = "Initialize the instance";
    else if (/^return\s*[\({]/.test(trimmed)) comment = "Return the result";
    else if (/^(if|} else if)\s*\(/.test(trimmed)) comment = "Check the condition";
    else if (/^for[\s(]/.test(trimmed)) comment = "Iterate over items";
    else if (/^try\s*\{/.test(trimmed)) comment = "Handle errors safely";
    else if (/^catch\s*\(/.test(trimmed)) comment = "Catch and handle the error";
    else if (/^(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP)/i.test(trimmed)) comment = "SQL statement";
    else if (/^pragma solidity/.test(trimmed)) comment = "Set the Solidity compiler version";
    else if (/^contract\s+/.test(trimmed)) comment = "Define the smart contract";
    else if (/^event\s+/.test(trimmed)) comment = "Declare an on-chain event";
    else if (/^modifier\s+/.test(trimmed)) comment = "Define an access modifier";
    else if (/^emit\s+/.test(trimmed)) comment = "Emit the event to the blockchain";
    else if (/^mapping\s*\(/.test(trimmed)) comment = "Mapping: key => value store";
    else if (/^interface\s+/.test(trimmed)) comment = "Define the interface";
    if (comment) result.push(`${indent}${commentChar} ${comment}`);
    result.push(line);
  }
  return result.join("\n");
}

const LANG_META = {
  solidity:   { label: "Smart Contract",  icon: "◆", color: "var(--hl-purple)" },
  javascript: { label: "JavaScript",      icon: "⬡", color: "var(--hl-yellow)" },
  typescript: { label: "TypeScript",      icon: "⬡", color: "var(--hl-blue)" },
  csharp:     { label: ".NET Web API",    icon: "◈", color: "var(--hl-blue)" },
  sql:        { label: "SQL Script",      icon: "▪", color: "var(--hl-orange)" },
  powershell: { label: "PowerShell",      icon: "▶", color: "var(--hl-msblue)" },
  bash:       { label: "Bash Script",     icon: "▶", color: "var(--hl-green)" },
  python:     { label: "Python",          icon: "⬡", color: "var(--hl-green)" },
  java:       { label: "Java",            icon: "◆", color: "var(--hl-amber)" },
  cloud:      { label: "Cloud Script",    icon: "⬡", color: "var(--hl-orange)" },
  english:    { label: "Inglés",          icon: "⬡", color: "var(--hl-green)" },
  french:     { label: "Francés",         icon: "⬡", color: "var(--hl-blue)" },
  german:     { label: "Alemán",          icon: "⬡", color: "var(--hl-yellow)" },
  italian:    { label: "Italiano",        icon: "⬡", color: "var(--hl-orange)" },
  portuguese: { label: "Portugués",       icon: "⬡", color: "var(--hl-green)" },
  romanian:   { label: "Rumano",          icon: "⬡", color: "var(--hl-purple)" },
  japan:      { label: "Japonés",         icon: "⬡", color: "var(--hl-amber)" },
  czech:      { label: "Checo",           icon: "⬡", color: "var(--hl-purple)" },
  chinese:    { label: "Chino",           icon: "⬡", color: "var(--hl-red)" },
  russian:    { label: "Ruso",            icon: "⬡", color: "var(--hl-blue)" },
  greek:      { label: "Griego",          icon: "⬡", color: "var(--hl-cyan)" },
  korean:     { label: "Coreano",         icon: "⬡", color: "var(--hl-red)" },
  ukrainian:  { label: "Ucraniano",       icon: "⬡", color: "var(--hl-yellow)" },
};

// ─── Letras acentuadas alcanzables desde un teclado español ───────────────────
// Para el resto (ä, ø, ř, ș, ß...) aceptamos también la letra base sin acento,
// ya que no hay forma de escribirlas sin cambiar de teclado.
const SPANISH_KEYBOARD_ACCENTS = new Set(["á","é","í","ó","ú","ü","ñ","Á","É","Í","Ó","Ú","Ü","Ñ","¿","¡"]);

function baseLetterFallback(char) {
  if (SPANISH_KEYBOARD_ACCENTS.has(char)) return null;
  if (char === "ß") return "s";
  const stripped = char.normalize("NFD").replace(/[̀-ͯ]/g, "");
  return stripped !== char ? stripped : null;
}

// ─── Obtener líneas del código ────────────────────────────────────────────────
function getCodeLines(code) {
  return code.split("\n");
}

// ─── Índice del primer token de una línea ─────────────────────────────────────
function getLineStartIndex(tokens, lineIndex) {
  let line = 0;
  for (let i = 0; i < tokens.length; i++) {
    if (line === lineIndex) return i;
    if (tokens[i].char === "\n") line++;
  }
  return tokens.length;
}

// ─── Obtener índice de línea actual ──────────────────────────────────────────
function getCurrentLineIndex(tokens, cursor) {
  let lineIndex = 0;
  for (let i = 0; i < cursor && i < tokens.length; i++) {
    if (tokens[i].char === "\n") lineIndex++;
  }
  return lineIndex;
}

export default function PracticeScreen({
  snippet, language, showComments,
  onFinish, onBack, onToggleComments,
  onNext, hasNext,
}) {
  const [mode, setMode] = useState("editor");
  const [tokens, setTokens] = useState([]);
  const [cursor, setCursor] = useState(0);
  const [errors, setErrors] = useState(new Set());
  const totalErrors = errors.size;
  const [marks, setMarks] = useState([]);
  const [errorFlash, setErrorFlash] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [tick, setTick] = useState(0);
  const [panelMode, setPanelMode] = useState(() => {
    if (typeof window === "undefined") return "structure";
    const saved = window.localStorage.getItem("ct_panelMode");
    return saved === "null" ? null : saved || "structure";
  });
  const [dictado, setDictado] = useState(false);
  const [transOpen, setTransOpen] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("ct_transOpen") === "true";
  });
  const [translation, setTranslation] = useState(null);
  const { settings, updateSettings } = useSettings();
  const { showLineNumbers, smoothScroll } = settings;
  const { setModeHandler } = useTerminal();
  const lastSpokenLine = useRef(-1);
  const speakTimeoutRef = useRef(null);
  const tokensRef = useRef(tokens);
  tokensRef.current = tokens;

  const containerRef = useRef(null);
  const scrollAreaRef = useRef(null);
  const timerRef = useRef(null);
  const finishRef = useRef(null);
  const isMobile = useIsMobile(768);

  // "personalizado" no trae una categoría de idioma fiable (el usuario pega
  // cualquier texto), así que se detecta por contenido; el resto de
  // categorías ya saben su idioma y siguen usando su voz de siempre.
  const speechLanguage = useMemo(
    () => (language === "custom" ? detectSpeechLanguage(snippet.code) : language),
    [language, snippet.code]
  );
  const { speak, stop, isSupported } = useSpeech(speechLanguage);
  const audio = useAudio();

  const showPanel = panelMode !== null && !isMobile;
  const panelWidth = panelMode === "keyboard" ? 320 : 280;
  const rawCode = showComments ? injectComments(snippet.code, language) : snippet.code;
  const { structure, activeIndex } = useCodeStructure(rawCode, language, cursor);
  const meta = LANG_META[language] || { label: language, icon: "◉", color: "var(--hl-blue)" };

  // ─── Inicializar snippet ──────────────────────────────────────────────────
  useEffect(() => {
    const newTokens = tokenize(rawCode, language);
    setTokens(newTokens);
    setCursor(0);
    setErrors(new Set());
    setMarks([]);
    setStartTime(null);
    lastSpokenLine.current = -1;
    clearInterval(timerRef.current);
    clearTimeout(finishRef.current);
    finishRef.current = null;
    setTimeout(() => containerRef.current?.focus(), 50);

    // Leer la primera línea si dictado está activo
    if (dictado && isSupported) {
      const lines = getCodeLines(rawCode);
      if (lines[0]) {
        setTimeout(() => speak(lines[0]), 300);
        lastSpokenLine.current = 0;
      }
    }
  }, [snippet, language]);

  useEffect(() => {
    setTokens(tokenize(rawCode, language));
    setTimeout(() => containerRef.current?.focus(), 50);
  }, [showComments]);

  useEffect(() => {
    if (startTime) timerRef.current = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [startTime]);

  // ─── Cargar la traducción cuando se abre el panel (o cambia el snippet) ──
  useEffect(() => {
    if (!transOpen) return;
    let cancelled = false;
    setTranslation(null);
    findTranslation(snippet, language, "es").then(result => {
      if (!cancelled) setTranslation(result);
    });
    return () => { cancelled = true; };
  }, [transOpen, snippet, language]);

  // ─── Recordar la configuración de paneles entre prácticas (localStorage) ─
  useEffect(() => {
    window.localStorage.setItem("ct_panelMode", panelMode === null ? "null" : panelMode);
  }, [panelMode]);

  useEffect(() => {
    window.localStorage.setItem("ct_transOpen", String(transOpen));
  }, [transOpen]);

  // ─── Al desactivar dictado, callar y olvidar la última línea leída ───────
  useEffect(() => {
    if (!dictado) {
      clearTimeout(speakTimeoutRef.current);
      stop();
      lastSpokenLine.current = -1;
    }
  }, [dictado, stop]);

  // ─── Leer la línea actual cuando cambia de línea o se activa el dictado ──
  // No devolvemos una función de limpieza: cursor cambia en cada pulsación,
  // así que un cleanup por-render cancelaría la voz programada antes de que
  // sonara si el usuario escribe más rápido que el pequeño delay de abajo.
  // Usamos una ref para tokens (no el array en las deps): pasar el array
  // completo aquí confundía la memoización entre renders y a veces
  // desincronizaba el efecto de las pulsaciones rápidas.
  useEffect(() => {
    if (!dictado || !isSupported || tokensRef.current.length === 0) return;
    const currentLine = getCurrentLineIndex(tokensRef.current, cursor);
    const lines = getCodeLines(rawCode);
    if (currentLine === lastSpokenLine.current || lines[currentLine] === undefined) return;
    lastSpokenLine.current = currentLine;
    clearTimeout(speakTimeoutRef.current);
    // Pequeño delay para que no se solape con el tipeo
    speakTimeoutRef.current = setTimeout(() => speak(lines[currentLine]), 200);
  }, [cursor, dictado, rawCode, isSupported, speak]);

  // ─── Limpiar el timeout pendiente al desmontar ───────────────────────────
  useEffect(() => () => clearTimeout(speakTimeoutRef.current), []);

  // ─── Si se sale justo tras la última tecla, no abrir los resultados ──────
  useEffect(() => () => clearTimeout(finishRef.current), []);

  useEscapeToExit(onBack);

  // ─── "mode editor" / "mode terminal" desde la terminal flotante ──────────
  useEffect(() => {
    setModeHandler(setMode);
    return () => setModeHandler(null);
  }, [setModeHandler]);

  // El modo terminal escribe el mismo texto que el editor, comentarios incluidos
  const terminalSnippet = useMemo(() => ({ ...snippet, code: rawCode }), [snippet, rawCode]);

  // Cursor centering — se mide la posición real del cursor en el DOM en vez
  // de asumir una altura fija por línea, porque ahora las líneas largas
  // envuelven (ver .practice-line-content) y pueden ocupar varias filas.
  useEffect(() => {
    const area = scrollAreaRef.current;
    if (!area) return;
    const cursorEl = area.querySelector(".code-cursor");
    if (!cursorEl) return;
    const areaRect = area.getBoundingClientRect();
    const cursorRect = cursorEl.getBoundingClientRect();
    const cursorOffsetTop = cursorRect.top - areaRect.top + area.scrollTop;
    const targetScrollTop = cursorOffsetTop - area.clientHeight / 2 + cursorRect.height / 2;
    area.scrollTo({ top: Math.max(0, targetScrollTop), behavior: smoothScroll ? "smooth" : "auto" });
  }, [cursor, smoothScroll]);

  // Recibe las marcas ya actualizadas para que la última tecla también cuente.
  const finish = useCallback((finalMarks) => {
    clearInterval(timerRef.current);
    const endTime = Date.now();
    const result = {
      snippet, language, tokens, totalErrors, ...countMarks(finalMarks),
      startTime: startTime || endTime, endTime,
    };
    finishRef.current = setTimeout(() => onFinish(result), 300);
  }, [snippet, language, tokens, totalErrors, startTime, onFinish]);

  const repeatCurrentLine = useCallback(() => {
    if (!isSupported || tokens.length === 0) return;
    const currentLine = getCurrentLineIndex(tokens, cursor);
    const lines = getCodeLines(rawCode);
    if (lines[currentLine]) speak(lines[currentLine]);
  }, [isSupported, tokens, cursor, rawCode, speak]);

  const handleKey = useCallback((key, e) => {
    if (mode !== "editor") return;
    audio?.playKeyClick?.();
    if (key === " " || key === "Enter" || key === "Tab") e.preventDefault();
    const expected = tokens[cursor];
    if (!expected) return;
    if (key === "Tab") {
      if (!startTime) setStartTime(Date.now());
      const tab = applyTab(tokens, cursor, marks);
      setMarks(tab.marks);
      setCursor(tab.next);
      if (tab.next >= tokens.length) finish(tab.marks);
      return;
    }
    if (!startTime) setStartTime(Date.now());
    const typedChar = key === "Enter" ? "\n" : key;
    const isMatch = typedChar === expected.char || typedChar === baseLetterFallback(expected.char);
    if (isMatch) {
      const nextMarks = setMark(marks, cursor, "typed");
      setMarks(nextMarks);
      setCursor(cursor + 1);
      if (cursor + 1 >= tokens.length) finish(nextMarks);
    } else if (typedChar.length === 1 || typedChar === "\n") {
      setErrors(prev => new Set([...prev, cursor]));
      setErrorFlash(true);
      setTimeout(() => setErrorFlash(false), 150);
    }
  }, [mode, tokens, cursor, marks, startTime, finish, audio]);

  useTypingKeys(handleKey);

  const lines = [];
  let currentLine = [];
  tokens.forEach((token, idx) => {
    if (token.char === "\n") { lines.push(currentLine); currentLine = []; }
    else currentLine.push({ ...token, idx });
  });
  if (currentLine.length > 0) lines.push(currentLine);

  // Agrupa cada línea en "palabras" (rachas de caracteres sin espacio) antes de
  // pintarla: cada palabra se envuelve en un span inline-flex, que es un único
  // ítem flex indivisible. Así, cuando la línea envuelve (flex-wrap) porque no
  // cabe en el ancho disponible, el salto cae siempre en un espacio y nunca
  // parte una palabra a la mitad.
  const renderLineWords = (lineTokens, isCommentLine) => {
    const words = [];
    let current = [];
    for (const token of lineTokens) {
      if (token.char === " ") {
        if (current.length) { words.push(current); current = []; }
        words.push([token]);
      } else {
        current.push(token);
      }
    }
    if (current.length) words.push(current);

    return words.map((word, wi) => (
      <span key={wi} style={{ display: "inline-flex" }}>
        {word.map(({ char, type, idx }) => {
          const isTyped = idx < cursor;
          const isCursor = idx === cursor;
          const isError = errors.has(idx);
          const color = isTyped
            ? isError ? "var(--hl-red)" : isCommentLine ? "var(--hl-green)" : getTokenColor(type)
            : isCommentLine ? "var(--c-cm-dim)" : "var(--c-un)";
          return (
            <span key={idx} style={{ position: "relative", display: "inline-block" }}>
              {isCursor && <span className="code-cursor" />}
              <span style={{
                color,
                fontWeight: isTyped && type === "keyword" ? "500" : "300",
                fontStyle: isCommentLine ? "italic" : "normal",
                transition: "color 0.04s",
                ...(isError ? { textDecoration: "underline", textDecorationColor: "var(--hl-red)" } : {}),
              }}>
                {char === " " ? " " : char}
              </span>
            </span>
          );
        })}
      </span>
    ));
  };

  const elapsed = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;
  const counts = countMarks(marks);
  const accuracy = counts.typed + totalErrors > 0
    ? computeMetrics({ ...counts, totalErrors, startTime, endTime: Date.now() }).accuracy
    : 100;
  const currentToken = tokens[cursor];
  const isOnIndent = currentToken?.char === " " && cursor > 0 && tokens[cursor - 1]?.char === "\n";

  // ─── Línea y palabra activas, para el panel de traducción ─────────────────
  const isLanguageCategory = LANGUAGE_CATEGORIES.includes(language);
  const activeLineIndex = getCurrentLineIndex(tokens, cursor);
  let activeWordIndex = 0;
  if (transOpen && isLanguageCategory) {
    const lineStart = getLineStartIndex(tokens, activeLineIndex);
    for (let i = lineStart; i < cursor; i++) {
      if (tokens[i]?.char === " ") activeWordIndex++;
    }
  }
  const progress = tokens.length > 0 ? Math.round((cursor / tokens.length) * 100) : 0;

  // ─── Botón de dictado ─────────────────────────────────────────────────────
  const DictadoButton = () => {
    if (!isSupported) return null;
    return (
      <button
        className={`subnav-toggle-btn${dictado ? " is-active" : ""}`}
        onClick={() => setDictado(d => !d)}
        title={dictado ? "Desactivar dictado" : "Activar dictado — te lee cada línea antes de escribirla"}
        style={{
          padding: "4px 10px",
          border: `1px solid ${dictado ? "var(--hl-green)" : "var(--bd3)"}`,
          borderRadius: "4px",
          cursor: "pointer",
          background: dictado ? "color-mix(in srgb, var(--hl-green) 8%, transparent)" : "transparent",
          color: dictado ? "var(--hl-green)" : "var(--tx3)",
          fontSize: "11px",
          fontFamily: "var(--font-jetbrains), monospace",
          letterSpacing: "0.06em",
          transition: "all 0.15s",
        }}
      >
        {dictado ? "🔊 VOZ ON" : "🔇 VOZ OFF"}
      </button>
    );
  };

  // ─── Botón de repetir línea ───────────────────────────────────────────────
  const RepeatButton = () => {
    if (!isSupported || !dictado) return null;
    return (
      <button
        className="subnav-toggle-btn"
        onClick={repeatCurrentLine}
        title="Repetir la línea actual"
        style={{
          padding: "4px 8px",
          border: "1px solid var(--bd3)",
          borderRadius: "4px",
          cursor: "pointer",
          background: "transparent",
          color: "var(--tx3)",
          fontSize: "12px",
          fontFamily: "var(--font-jetbrains), monospace",
          transition: "all 0.15s",
        }}
      >
        🔁
      </button>
    );
  };

  const ModeToggle = ({ current }) => (
    <div className="mode-toggle">
      <button
        className={`mode-toggle-btn${current === "editor" ? " active-editor" : ""}`}
        onClick={() => setMode("editor")}
      >⌨ editor</button>
      <button
        className={`mode-toggle-btn${current === "terminal" ? " active-terminal" : ""}`}
        onClick={() => setMode("terminal")}
      >$ terminal</button>
    </div>
  );

  // ── Terminal mode ─────────────────────────────────────────────────────────
  if (mode === "terminal") {
    return (
      <div className="practice-root">
        <TerminalMode
          renderHeader={({ started, ...stats }) => (
            <TopBar
              language={language} title={snippet.title} onBack={onBack}
              showComments={showComments} onToggleComments={onToggleComments}
              commentsLocked={started || startTime !== null}
              onNext={onNext} hasNext={hasNext}
              extraRight={<ModeToggle current="terminal" />}
              {...stats}
            />
          )}
          snippet={terminalSnippet} language={language}
          showComments={showComments} embedded={true}
          onFinish={(result) => { setMode("editor"); onFinish(result); }}
          onBack={() => setMode("editor")}
          onToggleComments={onToggleComments}
          onSwitchMode={() => setMode("editor")}
        />
      </div>
    );
  }

  // ── Editor mode ───────────────────────────────────────────────────────────
  return (
    <div ref={containerRef} tabIndex={0} className="practice-root">

      <TopBar
        language={language} title={snippet.title}
        cursor={cursor} total={tokens.length} onBack={onBack}
        showComments={showComments} onToggleComments={onToggleComments}
        commentsLocked={startTime !== null}
        errors={totalErrors} accuracy={accuracy} elapsed={elapsed}
        nextChar={currentToken?.char} isOnIndent={isOnIndent}
        onNext={onNext} hasNext={hasNext}
        extraLeft={
          !isMobile ? (
            <button
              className={`subnav-trans-btn${transOpen ? " is-active" : ""}`}
              onClick={() => setTransOpen(v => !v)}
              title="Traducción de las líneas al idioma nativo"
            >⇄ traducción</button>
          ) : null
        }
        extraRight={
          !isMobile ? (
            <div className="subnav-toolbar" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <DictadoButton />
              <RepeatButton />
              <ModeToggle current="editor" />
              <button
                className={`subnav-toggle-btn subnav-toggle-btn--structure${panelMode === "structure" ? " is-active" : ""}`}
                onClick={() => setPanelMode(m => m === "structure" ? null : "structure")}
                style={{
                  padding: "4px 10px",
                  border: `1px solid ${panelMode === "structure" ? meta.color : "var(--bd3)"}`,
                  borderRadius: "4px", cursor: "pointer",
                  background: panelMode === "structure" ? `color-mix(in srgb, ${meta.color} 8%, transparent)` : "transparent",
                  color: panelMode === "structure" ? meta.color : "var(--tx3)",
                  fontSize: "11px", fontFamily: "var(--font-jetbrains), monospace",
                  letterSpacing: "0.06em", transition: "all 0.15s",
                }}
              >⬡ STRUCTURE</button>
              <button
                className={`subnav-toggle-btn subnav-toggle-btn--kbd${panelMode === "keyboard" ? " is-active" : ""}`}
                onClick={() => setPanelMode(m => m === "keyboard" ? null : "keyboard")}
                style={{
                  padding: "4px 10px",
                  border: `1px solid ${panelMode === "keyboard" ? "var(--hl-purple)" : "var(--bd3)"}`,
                  borderRadius: "4px", cursor: "pointer",
                  background: panelMode === "keyboard" ? "color-mix(in srgb, var(--hl-purple) 8%, transparent)" : "transparent",
                  color: panelMode === "keyboard" ? "var(--hl-purple)" : "var(--tx3)",
                  fontSize: "11px", fontFamily: "var(--font-jetbrains), monospace",
                  letterSpacing: "0.06em", transition: "all 0.15s",
                }}
              >⌨ KBD</button>
              <button
                className={`subnav-toggle-btn subnav-toggle-btn--linenum${showLineNumbers ? " is-active" : ""}`}
                onClick={() => updateSettings({ showLineNumbers: !showLineNumbers })}
                title="Mostrar/ocultar números de línea"
                style={{
                  padding: "4px 10px",
                  border: `1px solid ${showLineNumbers ? "var(--hl-cyan)" : "var(--bd3)"}`,
                  borderRadius: "4px", cursor: "pointer",
                  background: showLineNumbers ? "color-mix(in srgb, var(--hl-cyan) 8%, transparent)" : "transparent",
                  color: showLineNumbers ? "var(--hl-cyan)" : "var(--tx3)",
                  fontSize: "11px", fontFamily: "var(--font-jetbrains), monospace",
                  letterSpacing: "0.06em", transition: "all 0.15s",
                }}
              ># LINES</button>
            </div>
          ) : null
        }
      />
      <ProgressBar value={cursor} max={tokens.length} />

      <div className="practice-layout">

        {/* Translation panel — left counterpart of the right practice-panel */}
        {transOpen && !isMobile && (
          <div className="trans-panel">
            <div className="trans-panel__head">
              <span>⇄ traducción · {meta.label}</span>
              <button className="trans-panel__close" onClick={() => setTransOpen(false)}>✕</button>
            </div>
            <div className="trans-panel__body">
              {!isLanguageCategory ? (
                <div className="trans-card trans-card--empty">
                  <span className="trans-card__text">La traducción solo está disponible para las lecciones de idiomas.</span>
                </div>
              ) : Array.isArray(translation?.lines) && translation.lines.length > 0 ? (
                translation.lines.map((text, i) => {
                  const isDone = i < activeLineIndex;
                  const isActive = i === activeLineIndex;
                  const words = text.split(" ");
                  return (
                    <div
                      key={i}
                      className={`trans-card${isActive ? " is-active" : ""}${isDone ? " is-done" : ""}`}
                      style={isActive ? { borderColor: meta.color, background: `color-mix(in srgb, ${meta.color} 8%, transparent)` } : undefined}
                    >
                      <span className="trans-card__num">{isDone ? "✓" : i + 1}</span>
                      <span className="trans-card__text">
                        {isActive
                          ? words.map((w, wi) => (
                              <span
                                key={wi}
                                className={`trans-word${wi <= activeWordIndex ? " is-active" : ""}`}
                                style={wi <= activeWordIndex ? { color: meta.color } : undefined}
                              >
                                {w}{wi < words.length - 1 ? " " : ""}
                              </span>
                            ))
                          : text}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="trans-card trans-card--empty">
                  <span className="trans-card__text">Traducción no disponible todavía para este fragmento.</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Code area */}
        <div
          ref={scrollAreaRef}
          className={`practice-code-area${errorFlash ? " error-flash" : ""}`}
        >
          <div className="practice-code-block">
            {lines.map((lineTokens, lineIdx) => {
              const isCommentLine = lineTokens.length > 0 && lineTokens[0]?.type === "comment";
              return (
                <div key={lineIdx} className="practice-line">
                  {showLineNumbers && (
                    <span className="practice-line-num">{lineIdx + 1}</span>
                  )}
                  <span className="practice-line-content">
                    {isCommentLine && !isMobile && (
                      <span className="comment-tag">EN</span>
                    )}
                    {renderLineWords(lineTokens, isCommentLine)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right panel overlay */}
        {showPanel && (
          <div className="practice-panel" style={{ width: `${panelWidth}px` }}>

            {panelMode === "keyboard" && (
              <KeyboardPanel
                accentColor={meta.color}
                nextChar={currentToken?.char}
                isOnIndent={isOnIndent}
              />
            )}

            {panelMode === "structure" && (<>
            <div className="practice-panel-header">
              <span style={{ color: meta.color, fontSize: "16px" }}>{meta.icon}</span>
              <div style={{ overflow: "hidden", flex: 1 }}>
                <div className="practice-panel-lang" style={{ color: meta.color }}>{meta.label}</div>
                <div className="practice-panel-title">{snippet?.title}</div>
              </div>
              <span style={{ color: meta.color, fontSize: "11px", fontWeight: "700" }}>{progress}%</span>
            </div>

            <div className="practice-panel-progress-track">
              <div
                className="practice-panel-progress-fill"
                style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${meta.color}, var(--hl-blue))` }}
              />
            </div>

            <div className="practice-panel-tree">
              <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 16px 4px" }}>
                <svg width="14" height="14"><circle cx="7" cy="7" r="4" fill={meta.color} /></svg>
                <span style={{ color: meta.color, fontSize: "11px", fontWeight: "600", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {snippet?.title || meta.label}
                </span>
              </div>
              {structure.length === 0 && (
                <div style={{ color: "var(--tx8)", fontSize: "12px", padding: "20px", textAlign: "center" }}>No structure detected</div>
              )}
              {structure.map((sec, i) => {
                const isActive = i === activeIndex;
                const isDone = i < activeIndex;
                const isLast = i === structure.length - 1;
                const nodeColor = isDone ? "var(--tx8)" : isActive ? sec.color : "var(--bd)";
                const textColor = isDone ? "var(--tx6)" : isActive ? sec.color : "var(--tx8)";
                return (
                  <div key={sec.id} style={{
                    display: "flex", alignItems: "center",
                    padding: "2px 8px", borderRadius: "4px", margin: "0 4px",
                    background: isActive ? `color-mix(in srgb, ${sec.color} 7%, transparent)` : "transparent",
                    transition: "background 0.2s",
                    animation: isActive ? "slide-in 0.2s ease" : "none",
                  }}>
                    <svg width="18" height="26" style={{ flexShrink: 0 }}>
                      <line x1="9" y1="0" x2="9" y2="13" stroke={nodeColor} strokeWidth="1" opacity="0.5" />
                      {!isLast && <line x1="9" y1="13" x2="9" y2="26" stroke={nodeColor} strokeWidth="1" opacity="0.5" />}
                      <line x1="9" y1="13" x2="18" y2="13" stroke={nodeColor} strokeWidth="1" opacity="0.5" />
                    </svg>
                    <div style={{
                      width: "6px", height: "6px", borderRadius: "50%",
                      border: `1px solid ${nodeColor}`,
                      background: isActive ? sec.color : isDone ? "var(--bg4)" : "transparent",
                      flexShrink: 0, marginRight: "6px",
                      boxShadow: isActive ? `0 0 5px color-mix(in srgb, ${sec.color} 56%, transparent)` : "none",
                      animation: isActive ? "pulse-node 1.5s ease-in-out infinite" : "none",
                      transition: "all 0.2s",
                    }} />
                    <span style={{ color: textColor, fontSize: "12px", marginRight: "4px", flexShrink: 0 }}>{sec.icon}</span>
                    <div style={{ flex: 1, overflow: "hidden" }}>
                      <div style={{ fontSize: "12px", color: textColor, fontWeight: isActive ? "600" : "400", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", transition: "color 0.2s" }}>
                        {sec.label}
                      </div>
                      {sec.sublabel && <div style={{ fontSize: "10px", color: "var(--tx8)" }}>{sec.sublabel}</div>}
                    </div>
                    {isDone && <span style={{ color: "var(--hl-green)", fontSize: "11px", flexShrink: 0, marginLeft: "4px" }}>✓</span>}
                    {isActive && (
                      <span style={{ fontSize: "10px", color: sec.color, border: `1px solid ${sec.color}`, borderRadius: "3px", padding: "1px 4px", flexShrink: 0, marginLeft: "4px", letterSpacing: "0.04em" }}>
                        here
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="practice-panel-footer">
              {[
                { label: "sections", value: structure.length },
                { label: "done",     value: Math.max(0, activeIndex) },
                { label: "left",     value: Math.max(0, structure.length - activeIndex - 1) },
              ].map(({ label, value }) => (
                <div key={label} style={{ textAlign: "center" }}>
                  <div style={{ color: "var(--tx)", fontSize: "17px", fontWeight: "600" }}>{value}</div>
                  <div style={{ color: "var(--tx8)", fontSize: "11px", letterSpacing: "0.05em" }}>{label}</div>
                </div>
              ))}
            </div>
            </>)}
          </div>
        )}
      </div>

      <BottomBar
        errors={totalErrors} accuracy={accuracy} elapsed={elapsed}
        nextChar={currentToken?.char} isOnIndent={isOnIndent}
      />
    </div>
  );
}

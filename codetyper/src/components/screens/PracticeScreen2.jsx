"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { tokenize, getTokenColor } from "@/lib/tokenizer";
import { ProgressBar, TopBar, BottomBar } from "@/components/ui/SharedComponents";
import { useCodeStructure } from "@/hooks/useCodeStructure";
import { useIsMobile } from "@/hooks/useIsMobile";
import TerminalMode from "@/components/screens/TerminalMode";
import { KeyboardPanel } from "@/components/ui/KeyboardOverlay";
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
  solidity: { label: "Smart Contract", icon: "◆", color: "var(--hl-purple)" },
  javascript: { label: "JavaScript", icon: "⬡", color: "var(--hl-yellow)" },
  typescript: { label: "TypeScript", icon: "⬡", color: "var(--hl-blue)" },
  csharp: { label: ".NET Web API", icon: "◈", color: "var(--hl-blue)" },
  sql: { label: "SQL Script", icon: "▪", color: "var(--hl-orange)" },
  powershell: { label: "PowerShell", icon: "▶", color: "var(--hl-msblue)" },
  bash: { label: "Bash Script", icon: "▶", color: "var(--hl-green)" },
  python: { label: "Python", icon: "⬡", color: "var(--hl-green)" },
  java: { label: "Java", icon: "◆", color: "var(--hl-amber)" },
  cloud: { label: "Cloud Script", icon: "⬡", color: "var(--hl-orange)" },
};

const LINE_HEIGHT = 28;

export default function PracticeScreen({
  snippet, language, showComments,
  onFinish, onBack, onToggleComments,
  onNext, hasNext,
}) {
  const [mode, setMode] = useState("editor");
  const [tokens, setTokens] = useState([]);
  const [cursor, setCursor] = useState(0);
  const [errors, setErrors] = useState(new Set());
  const [totalErrors, setTotalErrors] = useState(0);
  const [errorFlash, setErrorFlash] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [tick, setTick] = useState(0);
  const [panelMode, setPanelMode] = useState("structure"); // "structure" | "keyboard" | null

  const containerRef = useRef(null);
  const scrollAreaRef = useRef(null);
  const timerRef = useRef(null);
  const isMobile = useIsMobile(768);

  const showPanel = panelMode !== null && !isMobile;
  const panelWidth = panelMode === "keyboard" ? 320 : 280;
  const rawCode = showComments ? injectComments(snippet.code, language) : snippet.code;
  const { structure, activeIndex } = useCodeStructure(rawCode, language, cursor);
  const meta = LANG_META[language] || { label: language, icon: "◉", color: "var(--hl-blue)" };

  useEffect(() => {
    setTokens(tokenize(rawCode, language));
    setCursor(0); setErrors(new Set()); setTotalErrors(0); setStartTime(null);
    clearInterval(timerRef.current);
    setTimeout(() => containerRef.current?.focus(), 50);
  }, [snippet, language]);

  useEffect(() => {
    setTokens(tokenize(rawCode, language));
    setTimeout(() => containerRef.current?.focus(), 50);
  }, [showComments]);

  useEffect(() => {
    if (startTime) timerRef.current = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [startTime]);

  // Cursor centering
  useEffect(() => {
    const area = scrollAreaRef.current;
    if (!area) return;
    const rawLines = rawCode.split("\n");
    let lineIndex = 0;
    let charCount = 0;
    for (let i = 0; i < rawLines.length; i++) {
      charCount += rawLines[i].length + 1;
      if (charCount > cursor) { lineIndex = i; break; }
    }
    const cursorY = lineIndex * LINE_HEIGHT;
    const targetScrollTop = cursorY - area.clientHeight / 2 + LINE_HEIGHT / 2;
    area.scrollTo({ top: Math.max(0, targetScrollTop), behavior: "smooth" });
  }, [cursor]);

  const buildResult = useCallback(() => ({
    snippet, language, tokens, totalErrors,
    startTime: startTime || Date.now(), endTime: Date.now(),
  }), [snippet, language, tokens, totalErrors, startTime]);

  const handleKeyDown = useCallback((e) => {
    if (mode !== "editor") return;
    if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Escape"].includes(e.key)) return;
    if (e.key === " " || e.key === "Enter" || e.key === "Tab") e.preventDefault();
    const expected = tokens[cursor];
    if (!expected) return;
    if (e.key === "Tab") {
      if (!startTime) setStartTime(Date.now());
      setCursor((prev) => {
        let next = prev;
        while (next < tokens.length && tokens[next].char === " ") next++;
        if (next === prev) next = prev + 1;
        if (next >= tokens.length) { clearInterval(timerRef.current); setTimeout(() => onFinish(buildResult()), 300); }
        return next;
      });
      return;
    }
    if (!startTime) setStartTime(Date.now());
    const typedChar = e.key === "Enter" ? "\n" : e.key;
    if (typedChar === expected.char) {
      setCursor((prev) => {
        const next = prev + 1;
        if (next >= tokens.length) { clearInterval(timerRef.current); setTimeout(() => onFinish(buildResult()), 300); }
        return next;
      });
    } else if (typedChar.length === 1 || typedChar === "\n") {
      setTotalErrors(p => p + 1);
      setErrors(prev => new Set([...prev, cursor]));
      setErrorFlash(true);
      setTimeout(() => setErrorFlash(false), 150);
    }
  }, [mode, tokens, cursor, startTime, buildResult, onFinish]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const lines = [];
  let currentLine = [];
  tokens.forEach((token, idx) => {
    if (token.char === "\n") { lines.push(currentLine); currentLine = []; }
    else currentLine.push({ ...token, idx });
  });
  if (currentLine.length > 0) lines.push(currentLine);

  const elapsed = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;
  const accuracy = cursor > 0 ? Math.round(((cursor - totalErrors) / cursor) * 100) : 100;
  const currentToken = tokens[cursor];
  const isOnIndent = currentToken?.char === " " && cursor > 0 && tokens[cursor - 1]?.char === "\n";
  const progress = tokens.length > 0 ? Math.round((cursor / tokens.length) * 100) : 0;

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
        <TopBar
          language={language} title={snippet.title}
          cursor={0} total={0} onBack={onBack}
          showComments={showComments} onToggleComments={onToggleComments}
          onNext={onNext} hasNext={hasNext}
          extraRight={<ModeToggle current="terminal" />}
        />
        <ProgressBar value={0} max={0} />
        <TerminalMode
          snippet={snippet} language={language}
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
        errors={totalErrors} accuracy={accuracy} elapsed={elapsed}
        nextChar={currentToken?.char} isOnIndent={isOnIndent}
        onNext={onNext} hasNext={hasNext}
        extraRight={
          !isMobile ? (
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <ModeToggle current="editor" />
              <button
                onClick={() => setPanelMode(m => m === "structure" ? null : "structure")}
                style={{
                  padding: "4px 10px",
                  border: `1px solid ${panelMode === "structure" ? meta.color : "var(--bd3)"}`,
                  borderRadius: "4px", cursor: "pointer",
                  background: panelMode === "structure" ? `${meta.color}15` : "transparent",
                  color: panelMode === "structure" ? meta.color : "var(--tx3)",
                  fontSize: "11px", fontFamily: "var(--font-jetbrains), monospace",
                  letterSpacing: "0.06em", transition: "all 0.15s",
                }}
              >⬡ STRUCTURE</button>
              <button
                onClick={() => setPanelMode(m => m === "keyboard" ? null : "keyboard")}
                style={{
                  padding: "4px 10px",
                  border: `1px solid ${panelMode === "keyboard" ? "var(--hl-purple)" : "var(--bd3)"}`,
                  borderRadius: "4px", cursor: "pointer",
                  background: panelMode === "keyboard" ? "var(--hl-purple-bg)" : "transparent",
                  color: panelMode === "keyboard" ? "var(--hl-purple)" : "var(--tx3)",
                  fontSize: "11px", fontFamily: "var(--font-jetbrains), monospace",
                  letterSpacing: "0.06em", transition: "all 0.15s",
                }}
              >⌨ KBD</button>
            </div>
          ) : null
        }
      />
      <ProgressBar value={cursor} max={tokens.length} />

      <div className="practice-layout">

        {/* Code area */}
        <div
          ref={scrollAreaRef}
          className="practice-code-area"
          style={{ right: showPanel ? `${panelWidth}px` : "0" }}
        >
          <div className="practice-code-block">
            {lines.map((lineTokens, lineIdx) => {
              const isCommentLine = lineTokens.length > 0 && lineTokens[0]?.type === "comment";
              return (
                <div key={lineIdx} className="practice-line">
                  <span className="practice-line-num">{lineIdx + 1}</span>
                  <span className="practice-line-content">
                    {isCommentLine && !isMobile && (
                      <span className="comment-tag">EN</span>
                    )}
                    {lineTokens.map(({ char, type, idx }) => {
                      const isTyped = idx < cursor;
                      const isCursor = idx === cursor;
                      const isError = errors.has(idx);
                      const color = isTyped
                        ? isError ? "var(--hl-red)" : isCommentLine ? "var(--hl-green)" : getTokenColor(type)
                        : isCommentLine ? "var(--c-cm-dim)" : "var(--c-un)";
                      return (
                        <span key={idx} style={{ position: "relative", display: "inline-block" }}>
                          {isCursor && (
                            <span className="code-cursor" />
                          )}
                          <span style={{
                            color,
                            fontWeight: isTyped && type === "keyword" ? "500" : "300",
                            fontStyle: isCommentLine ? "italic" : "normal",
                            transition: "color 0.04s",
                            ...(isError ? { textDecoration: "underline", textDecorationColor: "var(--hl-red)" } : {}),
                          }}>
                            {char === " " ? "\u00A0" : char}
                          </span>
                        </span>
                      );
                    })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right panel overlay */}
        {showPanel && (
          <div className="practice-panel" style={{ width: `${panelWidth}px` }}>

            {/* Keyboard view */}
            {panelMode === "keyboard" && (
              <KeyboardPanel
                accentColor={meta.color}
                nextChar={currentToken?.char}
                isOnIndent={isOnIndent}
              />
            )}

            {/* Structure view */}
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
                    background: isActive ? `${sec.color}12` : "transparent",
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
                      boxShadow: isActive ? `0 0 5px ${sec.color}90` : "none",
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
                { label: "done", value: Math.max(0, activeIndex) },
                { label: "left", value: Math.max(0, structure.length - activeIndex - 1) },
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

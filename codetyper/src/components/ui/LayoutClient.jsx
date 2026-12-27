"use client";

import { useState, useEffect, useCallback, useMemo, useRef, createContext, useContext } from "react";
import { useSession }  from "next-auth/react";
import Navbar          from "@/components/ui/Navbar";
import AuthPanel       from "@/components/ui/AuthPanel";
import InstructionsPanel from "@/components/ui/InstructionsPanel";
import GlobalTerminal  from "@/components/ui/GlobalTerminal";
import SettingsScreen from "@/components/screens/SettingsScreen";
import AudioPanel      from "@/components/ui/AudioPanel";
import { MUSIC_TRACKS, AMBIENT_TRACKS, KEYBOARD_SOUNDS } from "@/data/audioTracks";
import { DEFAULT_SETTINGS, loadSettings, saveSettings, applyVisualSettings } from "@/data/editorSettings";

// ── Context para refrescar stats desde cualquier pantalla ─────────────────────
export const StatsRefreshContext = createContext(() => {});
export const useStatsRefresh = () => useContext(StatsRefreshContext);

// ── Context para controlar la terminal global ─────────────────────────────────
export const TerminalContext = createContext({ open: false, openTerminal: () => {}, closeTerminal: () => {}, setModeHandler: () => {} });
export const useTerminal = () => useContext(TerminalContext);

// ── Context para el botón Back del Navbar ────────────────────────────────────
export const NavContext = createContext({ hasBack: false, setBackAction: () => {}, triggerBack: () => {}, overlayOpen: false });
export const useNav = () => useContext(NavContext);

// ── Escape para salir del ejercicio ──────────────────────────────────────────
// No actúa si la terminal flotante o un panel está abierto. Escucha en fase de
// captura para decidir antes de que la propia terminal se cierre con Escape.
export function useEscapeToExit(onExit) {
  const { overlayOpen } = useNav();
  useEffect(() => {
    if (!onExit || overlayOpen) return;
    const handler = (e) => {
      if (e.key === "Escape" && !e.isComposing) onExit();
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [onExit, overlayOpen]);
}

// ── Context para el tema claro/oscuro ────────────────────────────────────────
export const ThemeContext = createContext({ isDark: true, toggleTheme: () => {} });
export const useTheme = () => useContext(ThemeContext);

// ── Context para los ajustes del editor (panel Settings y botones de práctica) ─
export const SettingsContext = createContext({ settings: DEFAULT_SETTINGS, updateSettings: () => {} });
export const useSettings = () => useContext(SettingsContext);

// ── Context para el audio de fondo (música / ambiente) ────────────────────────
export const AudioContext = createContext(null);
export const useAudio = () => useContext(AudioContext);

const DEFAULT_AUDIO_STATE = {
  musicEnabled: false,   musicTrack: MUSIC_TRACKS[0]?.id ?? null,     musicVolume: 50,
  musicShuffle: false,
  ambientEnabled: false, ambientTrack: AMBIENT_TRACKS[0]?.id ?? null, ambientVolume: 65,
  ambientShuffle: false,
  keyboardEnabled: false, keyboardVolume: 60,
  keyboardStyle: "virtualzero-rapido",
};

export default function LayoutClient({ children }) {
  const { data: session } = useSession();
  const [authOpen,     setAuthOpen]     = useState(false);
  const [stats,        setStats]        = useState(null);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [hasBack,      setHasBack]      = useState(false);
  const [isDark,       setIsDark]       = useState(true);
  const backRef = useRef(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [audioState, setAudioState] = useState(DEFAULT_AUDIO_STATE);
  const [playing, setPlaying] = useState({ music: false, ambient: false }); // lo que suena de verdad
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const modeHandlerRef = useRef(null); // cambia de modo el ejercicio abierto
  const openerRef = useRef(null);      // elemento que abrió el último panel
  const musicRef = useRef(null);
  const ambientRef = useRef(null);
  const audioStateRef = useRef(audioState);
  audioStateRef.current = audioState;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("codetyper-audio") || "null");
      if (saved) setAudioState(prev => ({ ...prev, ...saved }));
    } catch (e) {}
  }, []);

  // Los navegadores bloquean el autoplay sin gesto del usuario: si music/ambient
  // quedaron activados de una sesión anterior, el <audio>.play() del efecto de
  // abajo será rechazado en silencio. Con el primer clic/tecla/touch del usuario
  // reintentamos reproducir lo que deba sonar según el estado restaurado (se lee
  // por ref porque el listener se registra una sola vez, antes de que termine
  // de cargar el estado guardado).
  useEffect(() => {
    const removeListeners = () => {
      window.removeEventListener("pointerdown", resumeOnGesture);
      window.removeEventListener("keydown", resumeOnGesture);
    };
    const resumeOnGesture = (e) => {
      // Los botones del mini reproductor ya deciden por su cuenta si suena o no
      if (e.target?.closest?.(".navbar-audio-mini")) return;
      removeListeners();
      if (audioStateRef.current.musicEnabled) musicRef.current?.play().catch(() => {});
      if (audioStateRef.current.ambientEnabled) ambientRef.current?.play().catch(() => {});
    };
    window.addEventListener("pointerdown", resumeOnGesture);
    window.addEventListener("keydown", resumeOnGesture);
    return removeListeners;
  }, []);

  const updateAudio = useCallback((patch) => {
    setAudioState(prev => {
      const next = { ...prev, ...patch };
      try { localStorage.setItem("codetyper-audio", JSON.stringify(next)); } catch (e) {}
      return next;
    });
  }, []);

  const playTrack = useCallback((kind) => {
    const el = kind === "music" ? musicRef.current : ambientRef.current;
    el?.play().catch((err) => {
      // NotAllowed: falta un gesto del usuario, se reintenta con el siguiente.
      // Abort: se ha pausado o cambiado de pista antes de empezar.
      if (err.name === "NotAllowedError" || err.name === "AbortError") return;
      updateAudio({ [`${kind}Enabled`]: false });
    });
  }, [updateAudio]);

  const setTrackEnabled = useCallback((kind, enabled) => {
    updateAudio({ [`${kind}Enabled`]: enabled });
    if (enabled) playTrack(kind); // por si ya estaba activado pero sin sonar
  }, [updateAudio, playTrack]);

  const randomizeAudio = useCallback((kind) => {
    const list = kind === "music" ? MUSIC_TRACKS : AMBIENT_TRACKS;
    if (!list.length) return;
    const currentId = kind === "music" ? audioState.musicTrack : audioState.ambientTrack;
    const pool = list.filter(t => t.id !== currentId);
    const pick = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length ? pool.length : list.length))];
    updateAudio(kind === "music"
      ? { musicTrack: pick.id, musicEnabled: true }
      : { ambientTrack: pick.id, ambientEnabled: true });
  }, [audioState.musicTrack, audioState.ambientTrack, updateAudio]);

  // Sonido de tecla — un <audio> por archivo, que se descarga una sola vez y se
  // reutiliza. Al haber 29 sonidos al azar, las pulsaciones rápidas se solapan sin
  // cortarse salvo que se repita el mismo.
  const keySoundsRef = useRef(new Map());
  const playKeyClick = useCallback(() => {
    if (!audioState.keyboardEnabled || !KEYBOARD_SOUNDS.length) return;
    const file = KEYBOARD_SOUNDS[Math.floor(Math.random() * KEYBOARD_SOUNDS.length)];
    let click = keySoundsRef.current.get(file);
    if (!click) {
      click = new Audio(file);
      keySoundsRef.current.set(file, click);
    }
    click.currentTime = 0;
    click.volume = audioState.keyboardVolume / 100;
    click.play().catch(() => {});
  }, [audioState.keyboardEnabled, audioState.keyboardVolume]);

  // Volumen en vivo
  useEffect(() => { if (musicRef.current) musicRef.current.volume = audioState.musicVolume / 100; }, [audioState.musicVolume]);
  useEffect(() => { if (ambientRef.current) ambientRef.current.volume = audioState.ambientVolume / 100; }, [audioState.ambientVolume]);

  // Play/pause — sigue sonando aunque se cierre el panel, porque los <audio>
  // viven aquí (LayoutClient), no dentro de AudioPanel.
  useEffect(() => {
    const el = musicRef.current;
    if (!el) return;
    if (audioState.musicEnabled && audioState.musicTrack) playTrack("music");
    else el.pause();
  }, [audioState.musicEnabled, audioState.musicTrack, playTrack]);
  useEffect(() => {
    const el = ambientRef.current;
    if (!el) return;
    if (audioState.ambientEnabled && audioState.ambientTrack) playTrack("ambient");
    else el.pause();
  }, [audioState.ambientEnabled, audioState.ambientTrack, playTrack]);

  // Modo aleatorio — con "loop" desactivado, el navegador sí dispara "ended"
  // al terminar la pista, y ahí encadenamos otra al azar en vez de repetirla.
  useEffect(() => {
    const el = musicRef.current;
    if (!el) return;
    const handleEnded = () => {
      if (audioStateRef.current.musicShuffle) randomizeAudio("music");
    };
    el.addEventListener("ended", handleEnded);
    return () => el.removeEventListener("ended", handleEnded);
  }, [randomizeAudio]);
  useEffect(() => {
    const el = ambientRef.current;
    if (!el) return;
    const handleEnded = () => {
      if (audioStateRef.current.ambientShuffle) randomizeAudio("ambient");
    };
    el.addEventListener("ended", handleEnded);
    return () => el.removeEventListener("ended", handleEnded);
  }, [randomizeAudio]);

  const musicSrc   = MUSIC_TRACKS.find(t => t.id === audioState.musicTrack)?.file;
  const ambientSrc = AMBIENT_TRACKS.find(t => t.id === audioState.ambientTrack)?.file;

  const audioCtx = useMemo(
    () => ({ ...audioState, playing, update: updateAudio, setTrackEnabled, randomize: randomizeAudio, playKeyClick }),
    [audioState, playing, updateAudio, setTrackEnabled, randomizeAudio, playKeyClick]
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem('codetyper-theme');
      if (saved === 'light') {
        setIsDark(false);
        document.documentElement.setAttribute('data-theme', 'light');
      }
    } catch(e) {}
  }, []);

  // Ajustes del editor: única copia, compartida por el panel de Settings y los
  // botones de la práctica. Se cargan y aplican al arrancar.
  useEffect(() => {
    const saved = { ...DEFAULT_SETTINGS, ...loadSettings() };
    setSettings(saved);
    applyVisualSettings(saved);
  }, []);

  const updateSettings = useCallback((patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);
    applyVisualSettings(next);
  }, [settings]);

  const settingsCtx = useMemo(() => ({ settings, updateSettings }), [settings, updateSettings]);

  const toggleTheme = useCallback(() => {
    setIsDark(d => {
      const next = !d;
      document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
      try { localStorage.setItem('codetyper-theme', next ? 'dark' : 'light'); } catch(e) {}
      return next;
    });
  }, []);

  const setBackAction = useCallback((fn) => {
    backRef.current = fn || null;
    setHasBack(!!fn);
  }, []);

  const triggerBack = useCallback(() => {
    backRef.current?.();
  }, []);

  const overlayOpen = terminalOpen || authOpen || settingsOpen || instructionsOpen || audioOpen;

  const navCtx = useMemo(
    () => ({ hasBack, setBackAction, triggerBack, overlayOpen }),
    [hasBack, setBackAction, triggerBack, overlayOpen]
  );

  const fetchStats = useCallback(async () => {
    if (!session?.user) { setStats(null); return; }
    try {
      const res = await fetch("/api/stats");
      if (res.ok) setStats(await res.json());
    } catch (err) {
      console.error("Stats fetch error:", err);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.email]);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  // Atajo de teclado Alt+T para abrir/cerrar la terminal
  useEffect(() => {
    const handler = (e) => {
      if (e.altKey && e.key.toLowerCase() === "t") {
        e.preventDefault();
        setTerminalOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Paneles: recuerdan qué los abrió para devolverle el foco al cerrarse
  const openPanel = useCallback((setOpen) => {
    openerRef.current = document.activeElement;
    setOpen(true);
  }, []);
  const closePanel = useCallback((setOpen) => {
    setOpen(false);
    openerRef.current?.focus?.();
  }, []);

  // Escape cierra el panel que esté por encima. La terminal flotante se cierra sola.
  const topPanelSetter =
    terminalOpen     ? null :
    audioOpen        ? setAudioOpen :
    settingsOpen     ? setSettingsOpen :
    instructionsOpen ? setInstructionsOpen :
    authOpen         ? setAuthOpen : null;
  useEffect(() => {
    if (!topPanelSetter) return;
    const handler = (e) => {
      if (e.key === "Escape" && !e.isComposing) closePanel(topPanelSetter);
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [topPanelSetter, closePanel]);

  const setModeHandler = useCallback((fn) => { modeHandlerRef.current = fn; }, []);

  const terminalCtx = {
    setModeHandler,
    open:          terminalOpen,
    openTerminal:  () => setTerminalOpen(true),
    closeTerminal: () => setTerminalOpen(false),
  };

  const playingEvents = (kind) => {
    const mark = (value) => () => setPlaying(p => ({ ...p, [kind]: value }));
    return { onPlaying: mark(true), onPause: mark(false), onEmptied: mark(false), onEnded: mark(false) };
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
    <SettingsContext.Provider value={settingsCtx}>
    <AudioContext.Provider value={audioCtx}>
    <StatsRefreshContext.Provider value={fetchStats}>
      <NavContext.Provider value={navCtx}>
      <TerminalContext.Provider value={terminalCtx}>
 <Navbar
  onToggleAuth={() => (authOpen ? closePanel : openPanel)(setAuthOpen)}
  authOpen={authOpen}
  onOpenSettings={() => openPanel(setSettingsOpen)}
  onOpenAudio={() => openPanel(setAudioOpen)}
  onToggleInstructions={() => (instructionsOpen ? closePanel : openPanel)(setInstructionsOpen)}
  instructionsOpen={instructionsOpen}
/>
        <div style={{ flex: 1, overflow: "hidden", display: "flex", width: "100%" }}>
          {children}
        </div>

        <AuthPanel
          session={session}
          stats={stats}
          open={authOpen}
          onClose={() => setAuthOpen(false)}
        />
        <InstructionsPanel
          open={instructionsOpen}
          onClose={() => closePanel(setInstructionsOpen)}
        />
        <GlobalTerminal open={terminalOpen} onClose={() => setTerminalOpen(false)} modeHandlerRef={modeHandlerRef} />

        {/* Reproductores persistentes: viven aquí para seguir sonando aunque
            se cierre el panel de Audio o se navegue entre pantallas. */}
        <audio ref={musicRef}   src={musicSrc}   loop={!audioState.musicShuffle}   preload="none" {...playingEvents("music")} />
        <audio ref={ambientRef} src={ambientSrc} loop={!audioState.ambientShuffle} preload="none" {...playingEvents("ambient")} />
      </TerminalContext.Provider>
      </NavContext.Provider>
    </StatsRefreshContext.Provider>
    {settingsOpen && (
  <SettingsScreen onClose={() => closePanel(setSettingsOpen)} />
)}
    {audioOpen && (
  <AudioPanel onClose={() => closePanel(setAudioOpen)} />
)}
    </AudioContext.Provider>
    </SettingsContext.Provider>
    </ThemeContext.Provider>
  );
}

"use client";

import { useState, useEffect }   from "react";
import { useSession }             from "next-auth/react";
import MenuScreen                 from "@/components/screens/MenuScreen";
import PracticeScreen             from "@/components/screens/PracticeScreen";
import ResultsScreen              from "@/components/screens/ResultsScreen";
import { useStatsRefresh, useTerminal, useNav } from "@/components/ui/LayoutClient";
import { getNextSnippet, getSnippetById } from "@/data/snippets";
import { computeMetrics } from "@/lib/metrics";
import { saveSession } from "@/lib/saveSession";

export default function Home() {
  const { data: session } = useSession();
  const refreshStats      = useStatsRefresh();
  const { open: terminalOpen, openTerminal } = useTerminal();
  const { setBackAction } = useNav();

  const [screen,       setScreen]      = useState("menu");
  const [sessionData,  setSessionData] = useState(null);
  const [result,       setResult]      = useState(null);
  const [save,         setSave]        = useState(null); // { result, ok } del último guardado
  const [showComments, setShowComments]= useState(false);

  // Llegada desde /practice/terminal con "editor": abre el mismo snippet
  useEffect(() => {
    const params  = new URLSearchParams(window.location.search);
    const snippet = getSnippetById(params.get("snippetId"));
    if (!snippet) return;
    handleStart(snippet, params.get("lang"), params.get("difficulty"));
    window.history.replaceState(null, "", "/"); // que recargar no lo vuelva a abrir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStart = (snippet, language, difficulty) => {
    setSessionData({ snippet, language, difficulty });
    setScreen("practice");
  };

  const handleFinish = async (resultData) => {
    setResult(resultData);
    setScreen("results");

    // Guardar stats si está logueado y no ha saltado demasiado. Se intenta aunque
    // la sesión no tenga id: el servidor vuelve a buscar al usuario.
    if (session?.user && !computeMetrics(resultData).tooManySkips) {
      const ok = await saveSession(resultData, sessionData?.difficulty);
      setSave({ result: resultData, ok });
      if (ok) await refreshStats(); // refrescar el panel lateral
    }
  };

  const handleMenu = () => {
    setSessionData(null);
    setResult(null);
    setScreen("menu");
  };

  const handleNext = () => {
    if (!sessionData) return;
    const lang = result?.language ?? sessionData.language;
    const id   = result?.snippet?.id ?? sessionData.snippet.id;
    const diff = sessionData.difficulty;
    const next = getNextSnippet(lang, id, diff);
    if (!next) return;
    setSessionData(prev => ({ ...prev, snippet: next.snippet, difficulty: next.difficulty }));
    setResult(null);
    setScreen("practice");
  };

  const practiceHasNext = sessionData
    ? !!getNextSnippet(sessionData.language, sessionData.snippet.id, sessionData.difficulty)
    : false;

  // Registrar backAction en el Navbar según el screen activo
  useEffect(() => {
    if (screen !== "menu") {
      setBackAction(handleMenu);
    } else {
      setBackAction(null);
    }
  }, [screen, setBackAction]);

  return (
    <main style={{
      width: "100%", height: "100%",
      background: "var(--bg)", color: "var(--tx)",
      display: "flex",
      overflow: screen === "practice" ? "hidden" : "auto",
    }}>
      {screen === "menu" && (
        <MenuScreen
          onStart={handleStart}
          showComments={showComments}
          onToggleComments={() => setShowComments(p => !p)}
          onOpenTerminal={openTerminal}
          terminalOpen={terminalOpen}
        />
      )}
      {screen === "practice" && sessionData && (
        <PracticeScreen
          snippet={sessionData.snippet}
          language={sessionData.language}
          showComments={showComments}
          onFinish={handleFinish}
          onBack={handleMenu}
          onToggleComments={() => setShowComments(p => !p)}
          onNext={handleNext}
          hasNext={practiceHasNext}
        />
      )}
      {screen === "results" && result && (
        <ResultsScreen
          result={result}
          saveFailed={save?.result === result && !save.ok}
          onRepeat={() => setScreen("practice")}
          onMenu={handleMenu}
          onNext={handleNext}
          hasNext={!!getNextSnippet(result.language, result.snippet.id, sessionData?.difficulty)}
        />
      )}
    </main>
  );
}

"use client";

import CodeTyperTerminal from "@/components/ui/CodeTyperTerminal";
import { useRouter } from "next/navigation";

export default function GlobalTerminal({ open, onClose, modeHandlerRef }) {
  const router = useRouter();

  const handleLaunchSnippet = (snippet, language, difficulty) => {
    onClose();
    router.push(
      `/practice/terminal?lang=${language}&snippetId=${snippet.id}&difficulty=${difficulty}&t=${Date.now()}`
    );
  };

  // Con un ejercicio abierto cambia su modo; si no, va a la pantalla de ese modo
  const handleSetMode = (mode) => {
    onClose();
    if (modeHandlerRef.current) modeHandlerRef.current(mode);
    else router.push(mode === "terminal" ? "/practice/terminal" : "/");
  };

  return (
    <CodeTyperTerminal
      open={open}
      onClose={onClose}
      onLaunchSnippet={handleLaunchSnippet}
      onSetMode={handleSetMode}
    />
  );
}

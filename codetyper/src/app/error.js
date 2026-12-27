"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useNav } from "@/components/ui/LayoutClient";

// Se renderiza dentro del layout raíz, así que el Navbar sigue visible.
export default function Error({ error, reset }) {
  const router = useRouter();
  const pathname = usePathname();
  const { setBackAction } = useNav();

  useEffect(() => {
    console.error(error);
  }, [error]);

  // La pantalla que falló pudo dejar registrado su botón "volver" en el Navbar
  useEffect(() => {
    setBackAction(null);
  }, [setBackAction]);

  const goToMenu = () => {
    // En "/" basta con reiniciar: la página se vuelve a montar en el menú
    if (pathname === "/") reset();
    else router.push("/");
  };

  return (
    <main style={s.root}>
      <h1 style={s.title}>Algo ha salido mal</h1>
      <p style={s.text}>
        Se ha producido un error inesperado. Vuelve al menú para seguir practicando.
      </p>
      <button type="button" style={s.button} onClick={goToMenu}>
        Volver al menú
      </button>
    </main>
  );
}

const s = {
  root:   { width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "16px", padding: "24px", boxSizing: "border-box", textAlign: "center", background: "var(--bg)", color: "var(--tx)", fontFamily: "var(--font-jetbrains), monospace" },
  title:  { margin: 0, fontSize: "24px" },
  text:   { margin: 0, fontSize: "14px", color: "var(--tx3)" },
  button: { padding: "10px 20px", borderRadius: "6px", border: "1px solid var(--hl-blue)", background: "var(--hl-blue-bg)", color: "var(--hl-blue)", fontFamily: "inherit", fontSize: "14px", cursor: "pointer" },
};

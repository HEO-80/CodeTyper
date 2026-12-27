import { JetBrains_Mono, Syne } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { SITE_URL } from "@/lib/constants";
import LayoutClient from "@/components/ui/LayoutClient";

const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const syne = Syne({ variable: "--font-syne", subsets: ["latin"] });

const title = "CodeTyper — aprende sintaxis con los dedos";
const description = "Practica código real con mecanografía. JavaScript, Python, TypeScript, SQL, Solidity y más.";
const image = { url: "/og.png", width: 1200, height: 630, alt: "Menú de CodeTyper: categorías, lenguajes y dificultad" };

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: "./" }, // relativa: cada página apunta a su propia URL
  openGraph: { type: "website", siteName: "CodeTyper", locale: "es_ES", url: "./", title, description, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${jetbrains.variable} ${syne.variable}`}>
      <head>
        {/* Apply saved theme before first paint to prevent flash */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('codetyper-theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}` }} />
      </head>
      <body style={{ display: "flex", flexDirection: "column", height: "100vh", margin: 0, overflow: "hidden" }}>
        <Providers>
          <LayoutClient>{children}</LayoutClient>
        </Providers>
      </body>
    </html>
  );
}

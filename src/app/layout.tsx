import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
});

const texto = Figtree({
  subsets: ["latin"],
  variable: "--font-texto",
});

export const metadata: Metadata = {
  title: "Carta Bot",
  description: "Cartas digitales de restaurantes y sucursales",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${display.variable} ${texto.variable}`}>
      <body className="bg-white font-[family-name:var(--font-texto)] text-[#14181F] antialiased">
        {children}
      </body>
    </html>
  );
}

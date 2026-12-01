import type { Metadata, Viewport } from "next";
import { Geist, Inter } from "next/font/google";
import { Toast } from "@heroui/react";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const geist = Geist({ variable: "--font-geist", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "Billetterie", template: "%s · Billetterie" },
  description: "Concerts, théâtre, sport et conférences : réservez vos places en quelques secondes.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f4" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

/* Thème clair/sombre selon le système, appliqué avant le premier affichage (pas de flash). */
const themeScript = `(function(){try{var m=window.matchMedia("(prefers-color-scheme: dark)");var a=function(){var d=m.matches;var r=document.documentElement;r.classList.toggle("dark",d);r.setAttribute("data-theme",d?"dark":"light");r.style.colorScheme=d?"dark":"light";};a();m.addEventListener("change",a);}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${inter.variable} ${geist.variable} min-h-dvh font-sans antialiased`}>
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 pb-10 text-sm text-muted sm:px-6">
          Projet Cloud EFREI · microservices Spring Boot, gRPC, Kubernetes et Istio
        </footer>
        <Toast.Provider placement="bottom" />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Unbounded } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PaletteScript } from "@/components/vb/palette-script";
import "./globals.css";

// Polices variables : un seul fichier par famille couvre les graisses de la maquette (400 à 800).
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VibeBoarding",
  description: "Plateforme d'onboarding personnalisée pour les nouveaux arrivants",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // La palette (cookie vb-palette) est posée par un script avant le premier rendu : lire le cookie
    // côté serveur rendrait tout le layout dynamique (cacheComponents).
    <html
      lang="fr"
      className={`${jakarta.variable} ${unbounded.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <PaletteScript />
      </head>
      <body className="min-h-full flex flex-col">
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster />
      </body>
    </html>
  );
}

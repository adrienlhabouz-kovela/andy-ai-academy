import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";

import { AppStateProvider } from "@/store/AppStateProvider";
import { UniverseTheme } from "@/components/UniverseTheme";
import { BottomNav } from "@/components/BottomNav";
import "./globals.css";

/**
 * Fredoka for display, Nunito for reading (see docs/design-benchmark.md).
 * next/font self-hosts both at build time: no runtime request to Google, no
 * layout shift, and the app still works fully offline.
 */
const display = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const body = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Andy AI Academy",
  description:
    "Comprendre, utiliser et diriger l'intelligence artificielle — un parcours en 12 missions.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "AI Academy",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFCF7",
  width: "device-width",
  initialScale: 1,
  // Never block pinch-zoom: it is an accessibility affordance.
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${display.variable} ${body.variable}`}>
      <body>
        <AppStateProvider>
          <UniverseTheme />
          <div className="mx-auto w-full max-w-3xl px-5 pb-32 pt-6 sm:px-8">
            {children}
          </div>
          <BottomNav />
        </AppStateProvider>
      </body>
    </html>
  );
}

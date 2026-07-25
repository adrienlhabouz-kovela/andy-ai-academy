import type { Metadata, Viewport } from "next";

import { AppStateProvider } from "@/store/AppStateProvider";
import { UniverseTheme } from "@/components/UniverseTheme";
import "./globals.css";

export const metadata: Metadata = {
  title: "Andy AI Academy",
  description:
    "Comprendre, utiliser et diriger l'intelligence artificielle — un parcours en 12 missions.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "AI Academy",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b1220",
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
    <html lang="fr">
      <body>
        <AppStateProvider>
          <UniverseTheme />
          <div className="mx-auto w-full max-w-5xl px-5 pb-24 pt-6 sm:px-8">
            {children}
          </div>
        </AppStateProvider>
      </body>
    </html>
  );
}

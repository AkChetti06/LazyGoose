import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { PROJECT_TITLE } from "@/lib/goose";

export const metadata: Metadata = {
  title: "LazyGoose — Autonomy, with accountability",
  description:
    "LazyGoose is a research project on security-aware multi-agent software engineering, guided by continuous human feedback and independent verification.",
  applicationName: "LazyGoose",
  openGraph: {
    title: "LazyGoose",
    description: PROJECT_TITLE,
    type: "website",
  },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-platinum focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-void"
        >
          Skip to content
        </a>
        {children}
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}

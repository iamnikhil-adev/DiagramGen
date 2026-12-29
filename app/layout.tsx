import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Splash from "@/components/Splash";
import { preview, SITE } from "@/lib/site";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

const title = "DiagramGen: describe it, get the diagram";
const description =
  "Turn plain English or CSV files into flowcharts, sequence diagrams and data models. Edit the code, export SVG or PNG.";

export const metadata: Metadata = { metadataBase: new URL(SITE), title, description, ...preview(title, description) };

// Runs before first paint so a dark-mode visitor never sees a light flash. Saved choice wins over the system setting.
const THEME_SCRIPT = `try{var t=localStorage.getItem("dg-theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

// Also before first paint: play the intro (components/Splash.tsx) only on the first load in this tab, and never when
// the visitor prefers reduced motion or came straight to a shared diagram or a password reset. If storage is unavailable, skip it rather than replay it on every load.
const INTRO_SCRIPT = `try{if(!/^\\/(d|reset-password)(\\/|$)/.test(location.pathname)&&!sessionStorage.getItem("dg-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){sessionStorage.setItem("dg-intro","1");document.documentElement.classList.add("intro")}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + INTRO_SCRIPT }} />
      </head>
      <body>
        <Splash />
        {children}
      </body>
    </html>
  );
}
